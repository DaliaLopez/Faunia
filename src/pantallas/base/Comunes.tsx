// ─────────────────────────────────────────────────────────────
// Comunes.tsx — Piezas que se repiten en muchas pantallas de la Granja:
//   DialogoAbajo     cuadro de diálogo centrado abajo (actividades)
//   DialogoEn        cuadro de diálogo en una caja fija (mapa, anuncios)
//   VideoMadera      video de la intérprete con borde de madera de 20 px
//   ContadorPuntos   "+100" con la moneda (mapa actualizado)
//   BotonVolver      botón de madera "volver" (133×133)
//   videoHistoria    nombre del video de la intérprete de cada pantalla
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { BotonCircular, VideoLSC } from '../../componentes';
import { ubicar, type Caja } from './Escena';

/**
 * Diálogo de las actividades: Bold 40, relleno 24/40, crema, madera de 20 px.
 * Va centrado en la pantalla (x = 960) y arriba en `top` (867 en Figma).
 * `alto`: alto mínimo (112 en deletreo / seña / cartas; en los minirretos se ajusta solo).
 */
export function DialogoAbajo({ children, top = 867, alto, ancho, style }: { children: ReactNode; top?: number; alto?: number; ancho?: number; style?: CSSProperties }) {
  // Con `ancho` fijo (como en Figma) el texto puede pasar a dos líneas
  return (
    <div
      className="borde-fuera dialogo-abajo"
      style={{ top, minHeight: alto, width: ancho, whiteSpace: ancho ? 'pre-line' : undefined, ...style }}
    >
      {children}
    </div>
  );
}

/** Diálogo grande (relleno 56) en una caja fija de Figma. */
export function DialogoEn({ caja, children, style }: { caja: Caja; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="borde-fuera dialogo-en" style={ubicar(caja, style)}>
      {children}
    </div>
  );
}

/** Video de la intérprete con borde de madera por fuera (20 px, radio 32). */
export function VideoMadera({ caja, video, grosor = 20 }: { caja: Caja; video?: string; grosor?: number }) {
  return (
    <div className="borde-fuera" style={{ ...ubicar(caja), '--grosor': `${grosor}px`, '--radio': '32px', '--relleno': '#fff' } as CSSProperties}>
      <VideoLSC src={video} style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 32 }} />
    </div>
  );
}

/** Contador "+100" con moneda: crema, madera 12 px, radio 44, alto 90 (el ancho se ajusta al número). */
export function ContadorPuntos({ x, y, texto }: { x: number; y: number; texto: string }) {
  return (
    <div className="borde-fuera contador-puntos" style={{ position: 'absolute', left: x, top: y, height: 90 }}>
      <img src="/assets/recompensas/moneda.png" alt="" style={{ width: 69, height: 69, margin: '11px 18px 0 10px' }} />
      <span style={{ lineHeight: '70px', marginTop: 10 }}>{texto}</span>
    </div>
  );
}

export function BotonVolver({ x, y, onClick, circular = false }: { x: number; y: number; onClick?: () => void; circular?: boolean }) {
  return (
    <BotonCircular
      tipo="atras"
      variante={circular ? 'circular' : 'volver'}
      onClick={onClick}
      style={{ position: 'absolute', left: x, top: y, zIndex: 5 }}
    />
  );
}

/**
 * Video de la intérprete para una pantalla. Los códigos son los frames de
 * Figma (vaca / pato). Pavo y gato usan las plantillas del pato, así que su
 * video lleva el código del pato y el nombre del animal: G-093-pavo.mp4
 */
export function videoHistoria(codigos: { vaca: string; pato?: string } | string, animal?: string) {
  if (typeof codigos === 'string') return `/videos/historia/${codigos}.mp4`;
  if (!animal || animal === 'vaca') return `/videos/historia/${codigos.vaca}.mp4`;
  const pato = codigos.pato ?? codigos.vaca;
  return `/videos/historia/${animal === 'pato' ? pato : `${pato}-${animal}`}.mp4`;
}

const g = (n: number) => `G-${String(n).padStart(3, '0')}`;

/**
 * Video de una pantalla del recorrido de un animal. En Figma, las pantallas
 * del pato son las de la vaca + 84 (G-009 → G-093). Pavo y gato usan las del
 * pato con su nombre: G-093-pavo.mp4
 */
export function videoAnimal(numeroVaca: number, animal?: string) {
  if (!animal || animal === 'vaca') return `/videos/historia/${g(numeroVaca)}.mp4`;
  const pato = g(numeroVaca + 84);
  return `/videos/historia/${animal === 'pato' ? pato : `${pato}-${animal}`}.mp4`;
}

/** Video de una pantalla de minirreto: el segundo es el primero + 31 (G-177 → G-208). */
export function videoMinirreto(numeroPrimero: number, ronda = 1) {
  return `/videos/historia/${g(numeroPrimero + 31 * (ronda - 1))}.mp4`;
}
