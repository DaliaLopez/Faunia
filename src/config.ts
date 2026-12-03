// ─────────────────────────────────────────────────────────────
// config.ts — Valores que se pueden ajustar sin tocar el resto del código.
// ─────────────────────────────────────────────────────────────

/** Tamaño del diseño en Figma. Todo el juego se dibuja a este tamaño y luego se escala. */
export const ANCHO_LIENZO = 1920;
export const ALTO_LIENZO = 1080;

/** Velocidad de la conexión con el Arduino (debe coincidir con Serial.begin del Arduino). */
export const BAUDIOS_ARDUINO = 9600;

/** Teclas del modo sin Arduino (simulación). Las letras A–Z simulan pasar una carta. */
export const TECLAS_SIMULACION: Record<string, string> = {
  '1': 'BOTON:CORRECTO',
  '2': 'BOTON:REPETIR',
  '3': 'BOTON:PISTA',
};

// ───────────── Reconocimiento de señas (IA) ─────────────

/**
 * Margen de error de la IA para reconocer señas (0 a 1).
 * 0.60 = la seña debe parecerse al menos un 60 % a las grabadas.
 * Ajustarlo después de probar con usuarios (grabar.html muestra el % en vivo).
 */
export const UMBRAL_PARECIDO = 0.6;

/**
 * Además del umbral, la seña pedida debe ser LA MÁS PARECIDA de todas
 * (o quedar a menos de este margen de la primera). Así, si piden V y la
 * persona hace R, no cuenta como V aunque se parezcan un 80 %.
 */
export const MARGEN_EMPATE = 0.05;

/**
 * Distancia a la que el parecido llega a 0 %.
 * Si con señas bien hechas el % sale muy bajo, SUBIR este número;
 * si señas distintas salen con % alto, BAJARLO.
 * (Las distancias se miden en "tamaños de mano" para la forma
 * y en "anchos de hombros" para la posición.)
 */
export const DISTANCIA_CERO_LETRA = 0.9; // letras quietas
/**
 * Calibrado el 2026-12-01 con los videos del iPhone y las grabaciones de cámara.
 * Antes ambos eran 1.1 y casi nada pasaba el 60 %.
 *  · 1.5 en G, J, Ñ, S, X, Z: 11 de 16 grabaciones bien y 1 de 80 equivocadas aceptadas.
 *  · 2.3 en los animales: 17 de 36 videos de otra persona bien y 2 de 288 equivocadas aceptadas.
 * Son pocas muestras: volver a revisarlo cuando haya más grabaciones.
 */
export const DISTANCIA_CERO_LETRA_MOVIMIENTO = 1.5;
export const DISTANCIA_CERO_PALABRA = 2.3; // señas de los animales

/**
 * Cuánto pesa DÓNDE está la mano (respecto a la nariz) frente a la FORMA de la mano.
 * 0 = solo importa la forma · 1 = pesan igual.
 */
export const PESO_POSICION_LETRA = 0.3;
export const PESO_POSICION_PALABRA = 0.8;

/** Duración de las grabaciones (milisegundos). */
export const DURACION_GRABACION_LETRA = 2000;

// Letras en el juego: se registran en cuanto el modelo reconoce la letra pedida
// durante CUADROS_SEGUIDOS_LETRA cuadros seguidos (~0,3 s). Si pasan
// TIEMPO_MAXIMO_LETRA ms con las manos a la vista sin reconocerla, se registra
// como «No reconocimos la seña».
export const CUADROS_SEGUIDOS_LETRA = 6;
export const TIEMPO_MAXIMO_LETRA = 5000;
export const DURACION_GRABACION_PALABRA = 3000;

/**
 * Pausa (ms) entre que el modelo decide y el juego dice «¡Seña registrada!».
 * Aunque el modelo sea rápido, así el ritmo es más natural: se ve un círculo
 * que se llena («Analizando…») en vez de un cambio brusco.
 */
export const PAUSA_RECONOCIMIENTO = 1500;

/** Espera (ms) antes de que arranque el video en las pantallas de encuentro del animal */
export const RETRASO_VIDEO_ENCUENTRO = 1500;

/** Veces que se repite la seña del animal en «Conocer · Seña» (con una pausa corta entre cada una) */
export const REPETICIONES_SENA_CONOCER = 3;

/** Dirección interna que usa el botón «Guardar en el proyecto» de grabar.html (ver scripts/plugin-guardar-senas.ts). */
export const RUTA_GUARDAR_SENAS = '/__faunia/guardar-senas';

/** Etiquetas que se pueden grabar en grabar.html (se pueden agregar más ahí mismo). */
export const ETIQUETAS_LETRAS = ['V', 'A', 'C', 'P', 'T', 'O', 'G'];

/**
 * Letras del abecedario LSC que tienen MOVIMIENTO. No se pueden reconocer con
 * una sola imagen: se graban como secuencia (video) y se comparan con DTW,
 * igual que las señas de los animales.
 */
export const LETRAS_CON_MOVIMIENTO = ['G', 'J', 'Ñ', 'S', 'X', 'Z'];

/** En el juego, cuánto se graba una letra con movimiento desde que aparecen las manos (ms). */
export const DURACION_GRABACION_LETRA_MOVIMIENTO = 2500;
export const ETIQUETAS_PALABRAS = ['VACA', 'PATO', 'PAVO', 'GATO'];
