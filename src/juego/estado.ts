// ─────────────────────────────────────────────────────────────
// estado.ts — Progreso del juego, guardado en el navegador (localStorage):
// nombres de los participantes, en qué pantalla van, animales rescatados,
// puntos, sellos y si la Selva ya está desbloqueada.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react';

export interface EstadoJuego {
  nombres: { adulto: string; nino: string };
  /** Índice de la pantalla actual dentro del flujo (flujo.ts) */
  paso: number;
  /** La pantalla más avanzada a la que han llegado (para volver ahí tras repetir un animal) */
  pasoMaximo: number;
  rescatados: string[];
  /** Minirretos terminados (para la barra de progreso del mapa) */
  minirretos: number;
  puntos: number;
  sellos: number;
  selvaDesbloqueada: boolean;
  /** Premios ya entregados (para no sumar dos veces si vuelven atrás) */
  premiados: string[];
}

const CLAVE = 'faunia-estado';

const INICIAL: EstadoJuego = {
  nombres: { adulto: '', nino: '' },
  paso: 0,
  pasoMaximo: 0,
  rescatados: [],
  minirretos: 0,
  puntos: 0,
  sellos: 0,
  selvaDesbloqueada: false,
  premiados: [],
};

function leer(): EstadoJuego {
  try {
    const texto = localStorage.getItem(CLAVE);
    return texto ? { ...INICIAL, ...JSON.parse(texto) } : INICIAL;
  } catch {
    return INICIAL;
  }
}

let estado = leer();
const oyentes = new Set<() => void>();

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    /* sin espacio o navegador privado: el juego sigue igual */
  }
  for (const oyente of oyentes) oyente();
}

export const juego = {
  obtener: () => estado,
  actualizar(cambios: Partial<EstadoJuego> | ((actual: EstadoJuego) => Partial<EstadoJuego>)) {
    const parcial = typeof cambios === 'function' ? cambios(estado) : cambios;
    estado = { ...estado, ...parcial };
    guardar();
  },
  /** Empezar de cero (conserva la Selva desbloqueada) */
  reiniciar() {
    estado = { ...INICIAL, selvaDesbloqueada: estado.selvaDesbloqueada };
    guardar();
  },
  suscribir(funcion: () => void) {
    oyentes.add(funcion);
    return () => {
      oyentes.delete(funcion);
    };
  },
};

/**
 * Entrega un premio una sola vez (clave única por pantalla del flujo).
 * Devuelve true si se entregó ahora.
 */
export function premiar(clave: string, cambios: (actual: EstadoJuego) => Partial<EstadoJuego>) {
  if (estado.premiados.includes(clave)) return false;
  juego.actualizar((actual) => ({ ...cambios(actual), premiados: [...actual.premiados, clave] }));
  return true;
}

export function useEstadoJuego() {
  return useSyncExternalStore(juego.suscribir, juego.obtener);
}

/** Nombre para mostrar (en Figma el ejemplo es ALEJO y SEBAS) */
export function nombreDe(rol: 'adulto' | 'nino', e: EstadoJuego = estado) {
  return (e.nombres[rol] || (rol === 'adulto' ? 'Adulto' : 'Niño')).toUpperCase();
}
