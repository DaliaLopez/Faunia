// ─────────────────────────────────────────────────────────────
// preparar-dataset.ts — Deja la carpeta "Abecedario Faunia" lista para que
// grabar.html la procese con MediaPipe («📦 Procesar Abecedario Faunia»).
//
//   npm run dataset
//
// Escribe todo en "Abecedario Faunia/.procesado/" (no se sube a git):
//   · letras quietas: cada foto (jpeg o HEIC del iPhone) → jpg de 1280 px,
//     ya girada según la orientación de la cámara.
//   · videos que Chrome sí puede abrir (mp4 H.264, p. ej. los de la profe)
//     se copian tal cual.
//   · las fotos HEIC del iPhone se abren con heic-decode (sharp no puede).
//   · videos del iPhone en HEVC (.MOV): Chrome NO los puede leer. Se
//     convierten con ffmpeg-static a mp4 H.264 de 720 px.
//   · las dos librerías se instalan solas con `npm install`. Si falta alguna
//     o un archivo está dañado, queda en la lista de pendientes.
//   · manifiesto.json: la lista de todo lo que hay que procesar.
//
// Qué es cada cosa:
//   Abecedario Faunia/<LETRA>/            fotos (letras quietas) o videos (G J Ñ S X Z)
//   Abecedario Faunia/GRANJA|SELVA/<ANIMAL>/   videos de la seña del animal
//   Abecedario Faunia/DIÁLOGOS 1/GRANJA PROFE|SELVA PROFE/   seña del animal (profe)
// ─────────────────────────────────────────────────────────────
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';
import { LETRAS_CON_MOVIMIENTO } from '../src/config.ts';

const RAIZ = path.resolve(import.meta.dirname, '..');
const ORIGEN = path.join(RAIZ, 'Abecedario Faunia');
const DESTINO = path.join(ORIGEN, '.procesado');
const LADO_FOTO = 1280;

sharp.cache(false);

/** ffmpeg-static, solo si está instalado (es opcional). */
function buscarFfmpeg(): string | null {
  try {
    const ruta = createRequire(import.meta.url)('ffmpeg-static') as string;
    // npm puede instalar la librería sin descargar el programa (pide permiso para su script)
    return fs.existsSync(ruta) ? ruta : null;
  } catch {
    return null;
  }
}
const FFMPEG = buscarFfmpeg();

/** Una imagen ya decodificada: 4 bytes (RGBA) por píxel. */
interface ImagenCruda {
  width: number;
  height: number;
  data: ArrayBuffer | Uint8ClampedArray;
}

/** heic-decode, que abre las fotos HEIC del iPhone (la ffmpeg de ffmpeg-static no puede). */
function buscarHeic(): ((opciones: { buffer: Uint8Array }) => Promise<ImagenCruda>) | null {
  try {
    return createRequire(import.meta.url)('heic-decode');
  } catch {
    return null;
  }
}
const DECODIFICAR_HEIC = buscarHeic();

const esHeic = (archivo: string) => /\.hei[cf]$/i.test(archivo);

/** Abre una foto y la deja derecha (según la orientación de la cámara). */
async function abrirFoto(origen: string) {
  if (!esHeic(origen)) return sharp(origen).rotate();
  if (!DECODIFICAR_HEIC) throw new Error('foto HEIC del iPhone: falta la librería heic-decode (correr npm install)');
  // heic-decode ya entrega la foto girada: aquí no hay que girarla otra vez
  const { width, height, data } = await DECODIFICAR_HEIC({ buffer: fs.readFileSync(origen) });
  return sharp(new Uint8Array(data), { raw: { width, height, channels: 4 } });
}

/**
 * Escribe un archivo primero con otro nombre y lo renombra al terminar. Así, si
 * el proceso se corta a la mitad, no queda un archivo incompleto que la próxima
 * vez parezca listo.
 */
