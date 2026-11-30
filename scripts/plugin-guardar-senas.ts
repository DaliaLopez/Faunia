// ─────────────────────────────────────────────────────────────
// plugin-guardar-senas.ts — Complemento de Vite para el botón
// «Guardar en el proyecto» de grabar.html.
//
// SOLO funciona con `npm run dev` (en la versión final no existe):
// recibe el contenido de senas.json y lo escribe en public/senas.json.
// Antes de reemplazarlo guarda una copia del anterior en respaldos/
// (se conservan las últimas 10).
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { RUTA_GUARDAR_SENAS } from '../src/config';

const LIMITE_BYTES = 30 * 1024 * 1024; // 30 MB, de sobra para muchos ejemplos
const RESPALDOS_A_CONSERVAR = 10;

export function guardarSenas(): Plugin {
  return {
    name: 'faunia-guardar-senas',
    apply: 'serve', // solo en desarrollo
    configureServer(servidor) {
      const raiz = servidor.config.root;
      const destino = path.join(servidor.config.publicDir, 'senas.json');
      const carpetaRespaldos = path.join(raiz, 'respaldos');

      servidor.middlewares.use(RUTA_GUARDAR_SENAS, (peticion, respuesta) => {
        const responder = (estado: number, datos: object) => {
          respuesta.statusCode = estado;
          respuesta.setHeader('Content-Type', 'application/json');
          respuesta.end(JSON.stringify(datos));
        };

        // Solo aceptamos peticiones de grabar.html (llevan esta cabecera especial;
        // otras páginas de internet no pueden enviarla sin permiso del navegador).
        if (peticion.method !== 'POST' || peticion.headers['x-faunia'] !== 'grabar') {
          return responder(403, { error: 'No permitido' });
        }

        let cuerpo = '';
        let demasiadoGrande = false;
        peticion.setEncoding('utf8');
        peticion.on('data', (parte: string) => {
          if (demasiadoGrande) return;
          cuerpo += parte;
          if (cuerpo.length > LIMITE_BYTES) demasiadoGrande = true;
        });
        peticion.on('end', () => {
          if (demasiadoGrande) return responder(413, { error: 'El archivo es demasiado grande' });
          try {
            const datos = JSON.parse(cuerpo);
            if (datos?.version !== 1 || !Array.isArray(datos.ejemplos)) {
              return responder(400, { error: 'No tiene la forma de senas.json' });
            }

            // Copia del archivo anterior
            if (fs.existsSync(destino)) {
              fs.mkdirSync(carpetaRespaldos, { recursive: true });
              const fecha = new Date().toISOString().replace(/[:.]/g, '-');
              fs.copyFileSync(destino, path.join(carpetaRespaldos, `senas-${fecha}.json`));
              const respaldos = fs.readdirSync(carpetaRespaldos).filter((n) => n.startsWith('senas-')).sort();
              for (const viejo of respaldos.slice(0, -RESPALDOS_A_CONSERVAR)) {
                fs.unlinkSync(path.join(carpetaRespaldos, viejo));
              }
            }

            fs.writeFileSync(destino, JSON.stringify(datos));
            servidor.config.logger.info(`✓ public/senas.json guardado (${datos.ejemplos.length} ejemplos)`);
            responder(200, { ok: true, ejemplos: datos.ejemplos.length });
          } catch (e) {
            responder(400, { error: `No se pudo guardar: ${(e as Error).message}` });
          }
        });
      });
    },
  };
}
