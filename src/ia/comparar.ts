// ─────────────────────────────────────────────────────────────
// comparar.ts — Compara lo que hace la persona con las señas grabadas
// y calcula un PORCENTAJE DE PARECIDO (0 a 1).
//
//  · LETRAS (quietas): "vecino más cercano". Se busca el momento de la
//    captura que más se parece a algún cuadro de los ejemplos grabados.
//  · PALABRAS (con movimiento): DTW (Dynamic Time Warping). Compara dos
//    secuencias aunque una sea más rápida o más lenta que la otra.
//
// Siempre se compara también contra la versión EN ESPEJO (zurdos) y se
// queda el mejor resultado.
// ─────────────────────────────────────────────────────────────
import {
  DISTANCIA_CERO_LETRA,
  DISTANCIA_CERO_PALABRA,
  MARGEN_EMPATE,
  PESO_POSICION_LETRA,
  PESO_POSICION_PALABRA,
  UMBRAL_PARECIDO,
} from '../config';
import { espejar, normalizarCuadro, recortarSinManos, remuestrear, tieneManos } from './normalizar';
import type { Coincidencia, CuadroNormal, Ejemplo, ManoNormal, TipoSena } from './tipos';

/** Cuadros que se usan de cada ejemplo grabado / de cada secuencia. */
const CUADROS_LETRA = 15;
const CUADROS_PALABRA = 30;

/** Plantillas ya normalizadas, agrupadas por etiqueta ("V", "VACA"…). */
export interface Plantillas {
  letras: Map<string, CuadroNormal[][]>;
  palabras: Map<string, CuadroNormal[][]>;
}

// ───────────── Distancias ─────────────

function distanciaMano(a: ManoNormal, b: ManoNormal, pesoPosicion: number) {
  let suma = 0;
  const puntos = a.forma.length / 2;
  for (let i = 0; i < a.forma.length; i += 2) {
    suma += Math.hypot(a.forma[i] - b.forma[i], a.forma[i + 1] - b.forma[i + 1]);
  }
  const forma = suma / puntos;
  const posicion = Math.hypot(a.posicion[0] - b.posicion[0], a.posicion[1] - b.posicion[1]);
  return forma + pesoPosicion * posicion;
}

function manosDe(cuadro: CuadroNormal) {
  return [cuadro.derecha, cuadro.izquierda].filter((m): m is ManoNormal => m !== null);
}

/**
 * Distancia entre dos cuadros (0 = idénticos).
 * Si una mano aparece en uno y no en el otro, se suma `penalizacion`.
 */
function distanciaCuadro(a: CuadroNormal, b: CuadroNormal, pesoPosicion: number, penalizacion: number) {
  // Señas de UNA mano: se comparan directamente aunque MediaPipe haya
  // confundido cuál mano era (pasa a veces cuando solo hay una mano).
  const manosA = manosDe(a);
  const manosB = manosDe(b);
  if (manosA.length === 1 && manosB.length === 1) return distanciaMano(manosA[0], manosB[0], pesoPosicion);
  if (manosA.length === 0 && manosB.length === 0) return 0;

  let total = 0;
  let cuenta = 0;
  for (const lado of ['derecha', 'izquierda'] as const) {
    const manoA = a[lado];
    const manoB = b[lado];
    if (!manoA && !manoB) continue;
    total += manoA && manoB ? distanciaMano(manoA, manoB, pesoPosicion) : penalizacion;
    cuenta++;
  }
  return total / cuenta;
}

function aParecido(distancia: number, distanciaCero: number) {
  return Math.min(1, Math.max(0, 1 - distancia / distanciaCero));
}

// ───────────── Letras (vecino más cercano) ─────────────

/** Parecido (0–1) entre una captura de letra y los ejemplos grabados de UNA etiqueta. */
export function parecidoLetra(captura: CuadroNormal[], ejemplos: CuadroNormal[][]) {
  const vivos = captura.filter(tieneManos);
  if (vivos.length === 0 || ejemplos.length === 0) return 0;

  let mejor = Infinity;
  for (const vivo of vivos) {
    for (const version of [vivo, espejar(vivo)]) {
      for (const ejemplo of ejemplos) {
        for (const cuadro of ejemplo) {
          const d = distanciaCuadro(version, cuadro, PESO_POSICION_LETRA, DISTANCIA_CERO_LETRA);
          if (d < mejor) mejor = d;
        }
      }
    }
  }
  return aParecido(mejor, DISTANCIA_CERO_LETRA);
}

// ───────────── Palabras (DTW) ─────────────

/**
 * DTW: busca la mejor forma de "alinear" dos secuencias en el tiempo
 * y devuelve la distancia promedio a lo largo de esa alineación.
 */
