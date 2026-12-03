// ─────────────────────────────────────────────────────────────
// Personajes.tsx — Zorros, animales, escenas y fondos (Granja y Selva).
//
// Las imágenes de los zorros "activo" incluyen el resplandor cian que
// indica de quién es el turno. Ese resplandor se sale del recuadro del
// personaje, por eso cada pose guarda cuánto sobresale (izq, arriba,
// der, abajo) y se compensa al dibujarla: el zorro queda EXACTAMENTE
// donde está en Figma.
// ─────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react';
import { useMundo } from '../../juego/mundo';

interface Base {
  style?: CSSProperties;
  className?: string;
}

// ───────────── Zorros ─────────────

/** [ancho, alto, sobresale izq, arriba, der, abajo] en px de Figma */
const ZORROS = {
  'adulto-de-pie-activo': [416, 628, 55, 65, 45, 35],
  'adulto-lupa': [621, 753, 0, 0, 0, 0],
  'adulto-pensando': [456, 680, 0, 0, 0, 0],
  'adulto-preocupado': [580, 618, 0, 0, 0, 0],
  'adulto-saludo-activo': [550, 709, 50, 67, 42, 38],
  'adulto-senalando-activo': [359, 618, 55, 65, 45, 35],
  'adulto-sorprendido-activo': [488, 727, 0, 0, 0, 0],
  'nino-feliz-activo': [279, 394, 55, 65, 45, 35],
  'nino-lupa': [363, 462, 0, 0, 0, 0],
  'nino-lupa-activo': [377, 479, 0, 0, 0, 0],
  'nino-pensando': [348, 489, 0, 0, 0, 0],
  'nino-pensando-activo': [348, 489, 65, 75, 55, 45],
  'nino-saludo-activo': [370, 492, 48, 17, 42, 74],
  // Selva (Figma "Screens 3 SELVA" → componente «Zorro»): /assets/zorros/selva/…
  'selva/adulto-celebrando': [418, 700, 0, 0, 0, 0],
  'selva/adulto-celebrando-activo': [418, 700, 42, 47, 37, 32],
  'selva/adulto-de-pie': [453, 700, 0, 0, 0, 0],
  'selva/adulto-de-pie-activo': [453, 700, 33, 37, 29, 25],
  'selva/adulto-lupa-arriba': [435, 700, 0, 0, 0, 0],
  'selva/adulto-lupa-arriba-activo': [435, 700, 65, 50, 57, 50],
  'selva/adulto-pensando': [386, 700, 0, 0, 0, 0],
  'selva/adulto-pensando-activo': [386, 700, 40, 44, 35, 30],
  'selva/nino-de-pie': [380, 560, 0, 0, 0, 0],
  'selva/nino-de-pie-activo': [380, 560, 35, 40, 31, 27],
  'selva/nino-lupa': [433, 560, 0, 0, 0, 0],
  'selva/nino-lupa-activo': [432, 560, 72, 79, 63, 55],
  'selva/nino-lupa-arriba': [422, 560, 0, 0, 0, 0],
  'selva/nino-lupa-arriba-activo': [422, 560, 27, 30, 24, 21],
  'selva/nino-pensando': [369, 560, 0, 0, 0, 0],
  'selva/nino-pensando-activo': [369, 560, 27, 31, 24, 21],
  'selva/nino-saludo': [385, 560, 0, 0, 0, 0],
  'selva/nino-saludo-activo': [385, 560, 29, 33, 26, 22],
} as const;

export type PoseZorro = keyof typeof ZORROS;

/**
 * Zorro en la pose indicada. `ancho` permite escalarlo (como las instancias
 * de Figma que están agrandadas o achicadas); el alto se calcula solo.
 * El zorro al que le toca jugar usa una pose "…-activo" (con resplandor).
 */
export function Zorro({ pose, ancho, style, className = '' }: Base & { pose: PoseZorro; ancho?: number }) {
  const [w, h, izq, arr, der, aba] = ZORROS[pose];
  const s = (ancho ?? w) / w;
  return (
    <div className={`zorro ${className}`} style={{ position: 'relative', width: w * s, height: h * s, flexShrink: 0, ...style }}>
      <img
        src={`/assets/zorros/${pose}.png`}
        alt=""
        style={{ position: 'absolute', left: -izq * s, top: -arr * s, width: (w + izq + der) * s, height: (h + arr + aba) * s, maxWidth: 'none' }}
      />
    </div>
  );
}

