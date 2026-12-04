// ─────────────────────────────────────────────────────────────
// arduino.ts — Conexión con el Arduino por Web Serial.
//
// El Arduino NO decide nada del juego: solo AVISA (cartas, botones) y
// OBEDECE (luces, vibración). Toda la lógica está en la página.
//
// Hay una sola conexión para todo el juego: se importa `arduino` desde
// cualquier archivo. En React se usa con los hooks de useArduino.ts.
//
// Modo sin Arduino (simulación): mientras no haya Arduino conectado,
// el teclado simula sus mensajes:
//   A–Z / Ñ → CARTA:X     1 → BOTON:CORRECTO     2 → BOTON:REPETIR
//   3 → BOTON:PISTA       0 → carta desconocida
// ─────────────────────────────────────────────────────────────
import { BAUDIOS_ARDUINO, TECLAS_SIMULACION } from '../config';
import { FILTROS_USB, PuertoUsb, usarWebUsb, type PuertoSerie } from './puertoUsb';

/** Comandos que la página puede enviarle al Arduino. */
export const COMANDOS = ['BIEN', 'MAL', 'REPETIR', 'PISTA', 'ERROR', 'APAGAR', 'PING'] as const;
export type Comando = (typeof COMANDOS)[number];

export type Boton = 'CORRECTO' | 'REPETIR' | 'PISTA';
export type ColorLuz = 'verde' | 'naranja' | 'amarilla' | 'azul' | 'blanca' | 'apagada';
export type EstadoConexion = 'simulado' | 'conectando' | 'conectado';
/** Quién produjo un mensaje del registro. */
export type Origen = 'arduino' | 'simulado' | 'pagina';

/** Un mensaje del Arduino ya interpretado. */
export type MensajeInterpretado =
  | { tipo: 'CARTA'; letra: string }
  | { tipo: 'DESCONOCIDA'; uid: string }
  | { tipo: 'BOTON'; boton: Boton }
  | { tipo: 'ERROR'; detalle: string }
  | { tipo: 'LISTO' | 'PONG' | 'PALABRA_COMPLETA' | 'OTRO' };

export type MensajeArduino = MensajeInterpretado & { texto: string; origen: Origen; hora: number };

/** Una línea del registro (mensajes que llegan y comandos que salen). */
export interface LineaRegistro {
  texto: string;
  origen: Origen;
  hora: number;
}

/** Lo que React necesita para dibujar el estado del Arduino. */
export interface EstadoArduino {
  soportado: boolean;
  estado: EstadoConexion;
  luz: ColorLuz;
  vibrando: boolean;
  error: string | null;
  registro: LineaRegistro[];
}

/**
 * Color de la tira LED que deja cada comando (se usa para mostrarla en pantalla), igual que
 * faunia_lector_cartas.ino. REPETIR no enciende nada: el amarillo y su vibración salen SOLO con
 * el botón físico. Ya no se usa la luz blanca.
 */
const LUZ_POR_COMANDO: Partial<Record<Comando, ColorLuz>> = {
  BIEN: 'verde', // carta correcta / seña aprobada
  MAL: 'naranja', // carta incorrecta, seña mal hecha o no reconocida (+ vibración), 2 s
  PISTA: 'azul',
  ERROR: 'naranja', // falla de lectura (+ vibración)
  APAGAR: 'apagada',
};

/** Luz que enciende el propio Arduino al presionar cada botón físico. */
const LUZ_POR_BOTON: Record<Boton, ColorLuz> = { CORRECTO: 'verde', REPETIR: 'amarilla', PISTA: 'azul' };

/** Cuánto dura cada destello antes de apagarse (mismos tiempos que el .ino) */
const DURACION_LUZ: Partial<Record<ColorLuz, number>> = { verde: 1500, amarilla: 900, azul: 1500, naranja: 2000 };

/** Cada cuánto se le pregunta al Arduino si sigue ahí (PING → PONG). */
const MS_LATIDO = 2000;
/** Sin PONG durante este tiempo = el Arduino no responde. (El Arduino, a los 5 s sin PING, se apaga.) */
const MS_SIN_RESPUESTA = 6500;
const ERROR_SIN_RESPUESTA = 'El Arduino no responde: revisa el cable USB.';

const MAX_REGISTRO = 60; // cuántos mensajes recordar en el registro

/**
 * Convierte una línea de texto del Arduino en un objeto fácil de usar.
 *   "CARTA:A"                 → { tipo: 'CARTA', letra: 'A' }
 *   "DESCONOCIDA:A1 B2 C3 D4" → { tipo: 'DESCONOCIDA', uid: 'A1 B2 C3 D4' }
 *   "BOTON:CORRECTO"          → { tipo: 'BOTON', boton: 'CORRECTO' }
 *   "LISTO" / "PONG" / "PALABRA_COMPLETA" → { tipo: 'LISTO' } …
 */
