// ─────────────────────────────────────────────────────────────
// almacen.ts — Guarda el trabajo de grabar.html en el navegador
// (localStorage) para no perderlo si se recarga la página.
// OJO: esto es solo un respaldo. Lo que usa el juego es el archivo
// senas.json que se descarga y se pone en public/.
// ─────────────────────────────────────────────────────────────
import type { Ejemplo, TipoSena } from '../ia/tipos';

const CLAVE_EJEMPLOS = 'faunia-grabar-ejemplos';
const CLAVE_ETIQUETAS = 'faunia-grabar-etiquetas';

export interface EtiquetaExtra {
  tipo: TipoSena;
  etiqueta: string;
}

function leer<T>(clave: string): T | null {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? (JSON.parse(texto) as T) : null;
  } catch {
    return null; // navegador en modo privado, datos dañados…
  }
}

/** Devuelve false si no se pudo guardar (por ejemplo, si se llenó el espacio). */
function escribir(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export const leerEjemplos = () => leer<Ejemplo[]>(CLAVE_EJEMPLOS);
export const guardarEjemplos = (ejemplos: Ejemplo[]) => escribir(CLAVE_EJEMPLOS, ejemplos);
export const leerEtiquetasExtra = () => leer<EtiquetaExtra[]>(CLAVE_ETIQUETAS) ?? [];
export const guardarEtiquetasExtra = (etiquetas: EtiquetaExtra[]) => escribir(CLAVE_ETIQUETAS, etiquetas);