// ───────────── Escenas ilustradas ─────────────

const ESCENAS = {
  'zorros-preocupados': [561, 751],
  'zorros-choca-cinco': [680, 638],
  'zorros-colas-unidas': [845, 845],
} as const;

export function IlustracionZorros({ escena, ancho, style, className = '' }: Base & { escena: keyof typeof ESCENAS; ancho?: number }) {
  const [w, h] = ESCENAS[escena];
  const s = (ancho ?? w) / w;
  return <img className={className} src={`/assets/escenas/${escena}.png`} alt="" style={{ width: w * s, height: h * s, ...style }} />;
}

// ───────────── Animales ─────────────

const ANIMALES = {
  'vaca-1': [287, 292, 'svg'],
  'vaca-2': [251, 255, 'svg'],
  'vaca-silueta': [287, 292, 'svg'],
  'vaca-celebrando': [498, 575, 'png'],
  'pato-1': [240, 264, 'svg'],
  'pato-2': [289, 318, 'svg'],
  'pato-silueta': [240, 264, 'svg'],
  'pato-celebrando': [582, 582, 'png'],
  'gato-1': [310, 193, 'svg'],
  'gato-silueta': [310, 193, 'svg'],
  'pavo-1': [290, 291, 'svg'],
  'pavo-silueta': [290, 291, 'svg'],
  // Selva
  'mono-1': [313, 292, 'svg'],
  'mono-silueta': [313, 292, 'svg'],
  'rana-1': [426, 408, 'svg'],
  'rana-silueta': [426, 408, 'svg'],
  'tucan-1': [506, 408, 'svg'],
  'tucan-silueta': [506, 408, 'svg'],
  'puma-1': [433, 408, 'svg'],
  'puma-silueta': [433, 408, 'svg'],
  'tigre-1': [374, 408, 'svg'],
  'tigre-silueta': [374, 408, 'svg'],
  'danta-1': [384, 408, 'svg'],
  'danta-silueta': [384, 408, 'svg'],
} as const;

export type ImagenAnimal = keyof typeof ANIMALES;

export function rutaAnimal(imagen: ImagenAnimal) {
  return `/assets/animales/${imagen}.${ANIMALES[imagen][2]}`;
}

/** Animal: normal (1, 2), silueta (mapa) o celebrando. */
export function Animal({ imagen, ancho, alto, style, className = '' }: Base & { imagen: ImagenAnimal; ancho?: number; alto?: number }) {
  const [w, h] = ANIMALES[imagen];
  const s = ancho ? ancho / w : alto ? alto / h : 1;
  return <img className={className} src={rutaAnimal(imagen)} alt="" style={{ width: ancho ?? w * s, height: alto ?? h * s, ...style }} />;
}

// ───────────── Fondos y escenario ─────────────

/**
 * Fondo de la granja a pantalla completa (1920×1080). En la Selva, el de la selva. La imagen trae 10 px
 * extra por lado por el desenfoque de Figma; se compensan para que coincida.
 */
export function FondoGranja({ escena = 'establo', style }: { escena?: 'establo' | 'campo'; style?: CSSProperties }) {
  // En la Selva todas las pantallas usan el mismo fondo (selva con pasto). Se dibuja 4 px más
  // grande por lado: al escalar el lienzo, con el tamaño exacto se veía una línea blanca a la derecha
  if (useMundo() === 'selva')
    return <img src="/assets/fondos/selva.jpg" alt="" style={{ position: 'absolute', left: -4, top: -4, width: 1928, height: 1088, maxWidth: 'none', ...style }} />;
  return (
    <img
      src={`/assets/fondos/granja-${escena}.jpg`}
      alt=""
      style={{ position: 'absolute', left: -10, top: -10, width: 1940, height: 1100, maxWidth: 'none', ...style }}
    />
  );
}

export function Gallinero({ style }: { style?: CSSProperties }) {
  return <img src="/assets/ui/gallinero.png" alt="" style={{ width: 629, height: 498, ...style }} />;
}
