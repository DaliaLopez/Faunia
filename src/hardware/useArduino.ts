// ─────────────────────────────────────────────────────────────
// useArduino.ts — Hooks de React para usar el Arduino en las pantallas.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ondaEn } from '../componentes/base/ondaBotones';
import { arduino, type MensajeArduino } from './arduino';

/** Estado de la conexión: { estado, luz, vibrando, error, registro, soportado }. */
export function useEstadoArduino() {
  return useSyncExternalStore(arduino.alCambiar, arduino.obtenerEstado);
}

/** Ejecuta `alRecibir(mensaje)` cada vez que llega un mensaje del Arduino. */
export function useMensajesArduino(alRecibir: (mensaje: MensajeArduino) => void) {
  const funcion = useRef(alRecibir);
  funcion.current = alRecibir; // siempre la versión más reciente

  useEffect(() => arduino.suscribir((mensaje) => funcion.current(mensaje)), []);
}

/** Configuración de un botón físico: si está habilitado y qué hacer al pulsarlo. */
export interface ConfigBoton {
  habilitado: boolean;
  alPulsar: () => void;
}

/**
 * Botones físicos de validación (verde ✓, amarillo ↻, azul pista).
 * Cada botón SOLO cuenta si la pantalla lo habilita; si no, el mensaje se ignora.
 *
 * Ejemplo:
 *   useBotonesFisicos({
 *     correcto: { habilitado: puedeValidar, alPulsar: aprobar },
 *     repetir:  { habilitado: puedeValidar, alPulsar: repetir },
 *     pista:    { habilitado: true,         alPulsar: mostrarPista },
 *   });
 */
export function useBotonesFisicos(botones: { correcto?: ConfigBoton; repetir?: ConfigBoton; pista?: ConfigBoton }) {
  useMensajesArduino((mensaje) => {
    if (mensaje.tipo !== 'BOTON') return;
    const boton = { CORRECTO: botones.correcto, REPETIR: botones.repetir, PISTA: botones.pista }[mensaje.boton];
    if (!boton?.habilitado) return;
    // Se ve en pantalla: el botón equivalente hace la onda naranja, como si lo hubieran tocado
    ondaEn(document.querySelector<HTMLElement>(`button[aria-label="${mensaje.boton.toLowerCase()}"]`));
    boton.alPulsar();
  });
}
