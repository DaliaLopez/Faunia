// ─────────────────────────────────────────────────────────────
// Comunes.tsx — Piezas que se repiten en muchas pantallas de la Granja:
//   DialogoAbajo     cuadro de diálogo centrado abajo (actividades)
//   DialogoEn        cuadro de diálogo en una caja fija (mapa, anuncios)
//   VideoMadera      video de la intérprete con borde de madera de 20 px
//   ProgresoNivel    barra de progreso del nivel (+ ícono del álbum en el mapa)
//   VisorAmpliado    foto o video de referencia en grande (pistas con lupa)
//   BotonVolver      botón de madera "volver" (133×133)
//   videoHistoria    nombre del video de la intérprete de cada pantalla
// ─────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { BarraProgreso, BotonCircular, FOTO_SIN_VIDEO, IconoAlbum, VideoLSC, type FuenteVideo } from '../../componentes';
import { ANIMALES, MUNDOS, fotoLetra, videoLetra, type IdMundo } from '../../data/animales';
import { esLetraConMovimiento } from '../../ia/comparar';
import { useEstadoJuego } from '../../juego/estado';
import { useMundo } from '../../juego/mundo';
import { ubicar, type Caja } from './Escena';

/**
 * Diálogo de las actividades: Bold 40, relleno 24/40, crema, madera de 20 px.
 * Va centrado en la pantalla (x = 960) y arriba en `top` (867 en Figma).
 * `alto`: alto mínimo (112 en deletreo / seña / cartas; en los minirretos se ajusta solo).
 */
export function DialogoAbajo({ children, top = 867, alto, ancho, centro, style }: { children: ReactNode; top?: number; alto?: number; ancho?: number; centro?: number; style?: CSSProperties }) {
  // Con `ancho` fijo (como en Figma) el texto puede pasar a dos líneas.
  // `centro`: x del centro del diálogo (por defecto 960); sirve para correrlo al espacio libre
  // entre los zorros cuando el zorro grande lo tapa.
  return (
    <div
      className="borde-fuera dialogo-abajo"
      style={{ top, left: centro, minHeight: alto, width: ancho, whiteSpace: ancho ? 'pre-line' : undefined, ...style }}
    >
      {children}
    </div>
  );
}

/** Diálogo grande (relleno 56) en una caja fija de Figma. */
export function DialogoEn({ caja, children, style }: { caja: Caja; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="borde-fuera dialogo-en" style={ubicar(caja, style)}>
      {children}
    </div>
  );
}

/** Video de la intérprete con borde de madera por fuera (20 px, radio 32). `retraso`: espera antes de reproducirse (ms). */
export function VideoMadera({
  caja,
  video,
  grosor = 20,
  retraso,
  vacio = false,
}: {
  caja: Caja;
  video?: FuenteVideo;
  grosor?: number;
  retraso?: number;
  /** Pantalla sin video a propósito: se ve la foto de la intérprete de Figma */
  vacio?: boolean;
}) {
  return (
    <div className="borde-fuera" style={{ ...ubicar(caja), '--grosor': `${grosor}px`, '--radio': '32px', '--relleno': '#fff' } as CSSProperties}>
      {vacio ? (
        <img src={FOTO_SIN_VIDEO} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', borderRadius: 32 }} />
      ) : (
        <VideoLSC src={video} retraso={retraso} style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 32 }} />
      )}
    </div>
  );
}

/**
 * Fila superior de las pantallas del nivel (todo alineado al centro de la barra):
 *   atrás (izquierda) · barra de progreso (centro) · álbum · salir (esquina derecha).
 * La barra mide 605×108 con su borde; los botones circulares, 133.
 */
export const BARRA = {
  x: 658, // borde de contenido de la barra (queda centrada: 658 + 605/2 ≈ 960)
  y: 44,
  centroY: 44 + 42, // 86
  botonY: 44 + 42 - 66, // botones de 133 centrados con la barra
  atrasX: 68,
  salirX: 1920 - 68 - 133,
};

