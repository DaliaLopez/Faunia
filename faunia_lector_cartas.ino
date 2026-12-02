/*
  ============================================================
   FAUNIA - Lector de cartas + botones + vibración + luz LED
   Arduino Uno + RC522 + 3 botones arcade + motor de vibración
   + tira LED WS2812B
  ============================================================

  QUIÉN DECIDE
  - La PÁGINA WEB decide todo (si la letra está bien, si la seña se
    reconoció…). El Arduino solo AVISA (cartas, botones) y OBEDECE
    (luces y vibración).
  - Nada usa delay(): las luces y la vibración se manejan con
    temporizadores, así nunca se pierde un botón ni un comando.

  LAS CARTAS
  - Cada carta trae escrita su letra como TEXTO NDEF (la que se graba
    con una app de NFC del celular). El Arduino lee ese texto y lo
    envía: CARTA:A   (la Ñ llega bien: se envía en UTF-8)
  - Funciona con etiquetas NTAG213/215/216 (las más comunes) y con
    tarjetas MIFARE Classic con formato NDEF.

  MENSAJES QUE ENVÍA EL ARDUINO (9600 baudios, uno por línea)
    LISTO                        -> arrancó bien
    CARTA:A                      -> leyó la letra de la carta
    DESCONOCIDA:04 A1 B2 C3      -> la carta no tiene texto legible
    ERROR:LECTURA                -> falló la lectura de la carta
    ERROR:LECTOR_NO_DETECTADO    -> revisar cables del RC522
    BOTON:REPETIR                -> botón amarillo (pin 2)
    BOTON:CORRECTO               -> botón verde    (pin 3)
    BOTON:PISTA                  -> botón azul     (pin 4)
    PONG                         -> respuesta a PING

  COMANDOS QUE ENVÍA LA PÁGINA WEB
    BIEN     -> luz VERDE (carta correcta / seña aprobada)
    MAL      -> luz NARANJA fija + vibración (carta incorrecta, seña
                mal hecha o no reconocida)
    REPETIR  -> luz AMARILLA + vibración
    PISTA    -> luz AZUL
    ERROR    -> luz BLANCA (falla de lectura)
    APAGAR   -> apaga la luz
    PING     -> responde PONG (la página lo manda cada 2 s)

  LUZ BLANCA = FALLA
  - Si la página no manda nada durante 5 s (cable suelto, página
    cerrada…), la tira queda en BLANCO hasta que vuelva la conexión.
  - También se pone blanca si falla la lectura de una carta.

  CONEXIONES (no cambian)
    RC522:    SDA->10  SCK->13  MOSI->11  MISO->12  RST->9
              3.3V->3.3V (¡NO a 5V!)  GND->línea azul  IRQ->nada
    Botones:  amarillo (Repetir)->2, verde (Correcto)->3, azul (Pista)->4
              (cable NO al pin, cable C a la línea azul)
    Vibrador: IN->8   VCC->línea roja (5V)   GND->línea azul
    Tira LED: Din->6  +5V->línea roja (5V)   GND->línea azul

  LIBRERÍAS (Sketch > Include Library > Manage Libraries)
    - MFRC522 (GithubCommunity)
    - Adafruit NeoPixel (Adafruit)
*/

#include <SPI.h>
#include <MFRC522.h>
#include <Adafruit_NeoPixel.h>

// ---------- Pines ----------
const byte PIN_SS       = 10;
const byte PIN_RST      = 9;
const byte PIN_TIRA     = 6;
const byte PIN_VIBRADOR = 8;

const byte NUM_BOTONES = 3;
const byte PIN_BOTON[NUM_BOTONES]           = { 2, 3, 4 };
const char* const NOMBRE_BOTON[NUM_BOTONES] = { "REPETIR", "CORRECTO", "PISTA" };
//                                              amarillo   verde       azul
enum { BOTON_REPETIR = 0, BOTON_CORRECTO = 1, BOTON_PISTA = 2 };

