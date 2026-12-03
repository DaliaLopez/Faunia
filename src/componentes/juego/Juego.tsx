// ─────────────────────────────────────────────────────────────
// Juego.tsx — Casillas, turnos, progreso, tarjetas e insignias del reto
// (sección "Juego" del tablero de Figma).
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { Hand, Pencil, ZoomIn } from 'lucide-react';
import { BotonReproducir } from '../botones/Botones';
import BordeTrazo from '../base/BordeTrazo';
import Icono from '../base/Icono';
import VideoLSC, { type FuenteVideo } from '../base/VideoLSC';
import './juego.css';

const UI = '/assets/ui';

interface Base {
  className?: string;
  style?: CSSProperties;
}

// ───────────── Insignia de estado (✓ / ✗) ─────────────

export function InsigniaEstado({ tipo, tamano = 50.334, style }: { tipo: 'correcto' | 'error'; tamano?: number; style?: CSSProperties }) {
  return (
    <span
      className={`insignia-estado insignia-estado--${tipo}`}
      style={{ width: tamano, height: tamano, borderWidth: tamano * 0.075, ...style }}
    >
      <Icono nombre={tipo === 'correcto' ? 'check' : 'cerrar'} tamano={tamano * 0.6} color="#fff" />
    </span>
  );
}

// ───────────── Casilla de letra (deletreo) ─────────────

export type EstadoCasillaLetra = 'vacia' | 'capturada' | 'correcta' | 'error' | 'oculta' | 'pista';

const TRAZO_CASILLA: Record<Exclude<EstadoCasillaLetra, 'oculta'>, { grosor: number; color: string; punteado?: [number, number] }> = {
  vacia: { grosor: 3, color: 'var(--dorado)', punteado: [10, 6] },
  capturada: { grosor: 4, color: 'var(--verde)' },
  correcta: { grosor: 5, color: 'var(--verde)' },
  error: { grosor: 6, color: 'var(--rojo)' },
  pista: { grosor: 6, color: 'var(--azul)' }, // la pista muestra la foto de la letra con borde azul
};

/**
 * Casilla de una letra.
 *  · foto: foto capturada del adulto (deletreo) o foto de la letra (pista)
 *  · letraGrande: letra de la carta que leyó el lector (turno del niño), en azul
 *  · ocultarLetra: turno del niño. No escribe la letra (sería la respuesta) y la tarjeta
 *    queda limpia, sin el rectángulo claro de abajo: la zona de la letra ocupa todo
 */
export function CasillaLetra({
  estado,
  letra,
  foto,
  letraGrande,
  ocultarLetra = false,
  className = '',
  style,
}: Base & { estado: EstadoCasillaLetra; letra: string; foto?: string; letraGrande?: string; ocultarLetra?: boolean }) {
  if (estado === 'oculta') {
    return (
      <div className={`casilla-letra casilla-letra--oculta ${className}`} style={style}>
        <span className="casilla-letra__interrogacion">?</span>
        <BordeTrazo grosor={2.99} color="var(--dorado)" radio={19.9} punteado={[9.97, 5.98]} />
      </div>
    );
  }
  const trazo = TRAZO_CASILLA[estado];
  return (
    <div className={`casilla-letra casilla-letra--${estado} ${ocultarLetra ? 'casilla-letra--limpia' : ''} ${className}`} style={style}>
      <div className="casilla-letra__foto">
        {letraGrande ? (
          <span className="casilla-letra__grande">{letraGrande}</span>
        ) : estado === 'vacia' || !foto ? (
          <span className="casilla-letra__interrogacion">?</span>
        ) : (
          <img src={foto} alt="" />
        )}
        {estado === 'pista' && <InsigniaTocar className="casilla-letra__tocar" />}
      </div>
      {!ocultarLetra && <div className="casilla-letra__etiqueta">{letra}</div>}
      {(estado === 'correcta' || estado === 'error') && (
        <InsigniaEstado tipo={estado === 'correcta' ? 'correcto' : 'error'} tamano={40} style={{ position: 'absolute', left: 84, top: 6 }} />
      )}
      <BordeTrazo grosor={trazo.grosor} color={trazo.color} radio={20} punteado={trazo.punteado} />
    </div>
  );
}