/**
 * Barra de progreso del nivel: animales rescatados / animales del mundo
 * (Granja: 25 % por animal). Va en el mapa del nivel y en las actividades
 * (deletreo, seña, cartas, minirretos); no en explicaciones ni transiciones.
 * `conAlbum`: el ícono del álbum a su derecha (solo en el mapa del nivel).
 */
export function ProgresoNivel({ x = BARRA.x, y = BARRA.y, mundo: deProps, conAlbum = false }: { x?: number; y?: number; mundo?: IdMundo; conAlbum?: boolean }) {
  const { rescatados } = useEstadoJuego();
  const actual = useMundo();
  const mundo = deProps ?? actual;
  const { animales, nombre } = MUNDOS[mundo];
  const hechos = animales.filter((a) => rescatados.includes(a)).length;
  return (
    <>
      <BarraProgreso fraccion={hechos / animales.length} etiqueta={`Progreso de la ${nombre}`} style={{ position: 'absolute', left: x, top: y, zIndex: 30 }} />
      {/* La barra mide 605 de ancho (con su borde) y 108 de alto: el ícono va 28 px a la derecha, centrado */}
      {conAlbum && <IconoAlbum x={x + 605 + 28} y={y + 42 - 62} />}
    </>
  );
}

/**
 * Casillas de una palabra en un espacio pensado para 4 letras (Granja). Con 5 letras
 * (TUCÁN, TIGRE, DANTA) se achican para ocupar el mismo ancho, como en "Screens 3 SELVA".
 * `ancho`: ancho de una casilla; `paso`: distancia entre el inicio de dos casillas.
 * Devuelve la escala extra (1 con 4 letras o menos), la x de cada casilla y cuánto bajarlas
 * para que queden centradas en el alto original (`alto`).
 */
export function filaCasillas(n: number, ancho: number, paso: number, alto: number) {
  const e = n <= 4 ? 1 : (3 * paso + ancho) / ((n - 1) * paso + ancho);
  return { escala: e, x: (i: number) => i * paso * e, dy: (alto * (1 - e)) / 2 };
}

export function BotonVolver({ x, y, onClick, circular = false }: { x: number; y: number; onClick?: () => void; circular?: boolean }) {
  return (
    <BotonCircular
      tipo="atras"
      variante={circular ? 'circular' : 'volver'}
      onClick={onClick}
      style={{ position: 'absolute', left: x, top: y, zIndex: 5 }}
    />
  );
}

const RUTA_HISTORIA = '/videos/historia/';
const g = (n: number) => `G-${String(n).padStart(3, '0')}`;

/** El primer animal de su mundo (vaca, mono): usa las pantallas (y los videos) de la vaca */
const esPrimero = (animal?: string) => !animal || !!ANIMALES[animal]?.tutorial;

/**
 * Video de la intérprete para una pantalla. Los códigos son los frames de
 * Figma (vaca / pato). Pavo y gato usan las pantallas del pato: primero se
 * busca su video propio (G-091-pavo.mp4) y si no existe, el del pato.
 * El mono (primer animal de la Selva) busca el suyo (G-007-mono.mp4) y si no, el de la vaca.
 */
export function videoHistoria(codigos: { vaca: string; pato?: string } | string, animal?: string): FuenteVideo {
  if (typeof codigos === 'string') return `${RUTA_HISTORIA}${codigos}.mp4`;
  if (!animal || animal === 'vaca') return `${RUTA_HISTORIA}${codigos.vaca}.mp4`;
  if (esPrimero(animal)) return [`${RUTA_HISTORIA}${codigos.vaca}-${animal}.mp4`, `${RUTA_HISTORIA}${codigos.vaca}.mp4`];
  const pato = codigos.pato ?? codigos.vaca;
  if (animal === 'pato') return `${RUTA_HISTORIA}${pato}.mp4`;
  return [`${RUTA_HISTORIA}${pato}-${animal}.mp4`, `${RUTA_HISTORIA}${pato}.mp4`];
}