// ---------- Ajustes ----------
const int  NUM_LEDS = 58;   // LEDs de la tira
const byte BRILLO   = 40;   // 0-255. Con la tira al 5V del Arduino, no pasar de ~40

const unsigned long ESPERA_MISMA   = 1200;  // ms para no leer dos veces la misma carta
const unsigned long ANTIRREBOTE    = 40;    // ms antirrebote de botones
const unsigned long SIN_CONEXION   = 5000;  // ms sin comandos de la página -> luz blanca
const unsigned long IGNORAR_ECO    = 1500;  // ms: si la página repite la acción de un botón físico, no se repite el efecto

// Vibración (el motor va en un pin digital: la "fuerza" se sube con pulsos más largos)
const unsigned int  PAUSA_VIBRACION = 140;  // ms entre pulsos
// veces, duración de cada pulso (ms)
const byte VIBRA_CARTA_VECES   = 1;  const unsigned int VIBRA_CARTA_MS   = 300;
const byte VIBRA_MAL_VECES     = 3;  const unsigned int VIBRA_MAL_MS     = 450;
const byte VIBRA_REPETIR_VECES = 2;  const unsigned int VIBRA_REPETIR_MS = 400;

// Duración de los destellos de color (ms)
const unsigned long DURA_VERDE    = 1500;
const unsigned long DURA_AMARILLO = 900;
const unsigned long DURA_AZUL     = 1500;
const unsigned long DURA_BLANCO   = 2000;

// ---------- Objetos ----------
MFRC522 lector(PIN_SS, PIN_RST);
Adafruit_NeoPixel tira(NUM_LEDS, PIN_TIRA, NEO_GRB + NEO_KHZ800);

// Colores
uint32_t APAGADO, VERDE, NARANJA, AMARILLO, AZUL, BLANCO;

// ---------- Estado de la luz ----------
uint32_t colorBase = 0;          // color que queda fijo (apagado o naranja)
uint32_t colorMostrado = 0xFFFFFFFF;
unsigned long finDestello = 0;   // 0 = no hay destello
uint32_t colorDestello = 0;

// ---------- Estado de la vibración ----------
byte pulsosPendientes = 0;
unsigned int duracionPulso = 0;
bool motorEncendido = false;
unsigned long proximoCambioMotor = 0;

// ---------- Conexión con la página ----------
unsigned long ultimoContacto = 0;
bool sinConexion = true;         // al arrancar todavía no hay página -> blanco
bool lectorOk = true;

// ---------- Cartas y botones ----------
char ultimoUid[31] = "";
unsigned long ultimoTiempoCarta = 0;
char comando[16];
byte largoComando = 0;
bool estadoBoton[NUM_BOTONES];
bool lecturaAnterior[NUM_BOTONES];
unsigned long tiempoCambio[NUM_BOTONES];
unsigned long ultimaPulsacion[NUM_BOTONES];

// ============================================================
void setup() {
  Serial.begin(9600);

  pinMode(PIN_VIBRADOR, OUTPUT);
  digitalWrite(PIN_VIBRADOR, LOW);
  for (byte i = 0; i < NUM_BOTONES; i++) {
    pinMode(PIN_BOTON[i], INPUT_PULLUP);
    estadoBoton[i] = HIGH;
    lecturaAnterior[i] = HIGH;
    tiempoCambio[i] = 0;
    ultimaPulsacion[i] = 0;
  }

  tira.begin();
  tira.setBrightness(BRILLO);
  APAGADO  = tira.Color(0, 0, 0);
  VERDE    = tira.Color(0, 255, 0);
  NARANJA  = tira.Color(255, 70, 0);
  AMARILLO = tira.Color(255, 170, 0);
  AZUL     = tira.Color(0, 90, 255);
  BLANCO   = tira.Color(180, 180, 180);

  SPI.begin();
  lector.PCD_Init();
  delay(10);
  lector.PCD_SetAntennaGain(lector.RxGain_max);

  byte version = lector.PCD_ReadRegister(MFRC522::VersionReg);
  if (version == 0x00 || version == 0xFF) {
    lectorOk = false;
    Serial.println("ERROR:LECTOR_NO_DETECTADO");
  }

  // Saludo: verde + vibración corta (luego queda blanco hasta que la página se conecte)
  destello(VERDE, 400);
  vibrar(1, 200);

  Serial.println("LISTO");
}

