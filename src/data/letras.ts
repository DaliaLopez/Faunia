// ─────────────────────────────────────────────────────────────
// letras.ts — Alfabeto manual LSC: fotos de cada letra y videos de las señas.
// Las fotos son comunes a todas las palabras (PATO, PAVO y GATO reutilizan
// las mismas letras). Están en public/assets/letras/ (ver `npm run letras`).
// ─────────────────────────────────────────────────────────────

export const ABECEDARIO = [...'ABCDEFGHIJKLMN', 'Ñ', ...'OPQRSTUVWXYZ'];

/**
 * Fotos de cada letra. La primera es la que se muestra en las tarjetas;
 * las demás (si hay) sirven como ejemplos extra para la IA.
 */
export const FOTOS_LETRAS: Record<string, string[]> = Object.fromEntries(
  ABECEDARIO.map((letra) => [letra, [`/assets/letras/${letra}.jpg`]]),
);
// La P usa solo P.jpg (decisión del equipo). P-2.jpg queda en la carpeta, pero ya no se usa.

/** Foto principal de una letra (para tarjetas y pistas). */
export function fotoLetra(letra: string) {
  return FOTOS_LETRAS[letra.toUpperCase()]?.[0];
}

/** Quita tildes para armar nombres de archivo: "TUCÁN" → "TUCAN" (la Ñ se respeta). */
function sinTildes(texto: string) {
  return texto
    .replace(/Ñ/g, '\u0000')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\u0000/g, 'Ñ');
}

/** Video de la seña completa de una palabra: "VACA" → /videos/senas/vaca.mp4 */
export function rutaVideoSena(palabra: string) {
  return `/videos/senas/${sinTildes(palabra).toLowerCase()}.mp4`;
}