/**
 * Video de una pantalla del recorrido de un animal. En Figma, las pantallas
 * del pato son las de la vaca + 84 (G-009 → G-093). Orden de búsqueda:
 * el del animal (G-093-pavo) → el del pato (G-093) → y, si el texto es igual
 * para todos los animales (`generico`), el de la vaca (G-009).
 */
export function videoAnimal(numeroVaca: number, animal?: string, generico = false): FuenteVideo {
  const vaca = `${RUTA_HISTORIA}${g(numeroVaca)}.mp4`;
  if (!animal || animal === 'vaca') return vaca;
  if (esPrimero(animal)) return [`${RUTA_HISTORIA}${g(numeroVaca)}-${animal}.mp4`, vaca];
  const pato = `${RUTA_HISTORIA}${g(numeroVaca + 84)}.mp4`;
  const rutas = animal === 'pato' ? [pato] : [`${RUTA_HISTORIA}${g(numeroVaca + 84)}-${animal}.mp4`, pato];
  return generico ? [...rutas, vaca] : rutas;
}

/** Video de una pantalla de minirreto: el segundo es el primero + 31 (G-177 → G-208); si no existe, se usa el del primero. */
export function videoMinirreto(numeroPrimero: number, ronda = 1): FuenteVideo {
  const primero = `${RUTA_HISTORIA}${g(numeroPrimero)}.mp4`;
  return ronda === 1 ? primero : [`${RUTA_HISTORIA}${g(numeroPrimero + 31 * (ronda - 1))}.mp4`, primero];
}

/** Videos del panel de calificar: la intérprete pregunta «¿Está bien o debe repetir?» y luego hace «Bien» o «Repetir» */
export const VIDEO_ESTA_BIEN = `${RUTA_HISTORIA}esta-bien.mp4`; // «El adulto ya terminó. Ahora, ¿cómo le fue?…»
/** En el turno del niño califica el adulto: «¿La palabra que armó el niño corresponde al animal…?» */
export const VIDEO_ESTA_BIEN_NINO = `${RUTA_HISTORIA}G-058.mp4`;
export const VIDEO_BIEN = `${RUTA_HISTORIA}bien.mp4`;
export const VIDEO_REPETIR = `${RUTA_HISTORIA}repetir.mp4`;

/** Qué se muestra en grande: la seña de una letra o un video (p. ej. la seña del animal) */
export type Ampliado = { letra: string; ocultarLetra?: boolean } | { video: FuenteVideo } | null;

/**
 * Referencia en grande encima de todo (pistas con lupa). Se cierra tocando
 * fuera. Las letras con movimiento muestran su video (o la foto si falta).
 */
export function VisorAmpliado({ que, alCerrar }: { que: Ampliado; alCerrar: () => void }) {
  if (!que) return null;
  return (
    <div className="ampliada" onClick={alCerrar} role="dialog" aria-label="Referencia ampliada">
      {'letra' in que ? (
        <div className="ampliada-letra" onClick={(e) => e.stopPropagation()}>
          {esLetraConMovimiento(que.letra) ? (
            <VideoLSC src={videoLetra(que.letra)} imagen={fotoLetra(que.letra)} className="ampliada-letra__video" />
          ) : (
            <img src={fotoLetra(que.letra)} alt={`Letra ${que.letra} en LSC`} />
          )}
          {/* En el turno del niño no se escribe la letra (sería darle la respuesta) */}
          {!que.ocultarLetra && <span>{que.letra}</span>}
        </div>
      ) : (
        <div className="ampliada-sena" onClick={(e) => e.stopPropagation()}>
          <VideoLSC src={que.video} className="ampliada-sena__video" />
        </div>
      )}
    </div>
  );
}
