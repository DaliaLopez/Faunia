// ─────────────────────────────────────────────────────────────
// Camara.tsx — Cámara del jugador y video de la intérprete
// (sección "Cámara y video" del tablero de Figma).
//   · MarcoCaptura      esquinas blancas + estado (en pausa / activa / inactiva)
//   · EstadoGrabacion   "● Cámara activa" / "● Cámara en pausa"
//   · CamaraJugador     video en vivo de la cámara con su marco
//   · VideoInterpreteLSC
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, RefObject, ReactNode } from 'react';
import BordeTrazo from '../base/BordeTrazo';
import VideoLSC, { type FuenteVideo } from '../base/VideoLSC';
import { InsigniaEstado } from '../juego/Juego';
import './camara.css';

const C = '/assets/camara';

export type Formato = 'vertical' | 'horizontal';

// ───────────── Estado de grabación ─────────────

export function EstadoGrabacion({ activa, espera = false, style, className = '' }: { activa: boolean; espera?: boolean; style?: CSSProperties; className?: string }) {
  return (
    <span className={`estado-grabacion ${className}`} style={style}>
      <span className="estado-grabacion__punto">
        <img src={`${C}/${activa ? 'punto-activa' : 'punto-pausa'}.svg`} alt="" />
      </span>
      {activa ? 'Cámara activa' : espera ? 'Cámara en espera' : 'Cámara en pausa'}
    </span>
  );
}

// ───────────── Marco de captura ─────────────

export type EstadoMarco = 'grabacion' | 'validado' | 'inactiva';

