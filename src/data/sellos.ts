// ─────────────────────────────────────────────────────────────
// sellos.ts — Los sellos del álbum (G-004 · Intro · Álbum).
//
// Cada animal entrega un sello cuando el adulto termina su seña
// (orden de Figma: vaca → Cooperación, pato → Guardianes de la granja,
// pavo → Grandes aventureros, gato → Juntos lo logramos; en la Selva:
// mono → Rastreadores de huellas, rana → Miradas salvajes, tucán → Detectives
// tropicales, puma → Exploradores curiosos, tigre → Buscadores imparables y
// danta → Héroes de la selva, tras su deletreo). Los no ganados se ven como
// silueta con «?».
//
// `caja`: dónde está su silueta dentro del libro [x, y, ancho, alto] en px
// del lienzo 1920×1080 (cada silueta se emparejó con el sello de su misma
// forma).
// ─────────────────────────────────────────────────────────────
import type { Caja, IdMundo } from './animales';

export interface Sello {
  id: string;
  nombre: string;
  mundo: IdMundo;
  imagen: string;
  caja: Caja;
}

const s = (id: string, nombre: string, mundo: IdMundo, caja: Caja): Sello => ({ id, nombre, mundo, imagen: `/assets/sellos/${id}.svg`, caja });

export const SELLOS: Sello[] = [
  // Página izquierda
  s('cooperacion', 'Sello de cooperación', 'granja', [375, 284, 182, 174]),
  s('guardianes-granja', 'Guardianes de la granja', 'granja', [678, 284, 154, 174]),
  s('grandes-aventureros', 'Grandes aventureros', 'granja', [527, 474, 171, 174]),
  s('juntos-logramos', 'Juntos lo logramos', 'granja', [392, 657, 158, 174]),
  s('rastreadores-huellas', 'Rastreadores de huellas', 'selva', [670, 656, 170, 174]),
  // Página derecha
  s('miradas-salvajes', 'Miradas salvajes', 'selva', [1089, 284, 175, 174]),
  s('detectives-tropicales', 'Detectives tropicales', 'selva', [1383, 284, 161, 174]),
  s('exploradores-curiosos', 'Exploradores curiosos', 'selva', [1239, 474, 163, 174]),
  s('buscadores-imparables', 'Buscadores imparables', 'selva', [1097, 657, 160, 174]),
  s('heroes-selva', 'Héroes de la selva', 'selva', [1382, 657, 164, 174]),
];

export function selloPorId(id: string | undefined) {
  return SELLOS.find((sello) => sello.id === id);
}
