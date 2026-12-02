// ─────────────────────────────────────────────────────────────
// Recompensas.tsx — Sellos, ícono del álbum, destellos, confeti y rayos de luz
// (sección "Recompensas" del tablero de Figma). Ya no hay monedas.
// ─────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react';
import { abrirAlbum } from '../../juego/album';
import { useEstadoJuego } from '../../juego/estado';
import './recompensas.css';

const R = '/assets/recompensas';

interface Base {
  style?: CSSProperties;
  className?: string;
}

/** Un sello del álbum (SVG de public/assets/sellos/). `id`: ver data/sellos.ts */
export function Sello({ id, style, className = '' }: Base & { id: string }) {
  return <img className={`sello ${className}`} src={`/assets/sellos/${id}.svg`} alt="" style={{ width: 560, height: 560, objectFit: 'contain', ...style }} />;
}

/**
 * Ícono circular del álbum (borde de madera y libreta con estampilla) con el
 * número de sellos guardados (sale de la misma lista que muestra el álbum,
 * así nunca se desfasan). Solo va en el mapa de cada nivel (a la derecha de la
 * barra de progreso) y en «Recompensa · Sello». Al tocarlo abre el álbum encima.
 * `recibiendo`: hace un pulso con destello (cuando le llega un sello).
 */
export function IconoAlbum({ x, y, tamano = 124, recibiendo = false }: { x: number; y: number; tamano?: number; recibiendo?: boolean }) {
  const { sellosGanados } = useEstadoJuego();
  return (
    <button
      className={`icono-album ${recibiendo ? 'icono-album--recibe' : ''}`}
      style={{ left: x, top: y, width: tamano, height: tamano }}
      aria-label={`Abrir el álbum de sellos (${sellosGanados.length} guardados)`}
      onClick={(e) => {
        e.stopPropagation();
        abrirAlbum();
      }}
    >
      <img src="/assets/ui/icono-album.png" alt="" />
      <span className="icono-album__contador" aria-hidden>
        {sellosGanados.length}
      </span>
    </button>
  );
}

/**
 * Copia de un sello que vuela desde `desde` hasta `hasta` (cajas [x, y, ancho, alto]
 * en el lienzo) y se encoge hasta el tamaño del ícono del álbum. El sello grande
 * se queda donde estaba: esta es solo la estela.
 */
export function SelloVolador({ id, desde, hasta }: { id: string; desde: [number, number, number, number]; hasta: [number, number, number, number] }) {
  const [x, y, w, h] = desde;
  const dx = hasta[0] + hasta[2] / 2 - (x + w / 2);
  const dy = hasta[1] + hasta[3] / 2 - (y + h / 2);
  return (
    <img
      className="sello-volador"
      src={`/assets/sellos/${id}.svg`}
      alt=""
      style={{ left: x, top: y, width: w, height: h, '--dx': `${dx}px`, '--dy': `${dy}px`, '--escala': hasta[2] / w } as CSSProperties}
    />
  );
}

export function Destellos({ style, className = '' }: Base) {
  return <img className={className} src={`${R}/destellos.svg`} alt="" style={{ width: 526, height: 181, ...style }} />;
}

export function Confeti({ tamano = 'mediano', style, className = '' }: Base & { tamano?: 'mediano' | 'grande' }) {
  const medidas = tamano === 'grande' ? { width: 1412, height: 617 } : { width: 1090, height: 503 };
  return <img className={`confeti ${className}`} src={`${R}/confeti-${tamano}.svg`} alt="" style={{ ...medidas, ...style }} />;
}

/** Rayos de luz detrás de las recompensas (giran lentamente). */
export function RayosDeLuz({ style, className = '' }: Base) {
  return <img className={`rayos ${className}`} src={`${R}/rayos-de-luz.png`} alt="" style={style} />;
}
