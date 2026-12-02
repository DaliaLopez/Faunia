// ─────────────────────────────────────────────────────────────
// Paneles.tsx — Paneles y textos del tablero de Figma.
//   EtiquetaInstruccion, EncabezadoPanel, LetreroTitulo, Dialogo,
//   BurbujaDialogo, PanelCompleto, ModalBilingue, PestanaPanel,
//   EtiquetaGif, VideoInterpreteGrande, GifCalificar
// Todos los bordes de madera usan las clases de estilos/bordes.css.
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { BotonAccion, BotonValidacion } from '../botones/Botones';
import Escalar from '../base/Escalar';
import Icono, { type NombreIcono } from '../base/Icono';
import VideoLSC, { type FuenteVideo } from '../base/VideoLSC';
import './paneles.css';

const UI = '/assets/ui';

interface Base {
  className?: string;
  style?: CSSProperties;
}

// ───────────── Etiqueta instrucción ─────────────

const ICONO_ETIQUETA = {
  deletreo: { src: 'etiqueta-deletreo.svg', ancho: 44, alto: 52 },
  mano: { src: 'etiqueta-mano.svg', ancho: 52, alto: 53 },
  sena: { src: 'etiqueta-sena.svg', ancho: 48, alto: 48 },
  lector: { src: 'etiqueta-lector.svg', ancho: 52, alto: 52 },
  abc: { src: 'etiqueta-abc.svg', ancho: 52, alto: 52 }, // "Completa la palabra" en el turno del niño
} as const;

export type IconoEtiqueta = keyof typeof ICONO_ETIQUETA;

export function EtiquetaInstruccion({ icono, texto, className = '', style }: Base & { icono: IconoEtiqueta; texto: string }) {
  const i = ICONO_ETIQUETA[icono];
  return (
    <div className={`etiqueta-instruccion borde-fuera ${className}`} style={style}>
      <img src={`${UI}/${i.src}`} alt="" style={{ width: i.ancho, height: i.alto }} />
      <span>{texto}</span>
    </div>
  );
}

// ───────────── Encabezado de panel ─────────────

export function EncabezadoPanel({
  icono = 'deletreo',
  titulo,
  subtitulo,
  className = '',
  style,
}: Base & { icono?: NombreIcono; titulo: string; subtitulo?: string }) {
  return (
    <div className={`encabezado-panel borde-fuera ${className}`} style={style}>
      <Icono nombre={icono} tamano={48} color="var(--texto-tema)" />
      <div className="encabezado-panel__textos">
        <p className="encabezado-panel__titulo">{titulo}</p>
        {subtitulo && <p className="encabezado-panel__subtitulo">{subtitulo}</p>}
      </div>
    </div>
  );
}

// ───────────── Letrero título ("¡Somos un equipo!") ─────────────

export function LetreroTitulo({ texto, className = '', style }: Base & { texto: string }) {
  return (
    <div className={`letrero-titulo borde-fuera ${className}`} style={style}>
      {texto}
    </div>
  );
}

// ───────────── Diálogos ─────────────

/**
 * tipo "subtitulo": cuadro grande de texto (borde 20 px).
 * tipo "titulo":    letras tamaño título (borde 10 px de madera clara).
 */
export function Dialogo({
  tipo = 'subtitulo',
  children,
  className = '',
  style,
}: Base & { tipo?: 'subtitulo' | 'titulo'; children: ReactNode }) {
  return (
    <div className={`dialogo dialogo--${tipo} borde-fuera ${tipo === 'titulo' ? 'textura-clara' : ''} ${className}`} style={style}>
      {children}
    </div>
  );
}

// ───────────── Burbuja de diálogo ─────────────

export function BurbujaDialogo({ texto, className = '', style }: Base & { texto: string }) {
  return (
    <div className={`burbuja ${className}`} style={style}>
      <p>{texto}</p>
      <img className="burbuja__cola" src={`${UI}/cola-burbuja.svg`} alt="" />
    </div>
  );
}