// ───────────── Casilla de palabra (minirreto "completa la palabra") ─────────────

export type EstadoCasillaPalabra = 'fija' | 'vacia' | 'activa' | 'correcta' | 'incorrecta';

export function CasillaPalabra({ estado, letra, className = '', style }: Base & { estado: EstadoCasillaPalabra; letra: string }) {
  const color = { fija: 'var(--dorado)', vacia: 'var(--dorado)', activa: 'var(--azul)', correcta: 'var(--verde)', incorrecta: 'var(--rojo-oscuro)' }[estado];
  return (
    <div className={`casilla-palabra casilla-palabra--${estado} ${className}`} style={style}>
      {letra}
      <BordeTrazo grosor={estado === 'activa' ? 6 : 4} color={color} radio={22} punteado={estado === 'vacia' ? [12, 8] : undefined} />
    </div>
  );
}

// ───────────── Etiqueta de turno ("Turno de ALEJO · adulto") ─────────────

export function EtiquetaTurno({ nombre, rol, activo = true, className = '', style }: Base & { nombre: string; rol?: string; activo?: boolean }) {
  // Sin rol (pantallas "¡Somos un equipo!"): la inactiva muestra solo el nombre, atenuado.
  return (
    <div className={`etiqueta-turno borde-fuera textura-clara ${activo ? '' : 'etiqueta-turno--inactiva'} ${rol ? '' : 'etiqueta-turno--sin-rol'} ${className}`} style={style}>
      {(activo || rol) && <span className="etiqueta-turno__de">Turno de</span>}
      <span className="etiqueta-turno__nombre">{nombre}</span>
      {rol && <span className="etiqueta-turno__rol">{rol}</span>}
    </div>
  );
}

// ───────────── Indicador de jugador (adulto / niño) ─────────────

/**
 * Lo que hace cada jugador: el adulto (oyente) hace las señas con la MANO y
 * el niño (sordo) ESCRIBE la palabra con las cartas (lápiz).
 */
export function IndicadorJugador({ tipo, style }: { tipo: 'oyente' | 'sordo'; style?: CSSProperties }) {
  const Simbolo = tipo === 'oyente' ? Hand : Pencil;
  return (
    <span className="indicador-jugador" style={style} aria-label={tipo === 'oyente' ? 'Adulto: hace las señas' : 'Niño: escribe la palabra'}>
      <Simbolo size={58} color="#fff" strokeWidth={2.4} aria-hidden />
    </span>
  );
}

// ───────────── Barra de progreso del nivel ─────────────

const ANCHO_PISTA = 465; // exacto de Figma

/**
 * `fraccion`: cuánto llevan del nivel, de 0 a 1 (con 4 animales: 0,25 por
 * cada uno rescatado). El número no se muestra dentro de la barra (se veía
 * mal): `etiqueta` + porcentaje se leen al pasar el cursor.
 */