export function MarcoCaptura({
  formato,
  estado,
  camaraActiva = false,
  mostrarTexto = true,
  resultado = 'correcto',
  textoInactiva,
  aviso,
  style,
}: {
  formato: Formato;
  estado: EstadoMarco;
  /** Texto del estado "inactiva" (por defecto: se activará al presionar «Comenzar») */
  textoInactiva?: string;
  /** Mensaje propio para el estado "inactiva" (reemplaza el ícono de la cámara y el texto) */
  aviso?: ReactNode;
  /** Solo en "grabacion": true = "Cámara activa", false = "Cámara en pausa" */
  camaraActiva?: boolean;
  mostrarTexto?: boolean;
  /** Insignia del estado "validado" (✓ reconocida / ✗ no reconocida) */
  resultado?: 'correcto' | 'error';
  style?: CSSProperties;
}) {
  return (
    <div className={`marco-captura marco-captura--${formato}`} style={style}>
      <img className="marco-captura__esquina" src={`${C}/esquina-si.svg`} alt="" style={{ left: 24, top: 24 }} />
      <img className="marco-captura__esquina" src={`${C}/esquina-sd.svg`} alt="" style={{ right: 24, top: 24 }} />
      <img className="marco-captura__esquina" src={`${C}/esquina-id.svg`} alt="" style={{ right: 24, bottom: 24 }} />
      <img className="marco-captura__esquina" src={`${C}/esquina-ii.svg`} alt="" style={{ left: 24, bottom: 24 }} />

      {estado !== 'inactiva' ? (
        <EstadoGrabacion
          activa={estado === 'grabacion' && camaraActiva}
          className="marco-captura__estado"
          style={{ top: formato === 'horizontal' ? 24 : 27 }}
        />
      ) : (
        mostrarTexto && <EstadoGrabacion activa={false} espera className="marco-captura__estado" style={{ top: formato === 'horizontal' ? 30 : 27 }} />
      )}

      {estado === 'validado' && <InsigniaEstado tipo={resultado} style={{ position: 'absolute', right: 18.67, top: 19 }} />}

      {estado === 'inactiva' && aviso && <div className={`marco-captura__aviso marco-captura__aviso--${formato}`}>{aviso}</div>}

      {estado === 'inactiva' && !aviso && (
        <>
          <img
            className="marco-captura__camara"
            src={`${C}/${formato === 'horizontal' ? 'camara-grande' : 'camara-mediana'}.svg`}
            alt=""
            style={formato === 'horizontal' ? { left: 298, top: 74, width: 104, height: 104 } : { left: 134, top: 97, width: 83, height: 83 }}
          />
          {mostrarTexto && (
            <p className={`marco-captura__texto marco-captura__texto--${formato}`}>
              {textoInactiva ?? (
                <>
                  La cámara se activará al presionar <strong>«Comenzar»</strong>
                </>
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}

// ───────────── Cámara del jugador ─────────────

export type EstadoCamaraJugador = 'espera' | 'activa' | 'pausa' | 'validado';

/**
 * Recuadro con la cámara en vivo. Recibe los ref del hook useCamaraManos
 * (video y canvas de puntos). Sin ref, muestra `imagen` (para el catálogo).
 */
export function CamaraJugador({
  formato,
  estado,
  videoRef,
  canvasRef,
  imagen,
  mostrarPuntos = false,
  resultado = 'correcto',
  pista,
  cargando = false,
  avisoEspera,
  style,
  className = '',
}: {
  formato: Formato;
  estado: EstadoCamaraJugador;
  /** En "validado": ✓ o ✗ */
  resultado?: 'correcto' | 'error';
  /** Video de la seña que se muestra encima de la cámara (pista, borde azul) */
  pista?: FuenteVideo;
  /** MediaPipe todavía está cargando (se muestra "Preparando la cámara…") */
  cargando?: boolean;
  /** Mensaje en el recuadro azul ANTES de prender la cámara (p. ej. «Usa una sola mano») */
  avisoEspera?: ReactNode;
  videoRef?: RefObject<HTMLVideoElement | null>;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  imagen?: string;
  mostrarPuntos?: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  const validado = estado === 'validado';
  return (
    <div className={`camara-jugador camara-jugador--${formato} ${validado ? 'camara-jugador--validado' : ''} ${className}`} style={style}>
      {videoRef ? (
        <>
          <video ref={videoRef} className="camara-jugador__video" playsInline muted style={{ opacity: estado === 'espera' ? 0 : 1 }} />
          <canvas ref={canvasRef} className="camara-jugador__video" style={{ opacity: mostrarPuntos && estado !== 'espera' ? 1 : 0 }} />
        </>
      ) : (
        imagen && <img className="camara-jugador__imagen" src={imagen} alt="" />
      )}
      {pista !== undefined ? (
        <VideoLSC src={pista} className="camara-jugador__pista" />
      ) : (
        <MarcoCaptura
          formato={formato}
          estado={estado === 'espera' || cargando ? 'inactiva' : validado ? 'validado' : 'grabacion'}
          camaraActiva={estado === 'activa'}
          resultado={resultado}
          textoInactiva={cargando ? 'Preparando la cámara…' : undefined}
          aviso={cargando ? undefined : avisoEspera}
        />
      )}
      <BordeTrazo grosor={10} color={pista !== undefined ? 'var(--azul)' : validado && resultado === 'correcto' ? 'var(--verde)' : 'var(--arena-claro)'} radio={28} />
    </div>
  );
}

// ───────────── Video de la intérprete (322×279) ─────────────

export function VideoInterpreteLSC({
  video,
  imagen,
  autoReproducir,
  senal,
  style,
  className = '',
}: {
  video?: FuenteVideo;
  imagen?: string;
  /** false = no arranca solo (lo arranca `senal`); siempre queda el botón ▶ para volver a verlo */
  autoReproducir?: boolean;
  senal?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div className={`video-interprete ${className}`} style={style}>
      <VideoLSC src={video} imagen={imagen} autoReproducir={autoReproducir} senal={senal} className="video-interprete__medio" />
      <BordeTrazo grosor={10} color="var(--arena-claro)" radio={28} />
    </div>
  );
}