function distanciaDTW(a: CuadroNormal[], b: CuadroNormal[]) {
  const n = a.length;
  const m = b.length;
  // costo[i][j] = mejor costo acumulado alineando a[0..i] con b[0..j]
  // pasos[i][j] = cuántos pasos tiene ese camino (para sacar el promedio)
  const costo = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(Infinity));
  const pasos = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  costo[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = distanciaCuadro(a[i - 1], b[j - 1], PESO_POSICION_PALABRA, DISTANCIA_CERO_PALABRA);
      // Se puede llegar desde la diagonal, desde arriba o desde la izquierda.
      const opciones: [number, number][] = [
        [costo[i - 1][j - 1], pasos[i - 1][j - 1]],
        [costo[i - 1][j], pasos[i - 1][j]],
        [costo[i][j - 1], pasos[i][j - 1]],
      ];
      const [mejorCosto, mejorPasos] = opciones.reduce((x, y) => (y[0] < x[0] ? y : x));
      costo[i][j] = mejorCosto + d;
      pasos[i][j] = mejorPasos + 1;
    }
  }
  return costo[n][m] / pasos[n][m];
}

/** Prepara una secuencia de palabra: quita los bordes sin manos y la deja de largo fijo. */
function prepararSecuencia(cuadros: CuadroNormal[]) {
  return remuestrear(recortarSinManos(cuadros), CUADROS_PALABRA);
}

/** Parecido (0–1) entre una captura de seña completa y los ejemplos de UNA palabra. */
export function parecidoPalabra(captura: CuadroNormal[], ejemplos: CuadroNormal[][]) {
  const viva = prepararSecuencia(captura);
  if (viva.length < 3 || ejemplos.length === 0) return 0;

  const vivaEspejo = viva.map(espejar);
  let mejor = Infinity;
  for (const ejemplo of ejemplos) {
    mejor = Math.min(mejor, distanciaDTW(viva, ejemplo), distanciaDTW(vivaEspejo, ejemplo));
  }
  return aParecido(mejor, DISTANCIA_CERO_PALABRA);
}

// ───────────── Uso general ─────────────

/** Parecido con una etiqueta concreta (lo que usa el juego: "¿hizo bien la V?"). */
export function parecidoCon(plantillas: Plantillas, tipo: TipoSena, etiqueta: string, captura: CuadroNormal[]) {
  const grupo = tipo === 'letra' ? plantillas.letras : plantillas.palabras;
  const ejemplos = grupo.get(etiqueta) ?? [];
  return tipo === 'letra' ? parecidoLetra(captura, ejemplos) : parecidoPalabra(captura, ejemplos);
}

/** Compara con TODAS las etiquetas de un tipo y las ordena de más a menos parecida. */
export function clasificar(plantillas: Plantillas, tipo: TipoSena, captura: CuadroNormal[]): Coincidencia[] {
  const grupo = tipo === 'letra' ? plantillas.letras : plantillas.palabras;
  return [...grupo.keys()]
    .map((etiqueta) => ({ etiqueta, parecido: parecidoCon(plantillas, tipo, etiqueta, captura) }))
    .sort((a, b) => b.parecido - a.parecido);
}

/** Lo que decide la IA sobre una seña (solo orienta: la aprobación la da la otra persona). */
export interface Evaluacion {
  parecido: number; // 0 a 1, con la etiqueta pedida
  mejor: Coincidencia | null; // la etiqueta más parecida de todas
  reconocida: boolean; // true → «¡Muy bien!…» · false → «No reconocimos la seña…»
}

/**
 * Evalúa si la persona hizo la seña pedida. Se reconoce si:
 *   1. el parecido con la seña pedida llega al UMBRAL_PARECIDO, y
 *   2. ninguna otra seña se parece claramente más (MARGEN_EMPATE).
 */
export function evaluarSena(plantillas: Plantillas, tipo: TipoSena, etiqueta: string, captura: CuadroNormal[]): Evaluacion {
  const ranking = clasificar(plantillas, tipo, captura);
  const parecido = ranking.find((c) => c.etiqueta === etiqueta)?.parecido ?? 0;
  const mejor = ranking[0] ?? null;
  const ganaOEmpata = !mejor || mejor.etiqueta === etiqueta || parecido >= mejor.parecido - MARGEN_EMPATE;
  return { parecido, mejor, reconocida: parecido >= UMBRAL_PARECIDO && ganaOEmpata };
}

/** Normaliza los ejemplos grabados (senas.json) para poder compararlos rápido. */
export function prepararPlantillas(ejemplos: Ejemplo[]): Plantillas {
  const plantillas: Plantillas = { letras: new Map(), palabras: new Map() };
  for (const ejemplo of ejemplos) {
    const normales = ejemplo.cuadros.map((c) => normalizarCuadro(c, ejemplo.ancho, ejemplo.alto));
    const listos =
      ejemplo.tipo === 'letra'
        ? remuestrear(normales.filter(tieneManos), CUADROS_LETRA)
        : prepararSecuencia(normales);
    if (listos.length === 0) continue;

    const grupo = ejemplo.tipo === 'letra' ? plantillas.letras : plantillas.palabras;
    if (!grupo.has(ejemplo.etiqueta)) grupo.set(ejemplo.etiqueta, []);
    grupo.get(ejemplo.etiqueta)!.push(listos);
  }
  return plantillas;
}
