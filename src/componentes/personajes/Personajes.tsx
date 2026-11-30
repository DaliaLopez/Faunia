// ─────────────────────────────────────────────────────────────
// Personajes.tsx — Zorros, animales, escenas y fondos de la granja.
//
// Las imágenes de los zorros "activo" incluyen el resplandor cian que
// indica de quién es el turno. Ese resplandor se sale del recuadro del
// personaje, por eso cada pose guarda cuánto sobresale (izq, arriba,
// der, abajo) y se compensa al dibujarla: el zorro queda EXACTAMENTE
// donde está en Figma.
// ─────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react';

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
 * Fondo de la granja a pantalla completa (1920×1080). La imagen trae 10 px
 * extra por lado por el desenfoque de Figma; se compensan para que coincida.
 */
export function FondoGranja({ escena = 'establo', style }: { escena?: 'establo' | 'campo'; style?: CSSProperties }) {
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