export function interpretarMensaje(linea: string): MensajeInterpretado {
  const [tipo, ...resto] = linea.split(':');
  const valor = resto.join(':').trim();

  switch (tipo) {
    case 'CARTA':
      return { tipo, letra: valor.normalize('NFC').toUpperCase() };
    case 'DESCONOCIDA':
      return { tipo, uid: valor };
    case 'ERROR':
      return { tipo, detalle: valor };
    case 'BOTON': {
      const boton = valor.toUpperCase();
      if (boton === 'CORRECTO' || boton === 'REPETIR' || boton === 'PISTA') return { tipo, boton };
      return { tipo: 'OTRO' };
    }
    case 'LISTO':
    case 'PONG':
    case 'PALABRA_COMPLETA':
      return { tipo };
    default:
      return { tipo: 'OTRO' };
  }
}

class ConexionArduino {
  /**
   * Computador: Web Serial (Chrome / Edge). Android: WebUSB (ahí el selector de Web Serial no
   * muestra el Arduino conectado por cable), ver puertoUsb.ts. iPhone / iPad: no se puede.
   */
  private readonly porUsb = usarWebUsb();
  readonly soportado = typeof navigator !== 'undefined' && (this.porUsb || 'serial' in navigator);

  // Partes de la conexión real
  private puerto: PuertoSerie | null = null;
  private lector: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private escritor: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private quiereConexion = false; // true si el usuario conectó y no ha desconectado

  // Estado visible
  private estado: EstadoConexion = 'simulado';
  private luz: ColorLuz = 'apagada';
  private vibrando = false;
  private error: string | null = null;
  private registro: LineaRegistro[] = [];
  private temporizadorVibracion: ReturnType<typeof setTimeout> | undefined;
  private temporizadorLuz: ReturnType<typeof setTimeout> | undefined;
  private latido: ReturnType<typeof setInterval> | undefined;
  private ultimoPong = 0;

  private oyentesMensaje = new Set<(mensaje: MensajeArduino) => void>(); // cada mensaje del Arduino
  private oyentesCambio = new Set<() => void>(); // cambios de estado (para React)
  private instantanea!: EstadoArduino;

  constructor() {
    this.actualizarInstantanea();

    if (this.porUsb) {
      // Android (WebUSB): mismos avisos de desconectar / volver a conectar
      navigator.usb.addEventListener('disconnect', (evento) => {
        if (this.puerto instanceof PuertoUsb && evento.device === this.puerto.dispositivo) this.alPerderConexion('Se desconectó el Arduino');
      });
      navigator.usb.addEventListener('connect', (evento) => {
        if (this.quiereConexion && this.estado !== 'conectado') this.abrir(new PuertoUsb(evento.device));
      });
    } else if (this.soportado) {
      // Si se desconecta el cable…
      navigator.serial.addEventListener('disconnect', (evento) => {
        if (evento.target === this.puerto) this.alPerderConexion('Se desconectó el Arduino');
      });
      // …y si se vuelve a conectar, reconectamos solos.
      navigator.serial.addEventListener('connect', (evento) => {
        if (this.quiereConexion && this.estado !== 'conectado') this.abrir(evento.target as SerialPort);
      });
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', (evento) => this.teclaSimulada(evento));
    }
  }

  // ───────────── API pública ─────────────

  /** Pide al usuario elegir el puerto del Arduino. Debe llamarse desde un clic. */
  async conectar() {
    if (!this.soportado) {
      this.ponerError('Este navegador no puede conectarse al Arduino. Usa Chrome o Edge en el computador, o Chrome en un celular o tablet Android (los iPhone y iPad no lo permiten).');
      return;
    }
    try {
      if (this.porUsb) {
        // Android: el selector de WebUSB muestra la placa conectada por cable (o adaptador tipo C)
        const dispositivo = await navigator.usb.requestDevice({ filters: FILTROS_USB });
        await this.abrir(new PuertoUsb(dispositivo));
        return;
      }
      const puerto = await navigator.serial.requestPort();
      await this.abrir(puerto);
    } catch (e) {
      // Si el usuario cierra la ventana sin elegir, no es un error grave.
      const error = e as Error;
      if (error.name !== 'NotFoundError') this.ponerError(`No se pudo conectar: ${error.message}`);
    }
  }

  /** Reconecta sin preguntar si Chrome ya tiene permiso para un Arduino (al abrir el juego). */
  async reconectarAutomatico() {
    if (!this.soportado || this.estado !== 'simulado') return;
    if (this.porUsb) {
      const dispositivos = await navigator.usb.getDevices();
      if (dispositivos.length > 0) await this.abrir(new PuertoUsb(dispositivos[0]));
      return;
    }
    const puertos = await navigator.serial.getPorts();
    if (puertos.length > 0) await this.abrir(puertos[0]);
  }

