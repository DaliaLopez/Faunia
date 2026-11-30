// ─────────────────────────────────────────────────────────────
// preparar-mediapipe.ts
// Copia los archivos de MediaPipe al proyecto para que el juego funcione
// SIN internet (por ejemplo en una feria o un salón sin wifi):
//   · public/mediapipe/wasm/    ← motor de MediaPipe (viene en node_modules)
//   · public/mediapipe/modelos/ ← modelos de manos y de cuerpo (se descargan)
//
// Uso:  npm run mediapipe   (solo una vez, o al actualizar @mediapipe/tasks-vision)
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const carpetaWasm = path.join(raiz, 'public', 'mediapipe', 'wasm');
const carpetaModelos = path.join(raiz, 'public', 'mediapipe', 'modelos');

const MODELOS: Record<string, string> = {
  'hand_landmarker.task':
    'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task',
  'pose_landmarker_lite.task':
    'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
};

// 1) Motor (wasm)
fs.mkdirSync(carpetaWasm, { recursive: true });
const origenWasm = path.join(raiz, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
for (const archivo of fs.readdirSync(origenWasm)) {
  fs.copyFileSync(path.join(origenWasm, archivo), path.join(carpetaWasm, archivo));
  console.log(`✓ wasm/${archivo}`);
}

// 2) Modelos
fs.mkdirSync(carpetaModelos, { recursive: true });
for (const [nombre, url] of Object.entries(MODELOS)) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo descargar ${nombre}: ${respuesta.status}`);
  fs.writeFileSync(path.join(carpetaModelos, nombre), Buffer.from(await respuesta.arrayBuffer()));
  console.log(`✓ modelos/${nombre}`);
}
