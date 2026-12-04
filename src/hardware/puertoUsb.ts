// ─────────────────────────────────────────────────────────────
// puertoUsb.ts — Puerto serie del Arduino por WebUSB (celulares y tablets Android).
//
// En Android, Chrome no muestra los Arduino conectados por cable en el selector
// de Web Serial (sale vacío). WebUSB sí los ve, pero hay que "hablarle" al chip
// USB de la placa directamente. Aquí van los dos chips más comunes:
//   · CDC-ACM  → Arduino Uno ORIGINAL (chip ATmega16U2), Leonardo, Micro…
//   · CH340    → la mayoría de los Arduino Uno clones (fabricante 0x1A86)
// La clase se comporta como un SerialPort de Web Serial (open, readable,
// writable, close), así arduino.ts la usa igual que en el computador.
//
// Las secuencias del CH340 siguen las de usb-serial-for-android / el driver de
// Linux (ch341). No se ha probado con una placa real: si algo falla, el aviso de
// error dice qué paso no funcionó.
// ─────────────────────────────────────────────────────────────

/** Lo que arduino.ts necesita de un puerto (lo cumplen SerialPort y PuertoUsb) */
export interface PuertoSerie {
  open(opciones: { baudRate: number }): Promise<void>;
  readonly readable: ReadableStream<Uint8Array> | null;
  readonly writable: WritableStream<Uint8Array> | null;
  close(): Promise<void>;
}

const FABRICANTE_CH34X = 0x1a86;

/** Placas que se ofrecen en el selector de WebUSB */
export const FILTROS_USB: USBDeviceFilter[] = [
  { vendorId: 0x2341 }, // Arduino (originales)
  { vendorId: 0x2a03 }, // Arduino.org
  { vendorId: FABRICANTE_CH34X }, // CH340 / CH341 (clones)
  { classCode: 0x02 }, // cualquier dispositivo serie estándar (CDC)
];

/** ¿Este navegador debe usar WebUSB en vez de Web Serial? (Android, o sin Web Serial) */
export function usarWebUsb() {
  if (typeof navigator === 'undefined' || !('usb' in navigator)) return false;
  const android = /Android/i.test(navigator.userAgent);
  return android || !('serial' in navigator);
}

export class PuertoUsb implements PuertoSerie {
  readable: ReadableStream<Uint8Array> | null = null;
  writable: WritableStream<Uint8Array> | null = null;
  private cerrado = false;
  private interfaces: number[] = [];

  constructor(readonly dispositivo: USBDevice) {}

  /** Qué chip tiene la placa (para mostrarlo en la prueba del Arduino) */
  get chip() {
    return this.dispositivo.vendorId === FABRICANTE_CH34X ? 'CH340' : 'CDC (ATmega16U2)';
  }

  async open({ baudRate }: { baudRate: number }) {
    const d = this.dispositivo;
    this.cerrado = false;
    if (!d.opened) await d.open();
    if (!d.configuration) await d.selectConfiguration(1);
    const { entrada, salida } = d.vendorId === FABRICANTE_CH34X ? await this.iniciarCh34x(baudRate) : await this.iniciarCdc(baudRate);
    this.readable = this.crearLectura(entrada);
    this.writable = new WritableStream<Uint8Array>({
      write: async (datos) => {
        await d.transferOut(salida.endpointNumber, datos as BufferSource);
      },
    });
  }

  async close() {
    this.cerrado = true;
    const d = this.dispositivo;
    for (const numero of this.interfaces) {
      try {
        await d.releaseInterface(numero);
      } catch {
        /* ya liberada */
      }
    }
    this.interfaces = [];
    try {
      if (d.opened) await d.close();
    } catch {
      /* ya cerrado */
    }
    this.readable = null;
    this.writable = null;
  }

  // ───── Lectura continua (cada transferIn trae hasta 64 bytes) ─────
  private crearLectura(entrada: USBEndpoint) {
    const d = this.dispositivo;
    return new ReadableStream<Uint8Array>({
      start: (control) => {
        const leer = async () => {
          while (!this.cerrado) {
            try {
              const r = await d.transferIn(entrada.endpointNumber, entrada.packetSize || 64);
              if (r.data && r.data.byteLength > 0) control.enqueue(new Uint8Array(r.data.buffer, r.data.byteOffset, r.data.byteLength));
            } catch (e) {
              if (!this.cerrado) control.error(e);
              return;
            }
          }
          try {
            control.close();
          } catch {
            /* ya cerrada */
          }
        };
        void leer();
      },
      cancel: () => {
        this.cerrado = true;
      },
    });
  }

