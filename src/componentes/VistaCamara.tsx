// ─────────────────────────────────────────────────────────────
// VistaCamara.tsx — Video de la cámara con los puntos de MediaPipe encima.
// Se ve EN ESPEJO (como un espejo real), que es más natural para quien hace
// la seña. MediaPipe analiza la imagen original, sin espejo.
//
// (En la etapa 3 se hará el componente de cámara con el diseño de Figma;
//  este es el básico que usan las páginas de prueba.)
// ─────────────────────────────────────────────────────────────
import type { ReactNode, RefObject } from 'react';
import type { EstadoCamara } from '../ia/useCamaraManos';
import './VistaCamara.css';

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  estado: EstadoCamara;
  error?: string | null;
  alComenzar: () => void;
  /** Contenido extra encima del video (cuenta regresiva, avisos…) */
  children?: ReactNode;
}

export default function VistaCamara({ videoRef, canvasRef, estado, error, alComenzar, children }: Props) {
  return (
    <div className={`vista-camara vista-camara--${estado}`}>
      <video ref={videoRef} className="vista-camara__video" playsInline muted />
      <canvas ref={canvasRef} className="vista-camara__puntos" />

      {estado === 'espera' && (
        <button className="vista-camara__comenzar" onClick={alComenzar}>
          Comenzar ▶
        </button>
      )}
      {estado === 'cargando' && <p className="vista-camara__aviso">Prendiendo la cámara…</p>}
      {estado === 'pausa' && <p className="vista-camara__aviso">En pausa</p>}
      {estado === 'error' && (
        <div className="vista-camara__aviso vista-camara__aviso--error">
          <p>{error}</p>
          <button className="vista-camara__comenzar" onClick={alComenzar}>
            Intentar de nuevo
          </button>
        </div>
      )}
      {estado === 'activa' && <span className="vista-camara__en-vivo">● Cámara activa</span>}
      {children}
    </div>
  );
}