function escribirCompleto(salida: string, escribir: (temporal: string) => void) {
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  const temporal = `${salida}.parcial`;
  try {
    escribir(temporal);
    fs.renameSync(temporal, salida);
  } finally {
    fs.rmSync(temporal, { force: true });
  }
}

/** "TUCÁN" → "TUCAN" (la Ñ se respeta) */
const sinTildes = (t: string) => t.normalize('NFC').replace(/Ñ/g, '\u0000').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0000/g, 'Ñ').normalize('NFC');
const nombreBase = (archivo: string) => path.basename(archivo, path.extname(archivo));
const esFoto = (a: string) => /\.(jpe?g|png|heic|heif)$/i.test(a);
const esVideo = (a: string) => /\.(mp4|mov|m4v|webm)$/i.test(a);

/** ¿El video es HEVC (Chrome no lo abre)? Se mira la etiqueta del códec dentro del archivo. */
function esHevc(ruta: string) {
  // La información del códec puede estar al principio o al final del archivo: se revisa todo
  const contenido = fs.readFileSync(ruta).toString('latin1');
  return /hvc1|hev1/.test(contenido) && !/avc1/.test(contenido);
}

interface Entrada {
  tipo: 'letra' | 'palabra';
  etiqueta: string;
  ruta: string; // relativa a .procesado (se sirve en /__faunia/dataset/)
  original: string;
}
const fotos: Entrada[] = [];
const videos: Entrada[] = [];
const pendientes: { original: string; motivo: string }[] = [];

const relativa = (p: string) => path.relative(ORIGEN, p).split(path.sep).join('/');