  async desconectar() {
    this.quiereConexion = false;
    await this.cerrar();
    this.cambiarEstado('simulado');
  }

  /** Envía un comando (BIEN, MAL, REPETIR, PISTA, APAGAR, PING). */
  async enviar(comando: Comando) {
    // El PING del latido no se anota (llenaría el registro)
    if (comando !== 'PING') this.anotar({ texto: comando, origen: 'pagina', hora: Date.now() });

    // Mostramos en pantalla lo que debería hacer la tira LED / el motor.
    const luz = LUZ_POR_COMANDO[comando];
    if (luz) this.ponerLuz(luz);
    if (comando === 'MAL' || comando === 'ERROR') this.vibrar();

    if (this.estado === 'conectado' && this.escritor) {
      try {
        await this.escritor.write(new TextEncoder().encode(comando + '\n'));
      } catch (e) {
        this.alPerderConexion(`No se pudo enviar ${comando}: ${(e as Error).message}`);
      }
    } else if (comando === 'PING') {
      // En simulación respondemos como lo haría el Arduino.
      setTimeout(() => this.recibir('PONG', 'simulado'), 150);
    }
    this.avisarCambio();
  }

  /** Simula un mensaje del Arduino (lo usan el teclado y la página de prueba). */
  simular(linea: string) {
    this.recibir(linea, 'simulado');
  }

  /** Escuchar los mensajes del Arduino. Devuelve una función para dejar de escuchar. */
  suscribir(funcion: (mensaje: MensajeArduino) => void) {
    this.oyentesMensaje.add(funcion);
    return () => {
      this.oyentesMensaje.delete(funcion);
    };
  }

  /** Para React (useSyncExternalStore). */
  alCambiar = (funcion: () => void) => {
    this.oyentesCambio.add(funcion);
    return () => {
      this.oyentesCambio.delete(funcion);
    };
  };

  obtenerEstado = (): EstadoArduino => this.instantanea;

  limpiarRegistro() {
    this.registro = [];
    this.avisarCambio();
  }

  // ───────────── Partes internas ─────────────

  private async abrir(puerto: PuertoSerie) {
    this.cambiarEstado('conectando');
    try {
      await puerto.open({ baudRate: BAUDIOS_ARDUINO });
    } catch (e) {
      // "InvalidStateError" = el puerto ya estaba abierto: lo usamos igual.
      const error = e as Error;
      if (error.name !== 'InvalidStateError') {
        this.ponerError(
          puerto instanceof PuertoUsb
            ? `No se pudo abrir el Arduino por USB (chip ${puerto.chip}): ${error.message}`
            : `No se pudo abrir el puerto: ${error.message}. ¿Está abierto el Monitor Serie de Arduino?`,
        );
        if (puerto instanceof PuertoUsb) await puerto.close(); // suelta la placa para poder reintentar
        this.cambiarEstado('simulado');
        return;
      }
    }
    if (!puerto.writable || !puerto.readable) {
      this.ponerError('El puerto se abrió pero no se puede leer ni escribir.');
      this.cambiarEstado('simulado');
      return;
    }
    this.puerto = puerto;
    this.escritor = puerto.writable.getWriter();
    this.quiereConexion = true;
    this.error = null;
    this.cambiarEstado('conectado');
    this.leerSinParar(puerto.readable);
  }

  /** Lee lo que manda el Arduino y lo corta en líneas (cada mensaje termina en "\n"). */
  private async leerSinParar(entrada: ReadableStream<Uint8Array>) {
    const decodificador = new TextDecoder();
    let pendiente = '';
    const lector = entrada.getReader();
    this.lector = lector;
    try {
      while (true) {
        const { value, done } = await lector.read();
        if (done) break;
        pendiente += decodificador.decode(value, { stream: true });
        let salto: number;
        while ((salto = pendiente.indexOf('\n')) >= 0) {
          const linea = pendiente.slice(0, salto).trim(); // trim quita también el "\r"
          pendiente = pendiente.slice(salto + 1);
          if (linea) this.recibir(linea, 'arduino');
        }
      }
    } catch {
      // Llega aquí si se desconecta el cable mientras leíamos.
    } finally {
      lector.releaseLock();
      if (this.lector === lector) this.lector = null;
    }
  }

  private async cerrar() {
    try {
      await this.lector?.cancel();
    } catch {
      /* ya estaba cerrado */
    }
    try {
      this.escritor?.releaseLock();
      await this.puerto?.close();
    } catch {
      /* ya estaba cerrado */
    }
    this.escritor = null;
    this.puerto = null;
  }

