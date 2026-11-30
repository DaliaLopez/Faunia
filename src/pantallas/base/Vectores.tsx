// ─────────────────────────────────────────────────────────────
// Vectores.tsx — Zorros dibujados en vectores (grupos de Figma). En Figma
// se salen por debajo de la pantalla, así que la exportación quedó
// recortada justo en el borde inferior (y = 1080). Cada uno se ubica con
// la X del grupo en Figma; el desfase de la exportación se suma aquí.
// ─────────────────────────────────────────────────────────────
import { DECOR } from './decor';
import { Imagen } from './Escena';

/** [desfase x, y de la exportación, ancho, alto] */
const VECTORES = {
  ninoVector1: [-52, 679, 489, 401], // Group 15 (deletreo: palabra completa)
  ninoVector2: [-52, 658, 535, 422], // Group 5  (instrucciones al niño)
  ninoVector3: [-58, 607, 558, 473], // Group 44 (cartas: palabra completa, tutorial)
  ninoVector4: [0, 678, 411, 402], // Group 48 (cartas: pista) — x = 1429
  ninoVector5: [-48, 663, 412, 418], // Group 44 achicado (cartas: aprobada) — grupo en x = 1482
  adultoVector1: [0, 482, 767, 598], // Group 50, girado 9°
  adultoVector2: [0, 601, 525, 479], // Group 51, girado 12°
} as const;

export type NombreVector = keyof typeof VECTORES;

/** x = posición X del grupo en Figma */
export function Vector({ nombre, x, z }: { nombre: NombreVector; x: number; z?: number }) {
  const [dx, y, w, h] = VECTORES[nombre];
  return <Imagen src={DECOR[nombre]} caja={[x + dx, y, w, h]} z={z} />;
}
