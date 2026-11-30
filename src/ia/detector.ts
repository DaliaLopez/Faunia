// ─────────────────────────────────────────────────────────────
// detector.ts — Carga MediaPipe (gratis, corre en el navegador) y
// detecta en cada cuadro del video:
//   · HandLandmarker: hasta 2 manos, 21 puntos por mano
//   · PoseLandmarker: SOLO usamos la nariz y los hombros como referencia
// Los archivos están en public/mediapipe (funciona sin internet).
// ─────────────────────────────────────────────────────────────
import {
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker,
  type HandLandmarkerResult,
  type NormalizedLandmark,
  type PoseLandmarkerResult,
} from '@mediapipe/tasks-vision';
import type { CuadroCrudo, Punto } from './tipos';

const RUTA_WASM = '/mediapipe/wasm';
const MODELO_MANOS = '/mediapipe/modelos/hand_landmarker.task';
const MODELO_CUERPO = '/mediapipe/modelos/pose_landmarker_lite.task';

// Índices de los puntos del cuerpo en PoseLandmarker
const NARIZ = 0;
const HOMBRO_IZQUIERDO = 11;
const HOMBRO_DERECHO = 12;

export interface Detectores {
  manos: HandLandmarker;
  cuerpo: PoseLandmarker;
}

/** Resultado de analizar un cuadro: los datos para comparar y los crudos para dibujar. */
export interface Deteccion {
  cuadro: CuadroCrudo;
  manos: HandLandmarkerResult;
  cuerpo: PoseLandmarkerResult;
}

/**
 * Hay dos juegos de detectores:
 *  · 'VIDEO'  → para la cámara en vivo: sigue la mano de un cuadro al siguiente (rápido).
 *  · 'IMAGE'  → para fotos y videos guardados: analiza cada imagen por separado,
 *               sin mezclar una foto con la anterior.
 */
type Modo = 'VIDEO' | 'IMAGE';
const cargando: Partial<Record<Modo, Promise<Detectores>>> = {};

async function crear(modo: Modo, delegado: 'GPU' | 'CPU'): Promise<Detectores> {
  const archivos = await FilesetResolver.forVisionTasks(RUTA_WASM);
  const [manos, cuerpo] = await Promise.all([
    HandLandmarker.createFromOptions(archivos, {
      baseOptions: { modelAssetPath: MODELO_MANOS, delegate: delegado },
      runningMode: modo,
      numHands: 2,
    }),
    PoseLandmarker.createFromOptions(archivos, {
      baseOptions: { modelAssetPath: MODELO_CUERPO, delegate: delegado },
      runningMode: modo,
      numPoses: 1,
    }),
  ]);
  return { manos, cuerpo };
}

function cargar(modo: Modo): Promise<Detectores> {
  cargando[modo] ??= crear(modo, 'GPU').catch((error) => {
    // Algunos computadores no permiten usar la tarjeta gráfica: probamos con el procesador.
    console.warn('MediaPipe en GPU falló, se usará CPU:', error);
    return crear(modo, 'CPU');
  });
  return cargando[modo];
}

/** Detectores para la cámara en vivo (se cargan una sola vez). */
export const cargarDetectores = () => cargar('VIDEO');

/** Detectores para fotos y videos guardados (se cargan una sola vez). */
export const cargarDetectoresImagen = () => cargar('IMAGE');

const redondear = (n: number) => Math.round(n * 1000) / 1000;
const aPunto = (p: NormalizedLandmark): Punto => [redondear(p.x), redondear(p.y)];

let ultimoTiempo = 0;

/** Analiza el cuadro actual de la cámara (detectores en modo 'VIDEO'). */
export function detectar(detectores: Detectores, video: HTMLVideoElement): Deteccion {
  // MediaPipe exige tiempos siempre crecientes.
  const tiempo = Math.max(performance.now(), ultimoTiempo + 1);
  ultimoTiempo = tiempo;

  const manos = detectores.manos.detectForVideo(video, tiempo);
  const cuerpo = detectores.cuerpo.detectForVideo(video, tiempo);
  return { cuadro: aCuadro(manos, cuerpo), manos, cuerpo };
}

/** Analiza una foto o un cuadro de un video guardado (detectores en modo 'IMAGE'). */
export function detectarImagen(
  detectores: Detectores,
  imagen: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
): Deteccion {
  const manos = detectores.manos.detect(imagen);
  const cuerpo = detectores.cuerpo.detect(imagen);
  return { cuadro: aCuadro(manos, cuerpo), manos, cuerpo };
}

/** Convierte los resultados de MediaPipe en un CuadroCrudo (solo manos, nariz y hombros). */
function aCuadro(manos: HandLandmarkerResult, cuerpo: PoseLandmarkerResult): CuadroCrudo {
  const cuadro: CuadroCrudo = { derecha: null, izquierda: null, nariz: null, hombroDerecho: null, hombroIzquierdo: null };

  manos.landmarks.forEach((puntos, i) => {
    // "Right"/"Left" = mano de la persona (el video NO va en espejo para MediaPipe).
    const lado = manos.handedness[i]?.[0]?.categoryName === 'Left' ? 'izquierda' : 'derecha';
    // Si las dos manos salen del mismo lado, la segunda va al lado libre.
    if (cuadro[lado] === null) cuadro[lado] = puntos.map(aPunto);
    else cuadro[lado === 'derecha' ? 'izquierda' : 'derecha'] = puntos.map(aPunto);
  });

  const persona = cuerpo.landmarks[0];
  if (persona) {
    const visible = (p: NormalizedLandmark | undefined) => (p && (p.visibility ?? 1) > 0.5 ? aPunto(p) : null);
    cuadro.nariz = visible(persona[NARIZ]);
    cuadro.hombroDerecho = visible(persona[HOMBRO_DERECHO]);
    cuadro.hombroIzquierdo = visible(persona[HOMBRO_IZQUIERDO]);
  }

  return cuadro;
}
