// ─────────────────────────────────────────────────────────────
// figma-a-png.ts
// Las exportaciones PNG de Figma (por la herramienta MCP) traen pegado el
// fondo gris del tablero. Este script toma la exportación en SVG, deja solo
// el grupo del componente (ver limpiar-svg.ts) y la convierte en un PNG
// con fondo TRANSPARENTE.
//
// Uso:  node scripts/figma-a-png.ts <url-o-archivo.svg> "<inicio del id>" <salida.png> [escala]
// Ej.:  node scripts/figma-a-png.ts https://…/x.svg "Personaje=" public/assets/zorros/adulto-lupa.png 2
// ─────────────────────────────────────────────────────────────
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const [origen, prefijo, salida, escalaTexto = '2'] = process.argv.slice(2);
if (!origen || !prefijo || !salida) {
  console.error('Uso: node scripts/figma-a-png.ts <url-o-archivo.svg> "<inicio del id>" <salida.png> [escala]');
  process.exit(1);
}

const temporal = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'faunia-')), 'figura.svg');
if (/^https?:/.test(origen)) {
  const respuesta = await fetch(origen);
  if (!respuesta.ok) throw new Error(`No se pudo descargar: ${respuesta.status}`);
  fs.writeFileSync(temporal, Buffer.from(await respuesta.arrayBuffer()));
} else {
  fs.copyFileSync(origen, temporal);
}

// 1) Quitar el fondo del tablero
execFileSync(process.execPath, [path.join(import.meta.dirname, 'limpiar-svg.ts'), temporal, prefijo], { stdio: 'inherit' });

// 1b) Si la imagen se salía de la pantalla, Figma recorta la exportación. Cuando lo que
//     quedó es un rectángulo con imagen, se usa su tamaño completo para no perder partes.
{
  let svg = fs.readFileSync(temporal, 'utf8');
  const rect = svg.match(/<rect id="[^"]*"((?:\s+[a-z-]+="[^"]*")*)\s*fill="url\(#pattern/);
  if (rect) {
    const atributo = (nombre: string) => Number(rect[1].match(new RegExp(`\\s${nombre}="([^"]*)"`))?.[1] ?? 0);
    const [x, y, ancho, alto] = [atributo('x'), atributo('y'), atributo('width'), atributo('height')];
    if (ancho > 0 && alto > 0 && !/transform=/.test(rect[1])) {
      svg = svg.replace(/<svg[^>]*?width="[^"]*" height="[^"]*" viewBox="[^"]*"/, (cabecera) =>
        cabecera
          .replace(/width="[^"]*"/, `width="${ancho}"`)
          .replace(/height="[^"]*"/, `height="${alto}"`)
          .replace(/viewBox="[^"]*"/, `viewBox="${x} ${y} ${ancho} ${alto}"`),
      );
      fs.writeFileSync(temporal, svg);
    }
  }
}

// 2) Convertir a PNG transparente (densidad 72 = tamaño de Figma; ×escala para pantallas nítidas)
fs.mkdirSync(path.dirname(salida), { recursive: true });
const info = await sharp(temporal, { density: 72 * Number(escalaTexto), limitInputPixels: false })
  .png({ compressionLevel: 9 })
  .toFile(salida);
console.log(`✓ ${salida} (${info.width}×${info.height})`);