// ============================================================
void loop() {
  revisarComandos();
  if (lectorOk) revisarCarta();
  revisarBotones();
  revisarConexion();
  actualizarLuz();
  actualizarVibracion();
}

// ------------------------------------------------------------
// LUZ: un color base fijo + destellos temporales encima
void mostrar(uint32_t color) {
  if (color == colorMostrado) return;   // show() pausa las interrupciones: solo si cambia
  colorMostrado = color;
  for (int i = 0; i < NUM_LEDS; i++) tira.setPixelColor(i, color);
  tira.show();
}

uint32_t colorDeFondo() {
  if (!lectorOk || sinConexion) return BLANCO;  // falla de lectura o sin comunicación
  return colorBase;
}

void destello(uint32_t color, unsigned long duracion) {
  colorDestello = color;
  finDestello = millis() + duracion;
  mostrar(color);
}

void ponerBase(uint32_t color) {
  colorBase = color;
  finDestello = 0;
  mostrar(colorDeFondo());
}

void actualizarLuz() {
  if (finDestello != 0 && (long)(millis() - finDestello) >= 0) finDestello = 0;
  mostrar(finDestello != 0 ? colorDestello : colorDeFondo());
}

// ------------------------------------------------------------
// VIBRACIÓN sin delay(): una serie de pulsos
void vibrar(byte veces, unsigned int duracion) {
  pulsosPendientes = veces;
  duracionPulso = duracion;
  if (!motorEncendido) proximoCambioMotor = millis();
}

void actualizarVibracion() {
  if (pulsosPendientes == 0 && !motorEncendido) return;
  unsigned long ahora = millis();
  if ((long)(ahora - proximoCambioMotor) < 0) return;
  if (motorEncendido) {
    digitalWrite(PIN_VIBRADOR, LOW);
    motorEncendido = false;
    proximoCambioMotor = ahora + PAUSA_VIBRACION;
  } else if (pulsosPendientes > 0) {
    digitalWrite(PIN_VIBRADOR, HIGH);
    motorEncendido = true;
    pulsosPendientes--;
    proximoCambioMotor = ahora + duracionPulso;
  }
}

// ------------------------------------------------------------
// CONEXIÓN: cualquier comando de la página cuenta como "sigue viva"
void revisarConexion() {
  if (!sinConexion && millis() - ultimoContacto > SIN_CONEXION) sinConexion = true;
}

// ------------------------------------------------------------
// CARTAS
void revisarCarta() {
  if (!lector.PICC_IsNewCardPresent()) return;
  if (!lector.PICC_ReadCardSerial())   return;

  char uid[31];
  uidATexto(lector.uid, uid);

  unsigned long ahora = millis();
  bool repetida = (strcmp(uid, ultimoUid) == 0) && (ahora - ultimoTiempoCarta < ESPERA_MISMA);
  if (!repetida) {
    strcpy(ultimoUid, uid);
    ultimoTiempoCarta = ahora;
    vibrar(VIBRA_CARTA_VECES, VIBRA_CARTA_MS);   // "carta detectada"

    char texto[12];
    byte resultado = leerTextoNdef(texto, sizeof(texto));
    if (resultado == 1) {
      Serial.print("CARTA:");
      Serial.println(texto);                     // la página responde BIEN o MAL
    } else if (resultado == 0) {
      Serial.print("DESCONOCIDA:");              // carta sin texto
      Serial.println(uid);
      destello(BLANCO, DURA_BLANCO);
    } else {
      Serial.println("ERROR:LECTURA");           // se alejó la carta, falló la comunicación…
      destello(BLANCO, DURA_BLANCO);
    }
  }

  lector.PICC_HaltA();
  lector.PCD_StopCrypto1();
}

