// ─────────────────────────────────────────────────────────────
// plugin-dataset.ts — Complemento de Vite (solo con `npm run dev`) que
// sirve la carpeta "Abecedario Faunia/.procesado/" en /__faunia/dataset/
// para que grabar.html la analice con MediaPipe.
// La carpeta la arma `npm run dataset` (scripts/preparar-dataset.ts).
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

export const RUTA_DATASET = '/__faunia/dataset/';

const TIPOS: Record<string, string> = { '.json': 'application/json', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };

export function servirDataset(): Plugin {
  return {
    name: 'faunia-dataset',
    apply: 'serve',
    configureServer(servidor) {
      const carpeta = path.join(servidor.config.root, 'Abecedario Faunia', '.procesado');
      servidor.middlewares.use(RUTA_DATASET, (peticion, respuesta) => {
        const relativa = decodeURIComponent((peticion.url ?? '').split('?')[0]).replace(/^\/+/, '');
        const archivo = path.resolve(carpeta, relativa);
        // Nunca servir nada fuera de la carpeta del dataset
        if (!archivo.startsWith(carpeta + path.sep) || !fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) {
          respuesta.statusCode = 404;
          return respuesta.end('No existe (¿corriste npm run dataset?)');
        }
        respuesta.setHeader('Content-Type', TIPOS[path.extname(archivo).toLowerCase()] ?? 'application/octet-stream');

        // Enviar solo el pedazo que pide el navegador (Range). Sin esto Chrome no puede
        // adelantar los videos y todos los cuadros analizados serían el primero, repetido.
        const total = fs.statSync(archivo).size;
        respuesta.setHeader('Accept-Ranges', 'bytes');
        const rango = /^bytes=([0-9]*)-([0-9]*)$/.exec(peticion.headers.range ?? '');
        if (!rango || (!rango[1] && !rango[2])) {
          respuesta.setHeader('Content-Length', total);
          return fs.createReadStream(archivo).pipe(respuesta);
        }
        const inicio = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2])); // "-500" = los últimos 500
        const fin = rango[1] && rango[2] ? Math.min(Number(rango[2]), total - 1) : total - 1;
        if (inicio > fin) {
          respuesta.statusCode = 416;
          respuesta.setHeader('Content-Range', `bytes */${total}`);
          return respuesta.end();
        }
        respuesta.statusCode = 206;
        respuesta.setHeader('Content-Range', `bytes ${inicio}-${fin}/${total}`);
        respuesta.setHeader('Content-Length', fin - inicio + 1);
        fs.createReadStream(archivo, { start: inicio, end: fin }).pipe(respuesta);
      });
    },
  };
}
