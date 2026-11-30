// ─────────────────────────────────────────────────────────────
// normalizar.ts — Convierte los puntos de la cámara en números comparables.
//
// Para que no importe dónde está parada la persona ni qué tan lejos
// de la cámara, cada mano se describe con dos cosas:
//
//   1. FORMA: cada punto de la mano relativo a la MUÑECA, dividido por el
//      tamaño de la mano (muñeca → nudillo del dedo medio). Así una mano
//      grande y una pequeña, cerca o lejos, dan la misma forma.
//   2. POSICIÓN: dónde está la muñeca respecto a la NARIZ, dividido por el
//      ANCHO DE HOMBROS. Así "la mano en la frente" da lo mismo cerca o lejos.
//
// La rotación NO se corrige a propósito: en LSC la orientación de la mano
// cambia el significado.
// ─────────────────────────────────────────────────────────────
import type { CuadroCrudo, CuadroNormal, ManoNormal, Punto } from './tipos';

const MUNECA = 0;
const NUDILLO_MEDIO = 9;

/** Si no se ven los hombros, se estima su ancho como ~4 tamaños de mano. */
const HOMBROS_EN_MANOS = 4;

function distancia(a: Punto, b: Punto) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

/** Pasa de coordenadas 0–1 a píxeles, para que x e y midan lo mismo. */
function aPixeles(p: Punto, ancho: number, alto: number): Punto {
  return [p[0] * ancho, p[1] * alto];
}

function normalizarMano(
  puntos: Punto[],
  nariz: Punto | null,
  anchoHombros: number | null,
  ancho: number,
  alto: number,
): ManoNormal | null {
  const px = puntos.map((p) => aPixeles(p, ancho, alto));
  const muneca = px[MUNECA];
  const tamanoMano = distancia(muneca, px[NUDILLO_MEDIO]);
  if (tamanoMano < 1) return null; // mano mal detectada

  const forma: number[] = [];
  for (let i = 1; i < px.length; i++) {
    forma.push((px[i][0] - muneca[0]) / tamanoMano, (px[i][1] - muneca[1]) / tamanoMano);
  }

  const escala = anchoHombros ?? tamanoMano * HOMBROS_EN_MANOS;
  // Sin nariz usamos un punto fijo arriba al centro de la imagen.
  const referencia = nariz ? aPixeles(nariz, ancho, alto) : ([ancho / 2, alto * 0.3] as Punto);
  const posicion: [number, number] = [(muneca[0] - referencia[0]) / escala, (muneca[1] - referencia[1]) / escala];

  return { forma, posicion };
}

/** Normaliza un cuadro de la cámara. */
export function normalizarCuadro(cuadro: CuadroCrudo, ancho: number, alto: number): CuadroNormal {
  const anchoHombros =
    cuadro.hombroDerecho && cuadro.hombroIzquierdo
      ? distancia(aPixeles(cuadro.hombroDerecho, ancho, alto), aPixeles(cuadro.hombroIzquierdo, ancho, alto))
      : null;

  return {
    derecha: cuadro.derecha ? normalizarMano(cuadro.derecha, cuadro.nariz, anchoHombros, ancho, alto) : null,
    izquierda: cuadro.izquierda ? normalizarMano(cuadro.izquierda, cuadro.nariz, anchoHombros, ancho, alto) : null,
  };
}

/**
 * Versión en espejo (para personas zurdas): la mano derecha pasa a ser la
 * izquierda y todo se voltea horizontalmente.
 */
export function espejar(cuadro: CuadroNormal): CuadroNormal {
  const voltear = (mano: ManoNormal | null): ManoNormal | null =>
    mano && {
      forma: mano.forma.map((valor, i) => (i % 2 === 0 ? -valor : valor)),
      posicion: [-mano.posicion[0], mano.posicion[1]],
    };
  return { derecha: voltear(cuadro.izquierda), izquierda: voltear(cuadro.derecha) };
}

export function tieneManos(cuadro: CuadroNormal | CuadroCrudo) {
  return cuadro.derecha !== null || cuadro.izquierda !== null;
}

/** Quita los cuadros sin manos del inicio y del final (antes de empezar y después de terminar la seña). */
export function recortarSinManos<T extends CuadroNormal | CuadroCrudo>(cuadros: T[]): T[] {
  let inicio = 0;
  let fin = cuadros.length;
  while (inicio < fin && !tieneManos(cuadros[inicio])) inicio++;
  while (fin > inicio && !tieneManos(cuadros[fin - 1])) fin--;
  return cuadros.slice(inicio, fin);
}

/** Escoge `cantidad` cuadros repartidos por igual (para comparar secuencias del mismo largo). */
export function remuestrear<T>(cuadros: T[], cantidad: number): T[] {
  if (cuadros.length <= cantidad) return cuadros;
  const paso = (cuadros.length - 1) / (cantidad - 1);
  return Array.from({ length: cantidad }, (_, i) => cuadros[Math.round(i * paso)]);
}
