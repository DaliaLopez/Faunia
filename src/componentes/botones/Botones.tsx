// ─────────────────────────────────────────────────────────────
// Botones.tsx — Botones del tablero de Figma (sección "Botones").
//   · BotonAccion      azul con flecha (Continuar/Reclamar) · verde con play (¡Vamos!/Comenzar)
//   · Boton            botón grande con ícono (verde = avanzar)
//   · BotonValidacion  círculos de validación: correcto / repetir / pista / vacío
//   · BotonCircular    botón de madera: atrás / adelante / cerrar
//   · Candado, BotonReproducir
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import Icono, { type NombreIcono } from '../base/Icono';
import './botones.css';

const B = '/assets/botones';

interface BaseBoton {
  onClick?: () => void;
  desactivado?: boolean;
  className?: string;
  style?: CSSProperties;
}

// ───────────── Botón acción ─────────────

/**
 * `guiado`: la mano indicadora lo señala → se ve como "hover" mientras la mano
 * toca (3 veces) y luego queda con un resplandor suave hasta que lo presionen.
 */
export function BotonAccion({
  color = 'azul',
  texto,
  onClick,
  desactivado,
  guiado = false,
  className = '',
  style,
}: BaseBoton & { color?: 'azul' | 'verde' | 'rojo'; texto: string; guiado?: boolean }) {
  return (
    <button
      className={`boton-accion boton-accion--${color} ${guiado ? 'guiado' : ''} ${className}`}
      onClick={onClick}
      disabled={desactivado}
      style={style}
    >
      <span className="boton-accion__texto">{texto}</span>
      {color === 'azul' ? (
        <span className="boton-accion__flecha">
          <img src={`${B}/flecha-accion.svg`} alt="" />
        </span>
      ) : color === 'verde' ? (
        <img className="boton-accion__play" src={`${B}/play-accion.svg`} alt="" />
      ) : null}
    </button>
  );
}

// ───────────── Botón (grande con ícono) ─────────────

export function Boton({
  texto,
  icono = 'flecha-derecha',
  iconoIzquierdo,
  onClick,
  desactivado,
  className = '',
  style,
}: BaseBoton & { texto: string; icono?: NombreIcono | null; iconoIzquierdo?: NombreIcono }) {
  return (
    <button className={`boton boton--verde ${className}`} onClick={onClick} disabled={desactivado} style={style}>
      {iconoIzquierdo && <Icono nombre={iconoIzquierdo} tamano={52} color="#fff" />}
      <span className="boton__texto">{texto}</span>
      {icono && <Icono nombre={icono} tamano={52} color="#fff" />}
    </button>
  );
}

// ───────────── Candado ─────────────

export function Candado({ style }: { style?: CSSProperties }) {
  return (
    <span className="candado" style={style}>
      <img src={`${B}/candado.svg`} alt="" />
    </span>
  );
}

// ───────────── Botón validación ─────────────

export type TipoValidacion = 'correcto' | 'repetir' | 'pista' | 'vacio';
export type EstadoValidacion = 'bloqueado' | 'activo' | 'seleccionado';

/** Una pieza (imagen) posicionada dentro del botón, con las medidas exactas de Figma. */
function Pieza({ src, x = 0, y = 0, ancho, alto }: { src: string; x?: number; y?: number; ancho: number; alto: number }) {
  return <img className="validacion__pieza" src={`${B}/${src}`} alt="" style={{ left: x, top: y, width: ancho, height: alto }} />;
}

