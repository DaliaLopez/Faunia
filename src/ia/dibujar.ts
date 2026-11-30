// ─────────────────────────────────────────────────────────────
// dibujar.ts — Dibuja sobre un <canvas> los puntos que ve MediaPipe:
// las manos (con sus líneas) y la nariz + hombros.
// ─────────────────────────────────────────────────────────────
import { DrawingUtils, HandLandmarker } from '@mediapipe/tasks-vision';
import type { Deteccion } from './detector';

const NARIZ_Y_HOMBROS = [0, 11, 12];

export function dibujarDeteccion(canvas: HTMLCanvasElement, video: HTMLVideoElement, deteccion: Deteccion | null) {
  // El canvas toma el tamaño real del video para que los puntos coincidan.
  if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
  if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;

  const lapiz = canvas.getContext('2d');
  if (!lapiz) return;
  lapiz.clearRect(0, 0, canvas.width, canvas.height);
  if (!deteccion) return;

  const utilidades = new DrawingUtils(lapiz);
  const grosor = Math.max(2, canvas.width / 320);

  deteccion.manos.landmarks.forEach((puntos, i) => {
    const izquierda = deteccion.manos.handedness[i]?.[0]?.categoryName === 'Left';
    const color = izquierda ? '#ffc21a' : '#1e8fff';
    utilidades.drawConnectors(puntos, HandLandmarker.HAND_CONNECTIONS, { color: '#ffffff', lineWidth: grosor * 2 });
    utilidades.drawConnectors(puntos, HandLandmarker.HAND_CONNECTIONS, { color, lineWidth: grosor });
    utilidades.drawLandmarks(puntos, { color: '#ffffff', fillColor: color, radius: grosor * 1.4, lineWidth: 1 });
  });

  const persona = deteccion.cuerpo.landmarks[0];
  if (persona) {
    const puntos = NARIZ_Y_HOMBROS.map((i) => persona[i]).filter(Boolean);
    utilidades.drawLandmarks(puntos, { color: '#ffffff', fillColor: '#ff3b30', radius: grosor * 2.5, lineWidth: 2 });
  }
}