async function prepararFoto(origen: string, etiqueta: string) {
  const salida = path.join(DESTINO, 'letras', etiqueta, `${nombreBase(origen)}.jpg`);
  if (!fs.existsSync(salida)) {
    try {
      const foto = await abrirFoto(origen);
      const datos = await foto.resize(LADO_FOTO, LADO_FOTO, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer();
      escribirCompleto(salida, (temporal) => fs.writeFileSync(temporal, datos));
      if (esHeic(origen)) console.log(`  ✓ ${relativa(origen)}`);
    } catch (e) {
      pendientes.push({ original: relativa(origen), motivo: `no se pudo abrir la foto (${(e as Error).message})` });
      return;
    }
  }
  fotos.push({ tipo: 'letra', etiqueta, ruta: relativaDestino(salida), original: relativa(origen) });
}

function prepararVideo(origen: string, tipo: 'letra' | 'palabra', etiqueta: string, grupo: string) {
  const salida = path.join(DESTINO, 'videos', grupo, etiqueta, `${nombreBase(origen)}.mp4`);
  if (!fs.existsSync(salida)) {
    if (esHevc(origen)) {
      if (!FFMPEG) {
        pendientes.push({ original: relativa(origen), motivo: 'video HEVC del iPhone: hay que convertirlo a mp4 H.264 (falta ffmpeg: correr «node node_modules/ffmpeg-static/install.js»)' });
        return;
      }
      try {
        // yuv420p: el único formato de color que Chrome siempre abre · faststart: empieza a verse enseguida
        const opciones = ['-vf', 'scale=-2:720', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', '-f', 'mp4'];
        escribirCompleto(salida, (temporal) => execFileSync(FFMPEG, ['-y', '-nostdin', '-loglevel', 'error', '-i', origen, ...opciones, temporal]));
        console.log(`  ✓ ${relativa(origen)}`);
      } catch (e) {
        pendientes.push({ original: relativa(origen), motivo: `no se pudo convertir el video (${(e as Error).message.split('\n')[0]})` });
        return;
      }
    } else {
      escribirCompleto(salida, (temporal) => fs.copyFileSync(origen, temporal));
    }
  }
  videos.push({ tipo, etiqueta, ruta: relativaDestino(salida), original: relativa(origen) });

  // Letras con movimiento: el primer video de cada una también sirve para las
  // tarjetas del juego y el panel "¿Está bien?" (public/videos/letras/g.mp4…)
  if (tipo === 'letra') {
    const paraJuego = path.join(RAIZ, 'public', 'videos', 'letras', `${etiqueta.toLowerCase()}.mp4`);
    if (!fs.existsSync(paraJuego)) {
      fs.mkdirSync(path.dirname(paraJuego), { recursive: true });
      fs.copyFileSync(salida, paraJuego);
    }
  }
}

const relativaDestino = (p: string) => path.relative(DESTINO, p).split(path.sep).join('/');

const carpetas = (p: string) => (fs.existsSync(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => d.name) : []);
const archivos = (p: string) => fs.readdirSync(p).filter((n) => !n.startsWith('.')).sort();

// ── Letras ──
for (const carpeta of carpetas(ORIGEN)) {
  const letra = carpeta.normalize('NFC').toUpperCase();
  if (!/^[A-ZÑ]$/.test(letra)) continue;
  const dir = path.join(ORIGEN, carpeta);
  const conMovimiento = LETRAS_CON_MOVIMIENTO.includes(letra);
  for (const archivo of archivos(dir)) {
    const ruta = path.join(dir, archivo);
    if (conMovimiento && esVideo(archivo)) prepararVideo(ruta, 'letra', letra, 'letras');
    else if (!conMovimiento && esFoto(archivo)) await prepararFoto(ruta, letra);
    else pendientes.push({ original: relativa(ruta), motivo: conMovimiento ? 'la letra tiene movimiento: solo se usan videos' : 'formato no usado' });
  }
}

// ── Animales (videos de varias personas) ──
for (const mundo of ['GRANJA', 'SELVA']) {
  for (const carpeta of carpetas(path.join(ORIGEN, mundo))) {
    const animal = sinTildes(carpeta.toUpperCase());
    for (const archivo of archivos(path.join(ORIGEN, mundo, carpeta))) {
      if (esVideo(archivo)) prepararVideo(path.join(ORIGEN, mundo, carpeta, archivo), 'palabra', animal, 'animales');
    }
  }
}

// ── Animales (videos de la profe) ──
const DIALOGOS_1 = carpetas(ORIGEN).find((c) => /DI[AÁ]LOGOS 1/i.test(c.normalize('NFC')));
if (DIALOGOS_1) {
  for (const sub of carpetas(path.join(ORIGEN, DIALOGOS_1)).filter((c) => /PROFE/i.test(c))) {
    for (const archivo of archivos(path.join(ORIGEN, DIALOGOS_1, sub)).filter(esVideo)) {
      // "PUMA-1_1x1_fondo_azul.mp4" → PUMA
      const animal = sinTildes(archivo.split(/[-_]/)[0].toUpperCase());
      prepararVideo(path.join(ORIGEN, DIALOGOS_1, sub, archivo), 'palabra', animal, 'animales');
    }
  }
}

fs.mkdirSync(DESTINO, { recursive: true });
fs.writeFileSync(path.join(DESTINO, 'manifiesto.json'), JSON.stringify({ version: 1, creado: new Date().toISOString(), fotos, videos, pendientes }, null, 1));

const porEtiqueta = (lista: Entrada[]) => Object.entries(lista.reduce<Record<string, number>>((a, e) => ((a[e.etiqueta] = (a[e.etiqueta] ?? 0) + 1), a), {})).map(([k, v]) => `${k}×${v}`).join(' ');
console.log(`✓ Fotos de letras quietas: ${fotos.length}  (${porEtiqueta(fotos)})`);
console.log(`✓ Videos listos: ${videos.length}  (${porEtiqueta(videos)})`);
if (pendientes.length) {
  console.log(`⚠ Pendientes: ${pendientes.length}`);
  const motivos = Object.entries(pendientes.reduce<Record<string, number>>((a, p) => ((a[p.motivo] = (a[p.motivo] ?? 0) + 1), a), {}));
  for (const [motivo, n] of motivos) console.log(`   · ${n} — ${motivo}`);
}
console.log(`Manifiesto: ${path.relative(RAIZ, path.join(DESTINO, 'manifiesto.json'))}`);
