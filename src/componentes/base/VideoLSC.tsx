// ─────────────────────────────────────────────────────────────
// VideoLSC.tsx — Video de la intérprete en LSC (o GIF de instrucciones).
//
// · `src` puede ser una ruta o una LISTA de rutas: se usa la primera que
//   exista (p. ej. el video propio del pavo y, si no hay, el del pato).
// · Los videos de la profe son cuadrados con fondo azul: se muestran
//   completos (sin recortar las manos) sobre ese mismo azul.
// · Se reproduce sola (con `retraso` y `repeticiones` opcionales); al quedar
//   quieta se oscurece y aparece el botón ▶ encima para repetirla.
// · Si ningún archivo existe, muestra la foto de la intérprete de Figma
//   (FOTO_SIN_VIDEO); el archivo que falta sale al pasar el mouse.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Play } from 'lucide-react';

/** Un video o varios en orden de preferencia (se usa el primero que exista). */
export type FuenteVideo = string | string[];

/** Azul de fondo de los videos de la profe (_1x1_fondo_azul.mp4) */
export const AZUL_VIDEO_LSC = '#67aaf1';
/** Foto de la intérprete (Figma) que se muestra mientras falta el video de una pantalla */
export const FOTO_SIN_VIDEO = '/assets/ui/interprete-sin-video.jpg';

interface Props {
  /** Ruta del video (o varias, en orden de preferencia), ej. /videos/senas/vaca.mp4 */
  src?: FuenteVideo;
  /** Imagen fija mientras no hay video (ej. la foto de la intérprete de Figma) */
  imagen?: string;
  /** Cómo encajar el video: 'contain' = completo (por defecto), 'cover' = llena recortando */
  ajuste?: 'cover' | 'contain';
  /**
   * false (por defecto) = se reproduce solo al aparecer.
   * true = empieza quieto en el primer cuadro (turno del niño).
   * En los dos casos, cuando está quieto aparece el botón ▶ encima (con el
   * video oscurecido) para verlo otra vez.
   */
  alTocar?: boolean;
  /** Espera antes de reproducirse solo (ms), para que la persona alcance a ubicarse */
  retraso?: number;
  /** Cuántas veces se reproduce seguido (con una pausa corta entre una y otra) */
  repeticiones?: number;
  /** Si es false, no arranca solo: lo controla `senal` (cola de videos del minirreto) */
  autoReproducir?: boolean;
  /** Cada vez que cambia (y es > 0) el video se reproduce una vez desde el inicio */
  senal?: number;
  /** Se llama cuando termina la última repetición */
  alTerminar?: () => void;
  style?: CSSProperties;
  className?: string;
}

/** Primer cuadro (un poquito después de 0 para que el navegador lo dibuje) */
const INICIO = 0.01;
/** Pausa entre una repetición y la siguiente */
const MS_ENTRE_REPETICIONES = 700;

export default function VideoLSC({
  src,
  imagen,
  ajuste = 'contain',
  alTocar = false,
  retraso = 0,
  repeticiones = 1,
  autoReproducir = !alTocar,
  senal = 0,
  alTerminar,
  style,
  className,
}: Props) {
  const rutas = src === undefined ? [] : Array.isArray(src) ? src : [src];
  const clave = rutas.join('|');
  const [intento, setIntento] = useState(0);
  const [sonando, setSonando] = useState(false);
  // Mientras espera para arrancar solo, no se muestra el botón ▶
  const [esperando, setEsperando] = useState(autoReproducir);
  const video = useRef<HTMLVideoElement>(null);
  const vueltas = useRef(0);
  const temporizadores = useRef<ReturnType<typeof setTimeout>[]>([]);
  const alTerminarRef = useRef(alTerminar);
  alTerminarRef.current = alTerminar;
  useEffect(() => setIntento(0), [clave]);
  useEffect(() => () => temporizadores.current.forEach(clearTimeout), []);

  const despues = (ms: number, fn: () => void) => temporizadores.current.push(setTimeout(fn, ms));

  const arrancar = (veces: number) => {
    const v = video.current;
    if (!v) return;
    vueltas.current = veces - 1;
    v.currentTime = 0;
    v.play().catch(() => setEsperando(false));
  };

  const reproducir = (e?: { stopPropagation: () => void }) => {
    // Que el toque no llegue a la tarjeta de abajo (p. ej. la que amplía el video)
    e?.stopPropagation();
    arrancar(repeticiones);
  };

  // Cola externa (minirreto): cada señal nueva lo reproduce una vez
  useEffect(() => {
    if (senal > 0) arrancar(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [senal]);

  const alCargar = () => {
    const v = video.current;
    if (!v) return;
    if (autoReproducir) despues(retraso, () => arrancar(repeticiones));
    else v.currentTime = INICIO;
  };

  const alAcabar = () => {
    if (vueltas.current > 0) {
      vueltas.current--;
      despues(MS_ENTRE_REPETICIONES, () => {
        const v = video.current;
        if (!v) return;
        v.currentTime = 0;
        void v.play();
      });
      return;
    }
    setSonando(false);
    // El niño ve la seña quieta desde el inicio; los demás se quedan en el último cuadro
    if (alTocar && video.current) video.current.currentTime = INICIO;
    alTerminarRef.current?.();
  };

  const estiloMedio: CSSProperties = { width: '100%', height: '100%', objectFit: ajuste, display: 'block' };
  const actual = rutas[intento];
  const quieto = !sonando && !esperando;

  if (actual) {
    return (
      // isolation + overflow: el velo oscuro de la pausa queda DENTRO de los bordes del video y
      // en su propia capa (nunca por encima de los zorros ni de lo que esté afuera)
      <div className={className} style={{ background: AZUL_VIDEO_LSC, isolation: 'isolate', ...style }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: 'inherit' }}>
          <video
            key={actual}
            ref={video}
            src={actual}
            style={estiloMedio}
            preload="auto"
            muted
            playsInline
            onLoadedData={alCargar}
            onPlay={() => {
              setSonando(true);
              setEsperando(false);
            }}
            onEnded={alAcabar}
            onError={() => setIntento((i) => i + 1)}
          />
          {/* Video quieto: se oscurece para que resalte el botón ▶ (y se aclara al reproducir) */}
          {quieto && <span className="video-lsc__velo" aria-hidden />}
          {quieto && (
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
  // Sin video: la intérprete de Figma (foto quieta). El archivo que falta queda en el
  // texto de ayuda (al pasar el mouse) para saber qué video grabar.
  return (
    <div className={className} style={{ background: '#fff', ...style }} title={`Falta el video: ${rutas[0] ?? 'sin archivo'}`}>
      <img src={FOTO_SIN_VIDEO} alt="" style={{ ...estiloMedio, objectFit: 'cover' }} />
    </div>
  );
}