void uidATexto(const MFRC522::Uid& u, char* salida) {
  salida[0] = '\0';
  for (byte i = 0; i < u.size; i++) {
    char par[4];
    sprintf(par, i == 0 ? "%02X" : " %02X", u.uidByte[i]);
    strcat(salida, par);
  }
}

/*
  Lee el texto NDEF de la carta.
  Devuelve 1 = leyó el texto, 0 = la carta no tiene texto, 2 = falló la lectura.
*/
byte leerTextoNdef(char* salida, byte maximo) {
  byte datos[64];
  byte largo = 0;
  MFRC522::PICC_Type tipo = lector.PICC_GetType(lector.uid.sak);

  if (tipo == MFRC522::PICC_TYPE_MIFARE_UL) {
    // NTAG213/215/216 y Ultralight: el NDEF empieza en la página 4.
    // Cada lectura devuelve 16 bytes (4 páginas) + 2 de control.
    for (byte pagina = 4; pagina < 16; pagina += 4) {
      byte buffer[18];
      byte tamano = sizeof(buffer);
      if (lector.MIFARE_Read(pagina, buffer, &tamano) != MFRC522::STATUS_OK) return 2;
      memcpy(datos + largo, buffer, 16);
      largo += 16;
    }
  } else if (tipo == MFRC522::PICC_TYPE_MIFARE_1K || tipo == MFRC522::PICC_TYPE_MIFARE_4K) {
    // MIFARE Classic con NDEF: sector 1 (bloques 4, 5 y 6) con la clave de NFC Forum
    MFRC522::MIFARE_Key clave = { { 0xD3, 0xF7, 0xD3, 0xF7, 0xD3, 0xF7 } };
    if (lector.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, 7, &clave, &lector.uid) != MFRC522::STATUS_OK) return 2;
    for (byte bloque = 4; bloque <= 6; bloque++) {
      byte buffer[18];
      byte tamano = sizeof(buffer);
      if (lector.MIFARE_Read(bloque, buffer, &tamano) != MFRC522::STATUS_OK) return 2;
      memcpy(datos + largo, buffer, 16);
      largo += 16;
    }
  } else {
    return 0;  // otro tipo de carta: no sabemos leer su texto
  }

  return extraerTexto(datos, largo, salida, maximo) ? 1 : 0;
}

/*
  Busca el registro de texto dentro de los datos NDEF:
    03 <largo> <registro NDEF> ... FE
  Registro de texto: D1 01 <largo> 'T' <estado> <idioma "es"> <texto>
*/
bool extraerTexto(const byte* d, int n, char* salida, byte maximo) {
  int i = 0;  // int (no byte) para que un largo raro no dé la vuelta
  while (i + 1 < n) {
    byte etiqueta = d[i];
    if (etiqueta == 0x00) { i++; continue; }     // relleno
    if (etiqueta == 0xFE) return false;          // fin sin NDEF
    int largoTlv = d[i + 1];
    if (etiqueta != 0x03) { i += 2 + largoTlv; continue; }

    // Registro NDEF
    int p = i + 2;
    if (p + 6 > n) return false;
    byte cabecera = d[p];
    byte largoTipo = d[p + 1];
    bool corto = cabecera & 0x10;                // SR: largo del contenido en 1 byte
    bool conId = cabecera & 0x08;                // IL: trae largo de id
    int largoContenido;
    int q;
    if (corto) { largoContenido = d[p + 2]; q = p + 3; }
    else       { largoContenido = d[p + 5]; q = p + 6; }  // (las letras siempre caben en 1 byte)
    byte largoId = 0;
    if (conId) largoId = d[q++];
    if (q + largoTipo > n) return false;
    if (largoTipo != 1 || d[q] != 'T') return false;  // no es texto
    q += largoTipo + largoId;

    byte estado = d[q];
    byte largoIdioma = estado & 0x3F;
    int inicio = q + 1 + largoIdioma;
    int largoTexto = largoContenido - 1 - largoIdioma;
    if (largoTexto <= 0 || inicio + largoTexto > n) return false;

    // Copiar el texto sin espacios al principio ni al final
    byte k = 0;
    for (int j = 0; j < largoTexto && k < maximo - 1; j++) {
      char c = d[inicio + j];
      if (k == 0 && c == ' ') continue;
      salida[k++] = c;
    }
    while (k > 0 && salida[k - 1] == ' ') k--;
    salida[k] = '\0';
    return k > 0;
  }
  return false;
}

