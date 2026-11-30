// ─────────────────────────────────────────────────────────────
// limpiar-svg.ts
// Algunos SVG exportados desde Figma traen pegado lo que hay detrás del
// componente (el fondo gris del tablero, marcos punteados…). Este script
// deja SOLO el grupo cuyo id empieza por el texto indicado.
//
// Uso:  node scripts/limpiar-svg.ts <archivo.svg> <inicio del id>
// Ej.:  node scripts/limpiar-svg.ts public/assets/animales/vaca-1.svg "Pose="
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';

const [archivo, prefijo] = process.argv.slice(2);
if (!archivo || !prefijo) {
  console.error('Uso: node scripts/limpiar-svg.ts <archivo.svg> <inicio del id>');
  process.exit(1);
}

const svg = fs.readFileSync(archivo, 'utf8');

// El elemento puede ser un grupo (<g id="…">…</g>) o una figura suelta
// (por ejemplo un <rect id="Objeto" …/> con una imagen de relleno).
const buscado = new RegExp(`<(g|rect|path|ellipse|circle|image|use)\\b[^>]*?\\bid="${prefijo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
const encontrado = buscado.exec(svg);
if (!encontrado) {
  console.log(`(sin cambios) ${archivo}: no tiene un elemento "${prefijo}…"`);
  process.exit(0);
}
const inicio = encontrado.index;
let fin = -1;

if (encontrado[1] === 'g') {
  // Buscar el </g> que cierra ese grupo, contando los <g> anidados.
  const etiquetas = /<g\b[^>]*?(\/?)>|<\/g>/g;
  etiquetas.lastIndex = inicio;
  let profundidad = 0;
  for (let m; (m = etiquetas.exec(svg)); ) {
    if (m[0] === '</g>') profundidad--;
    else if (!m[1]) profundidad++;
    if (profundidad === 0) {
      fin = m.index + m[0].length;
      break;
    }
  }
} else {
  // Figura suelta: termina en "/>" o en su etiqueta de cierre.
  const cierreCorto = svg.indexOf('/>', inicio);
  const apertura = svg.indexOf('>', inicio);
  fin = cierreCorto === apertura - 1 ? cierreCorto + 2 : svg.indexOf(`</${encontrado[1]}>`, inicio) + encontrado[1].length + 3;
}
if (fin < 0) throw new Error('No se encontró el cierre del elemento');

const cabecera = svg.slice(0, svg.indexOf('>', svg.indexOf('<svg')) + 1);
const defs = svg.match(/<defs>[\s\S]*<\/defs>/)?.[0] ?? '';
fs.writeFileSync(archivo, `${cabecera}\n${svg.slice(inicio, fin)}\n${defs}\n</svg>\n`);
console.log(`✓ ${archivo}`);
