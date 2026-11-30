// ─────────────────────────────────────────────────────────────
// Recompensas.tsx — Sellos, monedas, destellos, confeti, rayos de luz
// y etiqueta de puntos (sección "Recompensas" del tablero de Figma).
// ─────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react';
import './recompensas.css';

const R = '/assets/recompensas';

interface Base {
  style?: CSSProperties;
  className?: string;
}

export function Sello({ tipo, style, className = '' }: Base & { tipo: 'cooperacion' | 'guardianes-granja' }) {
  const medidas = tipo === 'cooperacion' ? { width: 617, height: 560 } : { width: 554, height: 560 };
  return <img className={`sello ${className}`} src={`${R}/sello-${tipo}.png`} alt="" style={{ ...medidas, ...style }} />;
}

/** Pila de monedas con la cantidad ("+200 monedas"). 599×450. */
export function Monedas({ cantidad, style, className = '' }: Base & { cantidad: number }) {
  return (
    <div className={`monedas ${className}`} style={style}>
      <img className="monedas__pila" src={`${R}/monedas-pila.svg`} alt="" />
      <div className="monedas__cantidad">
        <span className="monedas__numero">+{cantidad}</span>
        <span className="monedas__unidad">monedas</span>
      </div>
    </div>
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

/** Etiqueta "+200" con borde de madera (225×84.7). */
export function EtiquetaPuntos({ puntos, style, className = '' }: Base & { puntos: number }) {
  return (
    <div className={`etiqueta-puntos borde-fuera ${className}`} style={style}>
      +{puntos}
    </div>
  );
}