function contenidoValidacion(tipo: TipoValidacion, estado: EstadoValidacion): { ancho: number; alto: number; piezas: ReactNode } {
  if (tipo === 'pista') {
    return {
      ancho: 120,
      alto: 120,
      piezas: (
        <>
          <span className="validacion__pista" />
          <Pieza src="pista-icono.svg" x={27.2} y={27.2} ancho={65.6} alto={65.6} />
          {estado === 'seleccionado' && (
            <span className="validacion__resplandor-pista">
              <img src={`${B}/pista-resplandor.svg`} alt="" />
            </span>
          )}
        </>
      ),
    };
  }
  if (estado === 'bloqueado') {
    if (tipo === 'repetir') {
      return {
        ancho: 124.53,
        alto: 120,
        piezas: (
          <>
            <Pieza src="repetir-bloqueado-sombra.svg" y={5.56} ancho={119.205} alto={114.437} />
            <Pieza src="repetir-bloqueado-cara.svg" ancho={119.205} alto={112.848} />
            <Pieza src="repetir-bloqueado-icono.svg" x={24.64} y={21.46} ancho={69.934} alto={69.934} />
            <Candado style={{ left: 90.07 }} />
          </>
        ),
      };
    }
    return {
      ancho: 122.181,
      alto: 120,
      piezas: (
        <>
          <Pieza src={tipo === 'vacio' ? 'vacio-bloqueado.svg' : 'correcto-bloqueado.svg'} ancho={119.206} alto={120} />
          <Candado style={{ left: 87.72 }} />
        </>
      ),
    };
  }
  if (tipo === 'repetir') {
    return {
      ancho: 118.307,
      alto: 119.096,
      piezas: (
        <>
          <Pieza src="repetir-activo-sombra.svg" y={5.52} ancho={118.307} alto={113.575} />
          <Pieza src="repetir-activo-cara.svg" ancho={118.307} alto={111.997} />
          <Pieza src="repetir-activo-icono.svg" x={24.45} y={21.29} ancho={69.407} alto={69.407} />
        </>
      ),
    };
  }
  // correcto (activo o seleccionado). "Vacío" solo existe bloqueado.
  // «Seleccionado» se ve igual que activo: el SVG de Figma traía dos ondas naranjas FIJAS
  // encima del botón; la onda naranja solo debe salir al presionarlo (ondaBotones).
  return {
    ancho: 118.307,
    alto: 119.096,
    piezas: <Pieza src="correcto-activo.svg" ancho={118.307} alto={119.096} />,
  };
}

export function BotonValidacion({
  tipo,
  estado = 'activo',
  onClick,
  className = '',
  style,
}: BaseBoton & { tipo: TipoValidacion; estado?: EstadoValidacion }) {
  const { ancho, alto, piezas } = contenidoValidacion(tipo, estado);
  return (
    <button
      className={`validacion validacion--${tipo} validacion--${estado} ${className}`}
      onClick={onClick}
      disabled={estado === 'bloqueado'}
      style={{ width: ancho, height: alto, ...style }}
      aria-label={tipo}
    >
      {piezas}
    </button>
  );
}

// ───────────── Botón circular de madera ─────────────

export function BotonCircular({
  tipo = 'atras',
  variante = 'circular',
  onClick,
  className = '',
  style,
}: BaseBoton & { tipo?: 'atras' | 'adelante' | 'cerrar' | 'salir'; variante?: 'circular' | 'volver' }) {
  // "volver" es la versión con borde más grueso (15 px) y flecha de 10 px.
  const trazo = variante === 'volver' ? 10 : 8;
  return (
    <button className={`boton-circular boton-circular--${variante} borde-dentro ${className}`} onClick={onClick} style={style} aria-label={tipo === 'salir' ? 'Salir de la partida' : tipo}>
      {/* El estilo del trazo va en el propio SVG (antes era un <style> que afectaba a todos los íconos de la página) */}
      <svg className="boton-circular__icono" viewBox="0 0 133 133" aria-hidden fill="none" stroke="var(--texto-tema)" strokeWidth={trazo} strokeLinecap="round" strokeLinejoin="round">
        {tipo === 'cerrar' ? (
          <path d="M46.5 46.5L86.5 86.5M86.5 46.5L46.5 86.5" />
        ) : tipo === 'salir' ? (
          // Puerta con flecha hacia la derecha (ícono «Salir de la partida» de Figma, 60×60 centrado)
          <g transform="translate(36.5 36.5)">
            <path d="M40 42.5L52.5 30L40 17.5M52.5 30H22.5" />
            <path d="M22.5 52.5H12.5C11.17 52.5 9.9 51.97 8.96 51.04C8.03 50.1 7.5 48.83 7.5 47.5V12.5C7.5 11.17 8.03 9.9 8.96 8.96C9.9 8.03 11.17 7.5 12.5 7.5H22.5" />
          </g>
        ) : (
          <path
            d="M63.5 87.5L42.5 66.5L63.5 45.5M42.5 66.5H90.5"
            transform={tipo === 'adelante' ? 'rotate(180 66.5 66.5)' : undefined}
          />
        )}
      </svg>
    </button>
  );
}

// ───────────── Botón reproducir ─────────────

export function BotonReproducir({ onClick, style, className = '' }: BaseBoton) {
  return (
    <button className={`boton-reproducir ${className}`} onClick={onClick} style={style} aria-label="Reproducir">
      <Icono nombre="play" tamano={28} color="#fff" />
    </button>
  );
}