// ------------------------------------------------------------
// BOTONES: enciende su color, vibra (repetir) y avisa a la página
void revisarBotones() {
  unsigned long ahora = millis();
  for (byte i = 0; i < NUM_BOTONES; i++) {
    bool lectura = digitalRead(PIN_BOTON[i]);
    if (lectura != lecturaAnterior[i]) {
      tiempoCambio[i] = ahora;
      lecturaAnterior[i] = lectura;
    }
    if ((ahora - tiempoCambio[i]) > ANTIRREBOTE && lectura != estadoBoton[i]) {
      estadoBoton[i] = lectura;
      if (estadoBoton[i] == LOW) {
        Serial.print("BOTON:");
        Serial.println(NOMBRE_BOTON[i]);
        ultimaPulsacion[i] = ahora;
        efectoBoton(i);
      }
    }
  }
}

void efectoBoton(byte i) {
  if (i == BOTON_CORRECTO) {
    colorBase = APAGADO;
    destello(VERDE, DURA_VERDE);
  } else if (i == BOTON_REPETIR) {
    colorBase = APAGADO;
    destello(AMARILLO, DURA_AMARILLO);
    vibrar(VIBRA_REPETIR_VECES, VIBRA_REPETIR_MS);
  } else if (i == BOTON_PISTA) {
    destello(AZUL, DURA_AZUL);                   // luego vuelve al color que había
  }
}

// ¿La página está repitiendo la acción de un botón que se acaba de presionar?
bool esEco(byte i) {
  return ultimaPulsacion[i] != 0 && millis() - ultimaPulsacion[i] < IGNORAR_ECO;
}

// ------------------------------------------------------------
// COMANDOS DE LA PÁGINA
void revisarComandos() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (largoComando > 0) {
        comando[largoComando] = '\0';
        ejecutarComando(comando);
        largoComando = 0;
      }
    } else if (largoComando < sizeof(comando) - 1) {
      comando[largoComando++] = toupper(c);
    }
  }
}

void ejecutarComando(const char* cmd) {
  // Cualquier comando prueba que la página sigue conectada
  ultimoContacto = millis();
  sinConexion = false;

  if (strcmp(cmd, "BIEN") == 0) {
    colorBase = APAGADO;
    destello(VERDE, DURA_VERDE);
  } else if (strcmp(cmd, "MAL") == 0) {
    ponerBase(NARANJA);                          // queda naranja hasta la decisión
    vibrar(VIBRA_MAL_VECES, VIBRA_MAL_MS);
  } else if (strcmp(cmd, "REPETIR") == 0) {
    if (!esEco(BOTON_REPETIR)) efectoBoton(BOTON_REPETIR);
  } else if (strcmp(cmd, "PISTA") == 0) {
    if (!esEco(BOTON_PISTA)) efectoBoton(BOTON_PISTA);
  } else if (strcmp(cmd, "ERROR") == 0) {
    destello(BLANCO, DURA_BLANCO);
  } else if (strcmp(cmd, "APAGAR") == 0) {
    ponerBase(APAGADO);
  } else if (strcmp(cmd, "PING") == 0) {
    Serial.println("PONG");
  }
}