  private async reclamar(numero: number) {
    await this.dispositivo.claimInterface(numero);
    this.interfaces.push(numero);
  }

  private extremos(alterna: USBAlternateInterface) {
    const entrada = alterna.endpoints.find((e) => e.direction === 'in' && e.type === 'bulk');
    const salida = alterna.endpoints.find((e) => e.direction === 'out' && e.type === 'bulk');
    if (!entrada || !salida) throw new Error('la placa no tiene los canales de datos esperados');
    return { entrada, salida };
  }

  // ───── CDC-ACM (Arduino Uno original) ─────
  private async iniciarCdc(baudios: number) {
    const d = this.dispositivo;
    const interfaces = d.configuration!.interfaces;
    const datos = interfaces.find((i) => i.alternates.some((a) => a.interfaceClass === 0x0a));
    const control = interfaces.find((i) => i.alternates.some((a) => a.interfaceClass === 0x02));
    if (!datos) throw new Error('no se encontró la interfaz serie (CDC) de la placa');
    if (control) {
      try {
        await this.reclamar(control.interfaceNumber);
      } catch {
        /* en algunos teléfonos la de control no se deja reclamar: se sigue igual */
      }
    }
    await this.reclamar(datos.interfaceNumber);
    const alterna = datos.alternates.find((a) => a.interfaceClass === 0x0a) ?? datos.alternates[0];
    const indice = (control ?? datos).interfaceNumber;

    // SET_LINE_CODING: baudios (4 bytes), 1 bit de parada, sin paridad, 8 bits
    const linea = new DataView(new ArrayBuffer(7));
    linea.setUint32(0, baudios, true);
    linea.setUint8(4, 0);
    linea.setUint8(5, 0);
    linea.setUint8(6, 8);
    await d.controlTransferOut({ requestType: 'class', recipient: 'interface', request: 0x20, value: 0, index: indice }, linea.buffer);
    // SET_CONTROL_LINE_STATE: DTR + RTS (el Arduino se reinicia y manda «LISTO»)
    await d.controlTransferOut({ requestType: 'class', recipient: 'interface', request: 0x22, value: 0x03, index: indice });
    return this.extremos(alterna);
  }

  // ───── CH340 / CH341 (clones) ─────
  private async iniciarCh34x(baudios: number) {
    const d = this.dispositivo;
    const interfaz = d.configuration!.interfaces[0];
    await this.reclamar(interfaz.interfaceNumber);
    const salidaCtrl = (request: number, value: number, index = 0) =>
      d.controlTransferOut({ requestType: 'vendor', recipient: 'device', request, value: value & 0xffff, index: index & 0xffff });
    const entradaCtrl = (request: number, value: number) => d.controlTransferIn({ requestType: 'vendor', recipient: 'device', request, value, index: 0 }, 2);

    await entradaCtrl(0x5f, 0); // versión del chip
    await salidaCtrl(0xa1, 0, 0); // iniciar
    await this.baudiosCh34x(baudios);
    await entradaCtrl(0x95, 0x2518);
    await salidaCtrl(0x9a, 0x2518, 0xc3); // recibir + enviar, 8 bits
    await entradaCtrl(0x95, 0x0706);
    await salidaCtrl(0xa1, 0x501f, 0xd90a);
    await this.baudiosCh34x(baudios);
    await salidaCtrl(0xa4, ~(0x20 | 0x40)); // DTR + RTS encendidos (lógica invertida)
    return this.extremos(interfaz.alternates[0]);
  }

  private async baudiosCh34x(baudios: number) {
    let factor = Math.floor(1532620800 / baudios);
    let divisor = 3;
    while (factor > 0xfff0 && divisor > 0) {
      factor >>= 3;
      divisor--;
    }
    factor = 0x10000 - factor;
    divisor |= 0x80;
    const salidaCtrl = (value: number, index: number) => this.dispositivo.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x9a, value, index });
    await salidaCtrl(0x1312, (factor & 0xff00) | divisor);
    await salidaCtrl(0x0f2c, factor & 0xff);
  }
}
