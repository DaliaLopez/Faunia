// ─────────────────────────────────────────────────────────────
// VideoLSC.tsx — Video de la intérprete en LSC (o GIF de instrucciones).
// Si el archivo todavía no existe, muestra un recuadro con el nombre del
// archivo esperado, para saber qué falta (como pide el documento).
// ─────────────────────────────────────────────────────────────
import { useState, type CSSProperties } from 'react';

interface Props {
  /** Ruta del video, ej. /videos/senas/vaca.mp4 */
  src?: string;
  /** Imagen fija mientras no hay video (ej. la foto de la intérprete de Figma) */
  imagen?: string;
  /** Cómo encajar el video en su recuadro */
  ajuste?: 'cover' | 'contain';
  style?: CSSProperties;
  className?: string;
}

export default function VideoLSC({ src, imagen, ajuste = 'cover', style, className }: Props) {
  const [falla, setFalla] = useState(false);
  const estiloMedio: CSSProperties = { width: '100%', height: '100%', objectFit: ajuste, display: 'block' };

  if (src && !falla) {
    return (
      <div className={className} style={style}>
        <video src={src} style={estiloMedio} autoPlay loop muted playsInline onError={() => setFalla(true)} />
      </div>
    );
  }
  if (imagen) {
    return (
      <div className={className} style={style}>
        <img src={imagen} alt="" style={estiloMedio} />
      </div>
    );
  }
  return (
    <div
      className={className}
      style={{
        display: 'grid',
        placeItems: 'center',
        padding: 12,
        background: 'repeating-linear-gradient(45deg, #e9dfc9 0 14px, #f5edda 14px 28px)',
        color: '#7a5a33',
        fontSize: 18,
        fontWeight: 700,
        textAlign: 'center',
        wordBreak: 'break-all',
        ...style,
      }}
    >
      🎬 Falta el video
      <br />
      {src ?? 'sin archivo'}
    </div>
  );
}
