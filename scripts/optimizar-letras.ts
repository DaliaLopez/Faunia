// ─────────────────────────────────────────────────────────────
// optimizar-letras.ts
// Toma las fotos originales del abecedario LSC (carpeta "ABC Mónica Carmona",
// fotos de 4608 px y ~1.7 MB cada una) y crea versiones livianas para la web
// en public/assets/letras/ (A.jpg, B.jpg, …).
//
// Uso:  npm run letras
// Solo hace falta correrlo de nuevo si cambian las fotos originales.
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const raiz = path.resolve(import.meta.dirname, '..');
const carpetaPadre = path.resolve(raiz, '..');

// La carpeta tiene tilde ("Mónica") y en Windows a veces viene en otra
// codificación, así que la buscamos por el inicio del nombre.
const carpetaOriginal = fs
  .readdirSync(carpetaPadre)
  .find((nombre) => nombre.startsWith('ABC'));

if (!carpetaOriginal) {
  console.error('No encontré la carpeta "ABC Mónica Carmona" junto a faunia-web.');
  process.exit(1);
}

const origen = path.join(carpetaPadre, carpetaOriginal);
const destino = path.join(raiz, 'public', 'assets', 'letras');
fs.mkdirSync(destino, { recursive: true });

const ANCHO = 900; // px: suficiente para la tarjeta ampliada en 1920×1080

for (const archivo of fs.readdirSync(origen)) {
  if (!/\.jpe?g$/i.test(archivo)) continue;

  // Nombre limpio: "Ñ" siempre en la misma codificación y en mayúscula.
  // "P-1.jpg" es una segunda foto de la P → se guarda como "P-2.jpg".
  let nombre = path.parse(archivo).name.normalize('NFC').toUpperCase();
  if (nombre === 'P-1') nombre = 'P-2';

  await sharp(path.join(origen, archivo))
    .rotate() // respeta la orientación de la cámara
    .resize({ width: ANCHO })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(destino, `${nombre}.jpg`));

  console.log(`✓ ${archivo} → letras/${nombre}.jpg`);
}