  private async alPerderConexion(motivo: string) {
    await this.cerrar();
    this.ponerError(motivo + '. Se volverá a conectar solo al enchufarlo.');
    this.cambiarEstado('simulado');
  }

  private recibir(linea: string, origen: Origen) {
    const mensaje: MensajeArduino = { ...interpretarMensaje(linea), texto: linea, origen, hora: Date.now() };

    if (mensaje.tipo === 'PONG') {
      this.ultimoPong = Date.now();
      if (this.error === ERROR_SIN_RESPUESTA) {
        this.error = null;
        this.luz = 'apagada';
      }
      this.avisarCambio();
      return; // el latido no se anota
    }
    this.anotar(mensaje);

    // Reflejar en pantalla lo que hace el Arduino por su cuenta
    if (mensaje.tipo === 'BOTON') {
      this.ponerLuz(LUZ_POR_BOTON[mensaje.boton]);
      if (mensaje.boton === 'REPETIR') this.vibrar();
    }
    // Carta sin texto o mal leída: naranja + vibración (al leer bien una carta ya no vibra)
    if (mensaje.tipo === 'DESCONOCIDA' || mensaje.tipo === 'ERROR') {
      this.ponerLuz('naranja');
      this.vibrar();
    }

    for (const oyente of this.oyentesMensaje) oyente(mensaje);
    this.avisarCambio();
  }

  private teclaSimulada(evento: KeyboardEvent) {
    if (this.estado === 'conectado') return; // con Arduino real el teclado no simula
    if (evento.repeat || evento.ctrlKey || evento.altKey || evento.metaKey) return;
    // No interferir cuando se está escribiendo (p. ej. los nombres de los participantes).
    const destino = evento.target as HTMLElement | null;
    if (destino?.closest?.('input, textarea, select, [contenteditable="true"]')) return;

    const tecla = evento.key;
    if (TECLAS_SIMULACION[tecla]) {
      this.simular(TECLAS_SIMULACION[tecla]);
    } else if (tecla === '0') {
      this.simular('DESCONOCIDA:A1 B2 C3 D4');
    } else if (/^[a-zñ]$/i.test(tecla)) {
      this.simular(`CARTA:${tecla.toUpperCase()}`);
    }
  }

  /** Enciende un color en la luz de pantalla y lo apaga cuando termina su destello */
  private ponerLuz(color: ColorLuz) {
    this.luz = color;
    clearTimeout(this.temporizadorLuz);
    const ms = DURACION_LUZ[color];
    if (ms)
      this.temporizadorLuz = setTimeout(() => {
        this.luz = 'apagada';
        this.avisarCambio();
      }, ms);
  }

  private vibrar() {
    this.vibrando = true;
    clearTimeout(this.temporizadorVibracion);
    this.temporizadorVibracion = setTimeout(() => {
      this.vibrando = false;
      this.avisarCambio();
    }, 3000); // 3 pulsos de 900 ms (como el .ino)
  }

  private anotar({ texto, origen, hora }: LineaRegistro) {
    this.registro = [{ texto, origen, hora }, ...this.registro].slice(0, MAX_REGISTRO);
  }

  private ponerError(texto: string) {
    this.error = texto;
    this.avisarCambio();
  }

  private cambiarEstado(estado: EstadoConexion) {
    this.estado = estado;
    if (estado === 'simulado') this.luz = 'apagada';
    if (estado === 'conectado') this.empezarLatido();
    else this.pararLatido();
    this.avisarCambio();
  }

  /**
   * Latido: cada 2 s se manda PING. El Arduino responde PONG; si no recibe
   * PING en 5 s, apaga la tira (sin comunicación). Si aquí no llega PONG, se
   * avisa en pantalla.
   */
  private empezarLatido() {
    this.pararLatido();
    this.ultimoPong = Date.now();
    this.latido = setInterval(() => {
      void this.enviar('PING');
      if (Date.now() - this.ultimoPong > MS_SIN_RESPUESTA && this.error !== ERROR_SIN_RESPUESTA) {
        this.luz = 'apagada';
        this.ponerError(ERROR_SIN_RESPUESTA);
      }
    }, MS_LATIDO);
  }

  private pararLatido() {
    clearInterval(this.latido);
    this.latido = undefined;
  }

  private actualizarInstantanea() {
    this.instantanea = {
      soportado: this.soportado,
      estado: this.estado,
      luz: this.luz,
      vibrando: this.vibrando,
      error: this.error,
      registro: this.registro,
    };
  }

  private avisarCambio() {
    this.actualizarInstantanea();
    for (const oyente of this.oyentesCambio) oyente();
  }
}

/** La conexión única que usa todo el juego. */
export const arduino = new ConexionArduino();

// Durante el desarrollo, si se edita este archivo se recarga la página completa
// (así no quedan dos conexiones abiertas al mismo tiempo).
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload());
