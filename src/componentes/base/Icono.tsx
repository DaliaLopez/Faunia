// ─────────────────────────────────────────────────────────────
// Icono.tsx — Iconos del tablero de Figma (48×48, public/assets/iconos/).
// Se pintan con "máscara", así toman el color que se les pida:
//   <Icono nombre="check" tamano={24} color="#fff" />
// ─────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react';

export type NombreIcono =
  | 'play' | 'flecha-derecha' | 'check' | 'repetir' | 'bombillo' | 'camara' | 'video'
  | 'cerrar' | 'oido' | 'oido-tachado' | 'mano' | 'ojo' | 'estrella' | 'apreton'
  | 'granero' | 'deletreo' | 'sena' | 'zap' | 'escudo' | 'tarjeta' | 'lector'
  | 'equipo' | 'hoja';

interface Props {
  nombre: NombreIcono;
  tamano?: number;
  ancho?: number;
  alto?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export default function Icono({ nombre, tamano = 48, ancho, alto, color = 'currentColor', className, style }: Props) {
  const url = `url('/assets/iconos/${nombre}.svg')`;
  return (
    <span
      aria-hidden
      className={className}
      style={{
        display: 'inline-block',
        flexShrink: 0,
        width: ancho ?? tamano,
        height: alto ?? tamano,
        backgroundColor: color,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        ...style,
      }}
    />
  );
}
