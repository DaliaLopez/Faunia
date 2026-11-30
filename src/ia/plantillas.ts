// ─────────────────────────────────────────────────────────────
// plantillas.ts — Carga public/senas.json (las señas grabadas en grabar.html).
// ─────────────────────────────────────────────────────────────
import { prepararPlantillas, type Plantillas } from './comparar';
import type { ArchivoSenas } from './tipos';

let cargando: Promise<Plantillas | null> | null = null;

/**
 * Devuelve las plantillas listas para comparar, o `null` si todavía no
 * existe public/senas.json (en ese caso la IA no opina y decide el niño).
 */
export function cargarPlantillas(): Promise<Plantillas | null> {
  cargando ??= fetch('/senas.json', { cache: 'no-store' })
    .then(async (respuesta) => {
      if (!respuesta.ok) return null;
      const archivo = (await respuesta.json()) as ArchivoSenas;
      return prepararPlantillas(archivo.ejemplos ?? []);
    })
    .catch(() => null); // si el archivo no existe o está dañado
  return cargando;
}

/** Revisa que un archivo cargado tenga la forma de senas.json. */
export function esArchivoSenas(datos: unknown): datos is ArchivoSenas {
  return (
    typeof datos === 'object' &&
    datos !== null &&
    (datos as ArchivoSenas).version === 1 &&
    Array.isArray((datos as ArchivoSenas).ejemplos)
  );
}
