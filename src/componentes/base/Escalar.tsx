// ─────────────────────────────────────────────────────────────
// Escalar.tsx — En Figma muchas instancias están agrandadas o achicadas
// (ej. un botón de 120 px usado a 152 px). Este envoltorio escala el
// componente completo sin deformarlo y ocupa el tamaño ya escalado.
//   <Escalar ancho={120} alto={120} escala={152 / 120}>…</Escalar>
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';

interface Props {
  ancho: number; // tamaño original del componente
  alto: number;
  escala: number;
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export default function Escalar({ ancho, alto, escala, children, style, className }: Props) {
  return (
    <div className={className} style={{ position: 'relative', width: ancho * escala, height: alto * escala, ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: ancho, height: alto, transform: `scale(${escala})`, transformOrigin: '0 0' }}>
        {children}
      </div>
    </div>
  );
}
