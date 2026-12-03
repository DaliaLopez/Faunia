// ─────────────────────────────────────────────────────────────
// mundo.ts — En qué mundo está la pantalla actual (Granja o Selva).
//
// MotorJuego lo pone según el paso del flujo y las pantallas lo leen con
// useMundo() para elegir el fondo, los zorros y los bordes (madera en la
// Granja, piedra en la Selva: data-tema en <Pantalla>).
// ─────────────────────────────────────────────────────────────
import { createContext, useContext } from 'react';
import type { IdMundo } from '../data/animales';

export const ContextoMundo = createContext<IdMundo>('granja');

export function useMundo() {
  return useContext(ContextoMundo);
}