export function BarraProgreso({ fraccion, etiqueta = 'Progreso del nivel', className = '', style }: Base & { fraccion: number; etiqueta?: string }) {
  const valor = Math.max(0, Math.min(1, fraccion));
  const porcentaje = Math.round(valor * 100);
  const ancho = Math.round(ANCHO_PISTA * valor);
  const texto = `${etiqueta}: ${porcentaje} %`;
  return (
    <div className={`barra-progreso borde-fuera ${className}`} style={style} role="progressbar" aria-valuenow={porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label={texto} title={texto}>
      <span className="barra-progreso__insignia">
        <img src={`${UI}/granero.png`} alt="" />
      </span>
      <span className="barra-progreso__pista">
        {ancho > 0 && (
          <span className="barra-progreso__relleno" style={{ width: Math.max(ancho, 30) }}>
            <span className="barra-progreso__brillo" style={{ width: Math.max(ancho - 24, 6) }} />
          </span>
        )}
      </span>
    </div>
  );
}

// ───────────── Insignia "se puede ampliar" (lupa) ─────────────

/**
 * Antes decía "×2", que en el computador parecía pedir doble clic. Ahora es
 * una lupa: con un solo clic (o toque) la imagen o el video se amplía.
 */
export function InsigniaTocar({ style, className = '' }: Base) {
  return (
    <span className={`insignia-tocar ${className}`} style={style} aria-hidden>
      <ZoomIn size={30} color="#fff" strokeWidth={3} />
    </span>
  );
}

// ───────────── Etiqueta de animal (pestaña con la carita) ─────────────

export function EtiquetaAnimal({ imagen, className = '', style }: Base & { imagen: string }) {
  return (
    <div className={`etiqueta-animal borde-fuera ${className}`} style={style}>
      <img src={imagen} alt="" />
    </div>
  );
}

// ───────────── Tarjeta de animal (minirreto "une el animal") ─────────────

export function TarjetaAnimal({
  palabra,
  imagen,
  textoArriba = false,
  imagenCaja,
  className = '',
  style,
}: Base & {
  palabra: string;
  imagen: string;
  /** El pato tiene la palabra arriba; la vaca y el mono, abajo. */
  textoArriba?: boolean;
  /** Posición y tamaño de la imagen dentro de la tarjeta (de Figma) */
  imagenCaja?: { x: number; y: number; ancho: number; alto: number };
}) {
  const caja = imagenCaja ?? (textoArriba ? { x: 58, y: 186, ancho: 271, alto: 298 } : { x: 49, y: 102, ancho: 311, alto: 317 });
  return (
    <div className={`tarjeta-animal borde-fuera ${className}`} style={style}>
      <p className="tarjeta-animal__palabra" style={{ top: textoArriba ? 94 : 469 }}>
        {palabra.split('').join(' ')}
      </p>
      <img src={imagen} alt="" style={{ left: caja.x, top: caja.y, width: caja.ancho, height: caja.alto }} />
    </div>
  );
}

// ───────────── Tarjeta de letra con seña (foto + letra, se toca para ampliar) ─────────────

/**
 * `video`: para las letras con movimiento (G, J, Ñ, S, X, Z) se muestra el
 * video; mientras no exista el archivo, se ve la foto.
 */
export function TarjetaLetraSena({ letra, foto, video, className = '', style, onClick }: Base & { letra: string; foto: string; video?: FuenteVideo; onClick?: () => void }) {
  return (
    <button className={`tarjeta-letra-sena ${className}`} style={style} onClick={onClick}>
      {video ? (
        <VideoLSC src={video} imagen={foto} ajuste="cover" className="tarjeta-letra-sena__foto tarjeta-letra-sena__video" />
      ) : (
        <img className="tarjeta-letra-sena__foto" src={foto} alt="" />
      )}
      <span className="tarjeta-letra-sena__letra">{letra}</span>
      <InsigniaTocar style={{ position: 'absolute', right: 10, top: 206 }} />
    </button>
  );
}

// ───────────── Tarjeta de seña (video de la seña completa) ─────────────

/**
 * reproducirAlTocar: el video queda quieto en el primer cuadro y se reproduce
 * una vez al tocarlo, sin agrandarse (turno del niño). Si no, se repite solo
 * y la insignia ×2 invita a ampliarlo (pantalla "Conocer").
 */
export function TarjetaSena({
  video,
  imagen,
  reproducirAlTocar = false,
  className = '',
  style,
  onClick,
}: Base & { video?: FuenteVideo; imagen?: string; reproducirAlTocar?: boolean; onClick?: () => void }) {
  return (
    <button className={`tarjeta-sena ${className}`} style={style} onClick={onClick}>
      <VideoLSC src={video} imagen={imagen} alTocar={reproducirAlTocar} className="tarjeta-sena__medio" />
      {!reproducirAlTocar && <InsigniaTocar style={{ position: 'absolute', left: 204, top: 293 }} />}
      <BordeTrazo grosor={20} color="var(--arena-claro)" radio={32} />
    </button>
  );
}

// ───────────── Tarjeta de video de seña (minirreto "une el animal") ─────────────

/**
 * Minirreto «une»: `senal` reproduce el video una vez (cola de videos),
 * `alTerminar` avisa cuando acaba y `dobleClic` muestra la insignia «x2»
 * (un clic reproduce el video, doble clic elige la tarjeta).
 */
export function TarjetaVideoSena({
  video,
  imagen,
  conFoto = false,
  alReproducir,
  senal,
  alTerminar,
  dobleClic = false,
  className = '',
  style,
}: Base & { video?: FuenteVideo; imagen?: string; conFoto?: boolean; alReproducir?: () => void; senal?: number; alTerminar?: () => void; dobleClic?: boolean }) {
  return (
    <div className={`tarjeta-video-sena borde-fuera ${className}`} style={style}>
      <div className="tarjeta-video-sena__marco">
        {conFoto && imagen ? (
          <>
            <img className="tarjeta-video-sena__foto" src={imagen} alt="" />
            <BotonReproducir onClick={alReproducir} style={{ position: 'absolute', left: 20, top: 212 }} />
          </>
        ) : (
          // El video trae su propio botón ▶ para repetirlo (VideoLSC)
          <VideoLSC src={video} imagen={imagen} autoReproducir={senal === undefined} senal={senal} alTerminar={alTerminar} className="tarjeta-video-sena__medio" />
        )}
        {dobleClic && <span className="insignia-x2" aria-hidden>x2</span>}
      </div>
    </div>
  );
}

// ───────────── Ilustración del lector y mano guía ─────────────

export function IlustracionLector({ style }: { style?: CSSProperties }) {
  return <img src={`${UI}/ilustracion-lector.png`} alt="" style={{ width: 325, height: 370, ...style }} />;
}

export function ManoGuia({ style }: { style?: CSSProperties }) {
  return <img src={`${UI}/mano-guia.png`} alt="" style={{ width: 111, height: 122, ...style }} />;
}

// ───────────── Línea de unión (minirreto) ─────────────

export type EstadoUnion = 'uniendo' | 'correcta' | 'incorrecta';
const COLOR_UNION: Record<EstadoUnion, string> = { uniendo: 'var(--cian)', correcta: 'var(--verde)', incorrecta: 'var(--rojo-union)' };

/** Línea entre dos puntos (coordenadas del contenedor). Por defecto, la de Figma: 420×64. */
export function LineaUnion({
  estado,
  desde = { x: 32, y: 32 },
  hasta = { x: 388, y: 32 },
  style,
}: {
  estado: EstadoUnion;
  desde?: { x: number; y: number };
  hasta?: { x: number; y: number };
  style?: CSSProperties;
}) {
  const color = COLOR_UNION[estado];
  return (
    <svg className="linea-union" style={style} aria-hidden>
      <line x1={desde.x} y1={desde.y} x2={hasta.x} y2={hasta.y} stroke={color} strokeWidth={26} strokeLinecap="round" />
      {[desde, hasta].map((p, i) => (
        // Punto de 64 px: relleno blanco y trazo de 12 px por dentro (radio del trazo = 32 - 6)
        <circle key={i} cx={p.x} cy={p.y} r={26} fill="#fff" stroke={color} strokeWidth={12} />
      ))}
    </svg>
  );
}

// ───────────── Resaltado de tarjeta ─────────────

export function ResaltadoTarjeta({
  estado,
  ancho = 420,
  alto = 320,
  style,
  children,
}: {
  estado: 'seleccionada' | 'correcta' | 'incorrecta';
  ancho?: number;
  alto?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div className={`resaltado-tarjeta resaltado-tarjeta--${estado}`} style={{ width: ancho, height: alto, ...style }}>
      {children}
    </div>
  );
}
