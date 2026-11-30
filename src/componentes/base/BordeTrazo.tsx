// ─────────────────────────────────────────────────────────────
// BordeTrazo.tsx — Dibuja un trazo POR DENTRO encima del contenido,
// como lo hace Figma (el trazo de un marco se pinta sobre sus hijos).
// Sirve también para trazos punteados con medidas exactas (ej. 10 / 6),
// que CSS no permite con "border-style: dashed".
// El elemento padre debe tener position: relative.
// ─────────────────────────────────────────────────────────────
interface Props {
  grosor: number;
  color: string;
  radio: number;
  /** Punteado de Figma: [largo del trazo, espacio]. Sin esto, el trazo es continuo. */
  punteado?: [number, number];
}

export default function BordeTrazo({ grosor, color, radio, punteado }: Props) {
  if (!punteado) {
    return (
      <span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          border: `${grosor}px solid ${color}`,
          borderRadius: radio,
          pointerEvents: 'none',
        }}
      />
    );
  }
  // Punteado: un rectángulo SVG con el trazo centrado a medio grosor del borde.
  const mitad = grosor / 2;
  return (
    <svg
      aria-hidden
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
    >
      <rect
        x={mitad}
        y={mitad}
        rx={Math.max(0, radio - mitad)}
        // En Chrome el ancho y alto de un <rect> se pueden dar con CSS (calc)
        style={{ width: `calc(100% - ${grosor}px)`, height: `calc(100% - ${grosor}px)` }}
        fill="none"
        stroke={color}
        strokeWidth={grosor}
        strokeDasharray={punteado.join(' ')}
      />
    </svg>
  );
}
