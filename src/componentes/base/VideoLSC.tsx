// ─────────────────────────────────────────────────────────────
// VideoLSC.tsx — Video de la intérprete en LSC (o GIF de instrucciones).
//
// · `src` puede ser una ruta o una LISTA de rutas: se usa la primera que
//   exista (p. ej. el video propio del pavo y, si no hay, el del pato).
// · Los videos de la profe son cuadrados con fondo azul: se muestran
//   completos (sin recortar las manos) sobre ese mismo azul.
// · Se reproduce una vez; luego queda el botón ▶ encima para repetirlo.
// · Si ningún archivo existe, muestra un recuadro con el nombre del
//   archivo esperado, para saber qué falta (como pide el documento).
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Play } from 'lucide-react';

/** Un video o varios en orden de preferencia (se usa el primero que exista). */
export type FuenteVideo = string | string[];

/** Azul de fondo de los videos de la profe (_1x1_fondo_azul.mp4) */
export const AZUL_VIDEO_LSC = '#67aaf1';

interface Props {
  /** Ruta del video (o varias, en orden de preferencia), ej. /videos/senas/vaca.mp4 */
  src?: FuenteVideo;
  /** Imagen fija mientras no hay video (ej. la foto de la intérprete de Figma) */
  imagen?: string;
  /** Cómo encajar el video: 'contain' = completo (por defecto), 'cover' = llena recortando */
  ajuste?: 'cover' | 'contain';
  /**
   * false (por defecto) = se reproduce solo UNA vez al aparecer.
   * true = empieza quieto en el primer cuadro (turno del niño).
   * En los dos casos, cuando está quieto aparece el botón ▶ encima para
   * verlo otra vez (borde de madera, fondo durazno).
   */
  alTocar?: boolean;
  style?: CSSProperties;
  className?: string;
}

/** Primer cuadro (un poquito después de 0 para que el navegador lo dibuje) */
const INICIO = 0.01;

export default function VideoLSC({ src, imagen, ajuste = 'contain', alTocar = false, style, className }: Props) {
  const rutas = src === undefined ? [] : Array.isArray(src) ? src : [src];
  const clave = rutas.join('|');
  const [intento, setIntento] = useState(0);
  const [sonando, setSonando] = useState(!alTocar);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => setIntento(0), [clave]);

  const reproducir = (e?: { stopPropagation: () => void }) => {
    // Que el toque no llegue a la tarjeta de abajo (p. ej. la que amplía el video)
    e?.stopPropagation();
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play();
    setSonando(true);
  };
  const alTerminar = () => {
    setSonando(false);
    // El niño ve la seña quieta desde el inicio; los demás se quedan en el último cuadro
    if (alTocar && video.current) video.current.currentTime = INICIO;
  };

  const estiloMedio: CSSProperties = { width: '100%', height: '100%', objectFit: ajuste, display: 'block' };
  const actual = rutas[intento];

  if (actual) {
    return (
      <div className={className} style={{ background: AZUL_VIDEO_LSC, ...style }}>
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <video
            key={actual}
            ref={video}
            src={actual}
            style={estiloMedio}
            autoPlay={!alTocar}
            preload="auto"
            muted
            playsInline
            onLoadedData={alTocar ? () => video.current && (video.current.currentTime = INICIO) : undefined}
            onPlay={() => setSonando(true)}
            onEnded={alTerminar}
            onError={() => setIntento((i) => i + 1)}
          />
          {!sonando && (
            // span (no <button>): este video a veces va dentro de una tarjeta que ya es botón
            <span
              className="video-lsc__repetir borde-dentro"
              role="button"
              tabIndex={0}
              aria-label="Ver el video otra vez"
              onClick={reproducir}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && reproducir(e)}
            >
              <Play size={46} fill="currentColor" strokeWidth={0} aria-hidden />
            </span>
          )}
        </div>
      </div>
    );
  }
  if (imagen) {
    return (
      <div className={className} style={style}>
        <img src={imagen} alt="" style={{ ...estiloMedio, objectFit: 'cover' }} />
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
      {rutas[0] ?? 'sin archivo'}
    </div>
  );
}