// ───────────── Panel completo (título + subtítulo + párrafo) ─────────────

export function PanelCompleto({
  titulo,
  subtitulo,
  parrafo,
  className = '',
  style,
}: Base & { titulo?: string; subtitulo?: string; parrafo?: ReactNode }) {
  return (
    <div className={`panel-completo borde-fuera ${className}`} style={style}>
      {titulo && <p className="panel-completo__titulo">{titulo}</p>}
      {subtitulo && <p className="panel-completo__subtitulo">{subtitulo}</p>}
      {parrafo && <p className="panel-completo__parrafo">{parrafo}</p>}
    </div>
  );
}

// ───────────── Modal bilingüe ─────────────

/** Video de la intérprete a la izquierda, texto y botón a la derecha (1278×669). */
export function ModalBilingue({
  titulo,
  subtitulo,
  textoBoton = 'Continuar',
  video,
  imagen,
  alContinuar,
  className = '',
  style,
}: Base & {
  titulo: string;
  subtitulo?: string;
  textoBoton?: string;
  video?: FuenteVideo;
  imagen?: string;
  alContinuar?: () => void;
}) {
  return (
    <div className={`modal-bilingue borde-dentro ${className}`} style={style}>
      <div className="modal-bilingue__video">
        <VideoLSC src={video} imagen={imagen} className="modal-bilingue__video-medio" />
        <Icono nombre="video" tamano={26} color="var(--texto-tema)" className="modal-bilingue__video-icono" />
      </div>
      <p className="modal-bilingue__titulo">{titulo}</p>
      {subtitulo && <p className="modal-bilingue__subtitulo">{subtitulo}</p>}
      <BotonAccion color="azul" texto={textoBoton} onClick={alContinuar} className="modal-bilingue__boton" />
    </div>
  );
}

// ───────────── Pestaña de panel ─────────────

export function PestanaPanel({ children, className = '', style }: Base & { children?: ReactNode }) {
  return (
    <div className={`pestana-panel borde-fuera ${className}`} style={style}>
      {children}
    </div>
  );
}

// ───────────── Etiqueta GIF ─────────────

export function EtiquetaGif({ className = '', style }: Base) {
  return (
    <div className={`etiqueta-gif ${className}`} style={style}>
      <img src={`${UI}/bucle-gif.svg`} alt="" />
      <span>GIF</span>
    </div>
  );
}

// ───────────── Video intérprete grande ─────────────

export function VideoInterpreteGrande({ video, imagen, className = '', style }: Base & { video?: FuenteVideo; imagen?: string }) {
  return (
    <div className={`video-grande borde-fuera ${className}`} style={style}>
      <VideoLSC src={video} imagen={imagen} className="video-grande__medio" />
    </div>
  );
}

// ───────────── GIF calificar (botones ✓ y ↻ con la mano guía) ─────────────

/** guia = false: sin la mano ni el brillo naranja (solo la vaca, que es el tutorial, los lleva) */
export function GifCalificar({ guia = true, className = '', style }: Base & { guia?: boolean }) {
  const escala = 152.2 / 118.307; // los botones están agrandados en Figma
  return (
    <div className={`gif-calificar ${className}`} style={style}>
      <div className="gif-calificar__fondo" />
      <EtiquetaGif className="gif-calificar__etiqueta" />
      <Escalar ancho={118.307} alto={119.096} escala={escala} style={{ position: 'absolute', left: 64, top: 81 }}>
        <BotonValidacion tipo="correcto" estado={guia ? 'seleccionado' : 'activo'} />
      </Escalar>
      <Escalar ancho={118.307} alto={119.096} escala={escala} style={{ position: 'absolute', left: 245, top: 81 }}>
        <BotonValidacion tipo="repetir" estado="activo" />
      </Escalar>
      {guia && <img className="gif-calificar__mano" src={`${UI}/mano-guia.png`} alt="" />}
    </div>
  );
}
