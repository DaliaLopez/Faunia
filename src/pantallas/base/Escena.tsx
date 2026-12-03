// ─────────────────────────────────────────────────────────────
// Escena.tsx — Piezas para armar las pantallas con las medidas EXACTAS
// de Figma (todas las cajas son [x, y, ancho, alto] en el lienzo 1920×1080).
//
//   <En caja={[100, 857, 133, 133]}>…</En>      posiciona cualquier cosa
//   <Imagen src="…" caja={[…]} espejo />         imagen decorativa
//   <PanelMadera caja={[…]} />                   panel crema con borde de madera
//   <Texto caja={[…]} tamano={48} peso={700}>     texto
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { Zorro, type PoseZorro } from '../../componentes';
import { useMundo } from '../../juego/mundo';
import './escena.css';

export type Caja = [number, number, number, number];

/** Estilo absoluto a partir de una caja de Figma. */
export function ubicar(caja: Caja, extra?: CSSProperties): CSSProperties {
  const [x, y, w, h] = caja;
  return { position: 'absolute', left: x, top: y, width: w, height: h, ...extra };
}

interface PropsEn {
  caja: Caja;
  /** Rotación de Figma en grados (positivo = antihorario, como en Figma) */
  rot?: number;
  /** Volteado horizontal (en Figma aparece como "rotación 180") */
  espejo?: boolean;
  z?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  onClick?: () => void;
}

export function En({ caja, rot, espejo, z, className, style, children, onClick }: PropsEn) {
  const transformaciones = [rot ? `rotate(${-rot}deg)` : '', espejo ? 'scaleX(-1)' : ''].filter(Boolean).join(' ');
  return (
    <div
      className={className}
      onClick={onClick}
      style={ubicar(caja, { zIndex: z, transform: transformaciones || undefined, transformOrigin: rot ? '0 0' : undefined, ...style })}
    >
      {children}
    </div>
  );
}

/** Imagen decorativa (zorros, objetos del mapa…) en su caja de Figma. */
export function Imagen({ src, caja, rot, espejo, z, ajuste = 'fill', style }: { src: string; caja: Caja; rot?: number; espejo?: boolean; z?: number; ajuste?: 'fill' | 'contain' | 'cover'; style?: CSSProperties }) {
  return (
    <En caja={caja} rot={rot} espejo={espejo} z={z} style={{ pointerEvents: 'none', ...style }}>
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: ajuste, display: 'block' }} />
    </En>
  );
}

/** Zorro de la tabla de componentes, en la caja (escalado) que tiene en la pantalla. */
export function ZorroEn({ pose, caja, z }: { pose: PoseZorro; caja: Caja; z?: number }) {
  return (
    <div style={{ position: 'absolute', left: caja[0], top: caja[1], zIndex: z, pointerEvents: 'none' }}>
      <Zorro pose={pose} ancho={caja[2]} />
    </div>
  );
}

/** Panel crema con borde de madera por fuera (los paneles de las actividades). */
export function PanelMadera({
  caja,
  grosor = 25,
  radio = 32,
  relleno = 'var(--crema)',
  sinRelleno = false,
  recortar = true,
  children,
  style,
}: {
  caja: Caja;
  grosor?: number;
  radio?: number;
  relleno?: string;
  sinRelleno?: boolean;
  /** false = el contenido puede salirse (p. ej. el brillo de los botones ✓ ↻) */
  recortar?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="borde-fuera"
      style={
        {
          ...ubicar(caja),
          '--grosor': `${grosor}px`,
          '--radio': `${radio}px`,
          '--relleno': sinRelleno ? 'transparent' : relleno,
          ...style,
        } as CSSProperties
      }
    >
      <div style={{ position: 'absolute', inset: 0, overflow: recortar ? 'hidden' : 'visible', borderRadius: radio }}>{children}</div>
    </div>
  );
}

/** Texto con la tipografía del juego. */
export function Texto({
  caja,
  tamano,
  peso = 400,
  color = 'var(--cafe-texto)',
  alinear = 'left',
  alto = 'normal',
  children,
  style,
}: {
  caja: Caja;
  tamano: number;
  peso?: number;
  color?: string;
  alinear?: 'left' | 'center' | 'right';
  alto?: number | 'normal';
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={ubicar(caja, { fontSize: tamano, fontWeight: peso, color, textAlign: alinear, lineHeight: alto, whiteSpace: 'pre-line', ...style })}>
      {children}
    </div>
  );
}

/** Contenedor de una pantalla completa (1920×1080). `data-tema`: bordes de madera (Granja) o piedra (Selva). */
export function Pantalla({ children, fondo, className = '' }: { children: ReactNode; fondo?: string; className?: string }) {
  const mundo = useMundo();
  return (
    <div className={`pantalla ${className}`} data-tema={mundo} style={{ background: fondo }}>
      {children}
    </div>
  );
}
