// ─────────────────────────────────────────────────────────────
// importar.ts — Crea plantillas (ejemplos) a partir de archivos que ya tenemos,
// sin tener que grabarlas con la cámara:
//   · fotos del abecedario (ABC Mónica Carmona) → una plantilla por foto (letras)
//   · videos de la intérprete haciendo la seña  → una plantilla por video (palabras)
//   · la carpeta «Abecedario Faunia» completa (ver scripts/preparar-dataset.ts):
//     fotos de letras quietas, videos de letras con movimiento y de animales
// Se analizan con MediaPipe igual que la cámara.
// ─────────────────────────────────────────────────────────────
import { FOTOS_LETRAS } from '../data/letras';
import { cargarDetectoresImagen, detectarImagen } from './detector';
import { tieneManos } from './normalizar';
import type { CuadroCrudo, Ejemplo, TipoSena } from './tipos';

const CUADROS_POR_SEGUNDO_VIDEO = 15; // igual que las grabaciones con cámara
const DURACION_MAXIMA_VIDEO = 10; // segundos; de un video más largo solo se usa el inicio

/** Deja que la pantalla se actualice entre un análisis y otro. */
const respirar = () => new Promise((listo) => setTimeout(listo, 0));

const nombreArchivo = (ruta: string) => decodeURIComponent(ruta.split('/').pop() ?? ruta);

function cargarImagen(ruta: string): Promise<HTMLImageElement> {
  return new Promise((listo, fallo) => {
    const imagen = new Image();
    imagen.onload = () => listo(imagen);
    imagen.onerror = () => fallo(new Error(`No se pudo abrir ${ruta}`));
    imagen.src = ruta;
  });
}

export interface ResultadoFotos {
  ejemplos: Ejemplo[];
  sinMano: string[]; // fotos en las que MediaPipe no encontró la mano
}

/** Analiza todas las fotos del abecedario y devuelve un ejemplo por foto. */
export async function plantillasDesdeFotos(alAvanzar?: (texto: string) => void): Promise<ResultadoFotos> {
  const detectores = await cargarDetectoresImagen();
  const fotos = Object.entries(FOTOS_LETRAS).flatMap(([letra, rutas]) => rutas.map((ruta) => ({ letra, ruta })));
  const resultado: ResultadoFotos = { ejemplos: [], sinMano: [] };

  for (const [i, { letra, ruta }] of fotos.entries()) {
    alAvanzar?.(`Analizando foto ${nombreArchivo(ruta)} (${i + 1} de ${fotos.length})…`);
    await respirar();
    try {
      const imagen = await cargarImagen(ruta);
      const { cuadro } = detectarImagen(detectores, imagen);
      if (!tieneManos(cuadro)) {
        resultado.sinMano.push(nombreArchivo(ruta));
        continue;
      }
      resultado.ejemplos.push({
        id: crypto.randomUUID(),
        tipo: 'letra',
        etiqueta: letra,
        origen: 'foto',
        archivo: nombreArchivo(ruta),
        fecha: new Date().toISOString(),
        ancho: imagen.naturalWidth,
        alto: imagen.naturalHeight,
        cuadros: [cuadro],
      });
    } catch {
      resultado.sinMano.push(nombreArchivo(ruta));
    }
  }
  return resultado;
}

/** Abre un video y espera a que se pueda leer. Falla si el archivo no existe. */
function abrirVideo(ruta: string): Promise<HTMLVideoElement> {
  return new Promise((listo, fallo) => {
    const video = document.createElement('video');
    video.muted = true;
    video.preload = 'auto';
    video.playsInline = true;
    const temporizador = setTimeout(() => fallo(new Error('el video tardó demasiado en abrir')), 15000);
    video.onloadeddata = () => {
      clearTimeout(temporizador);
      listo(video);
    };
    video.onerror = () => {
      clearTimeout(temporizador);
      fallo(new Error('no existe o no se puede abrir'));
    };
    video.src = ruta;
  });
}

/** Mueve el video al segundo `tiempo` y espera a que muestre ese cuadro. */
function irA(video: HTMLVideoElement, tiempo: number): Promise<void> {
  return new Promise((listo) => {
    if (Math.abs(video.currentTime - tiempo) < 0.001) return listo();
    video.onseeked = () => listo();
    video.currentTime = tiempo;
  });
}

/**
 * Analiza un video de una seña completa y devuelve un ejemplo de palabra.
 * `ruta` puede ser una dirección (/videos/senas/vaca.mp4) o un archivo elegido (URL.createObjectURL).
 */
export async function plantillaDesdeVideo(
  ruta: string,
  etiqueta: string,
  nombre = nombreArchivo(ruta),
  alAvanzar?: (texto: string) => void,
  tipo: TipoSena = 'palabra', // 'letra' para las letras con movimiento (G, J, Ñ, S, X, Z)
): Promise<Ejemplo> {
  const [detectores, video] = await Promise.all([cargarDetectoresImagen(), abrirVideo(ruta)]);
  const duracion = Math.min(video.duration || 0, DURACION_MAXIMA_VIDEO);
  const total = Math.max(1, Math.floor(duracion * CUADROS_POR_SEGUNDO_VIDEO));
  const cuadros: CuadroCrudo[] = [];

  for (let i = 0; i < total; i++) {
    alAvanzar?.(`Analizando ${nombre}: cuadro ${i + 1} de ${total}…`);
    const tiempo = i / CUADROS_POR_SEGUNDO_VIDEO;
    await irA(video, tiempo);
    // Si el servidor no deja adelantar el video, Chrome se queda en el primer cuadro
    // sin avisar y la plantilla saldría quieta: mejor fallar con un mensaje claro.
    if (Math.abs(video.currentTime - tiempo) > 0.2) throw new Error('el navegador no pudo adelantar el video');
    cuadros.push(detectarImagen(detectores, video).cuadro);
    if (i % 5 === 0) await respirar();
  }
  video.removeAttribute('src');

  const conManos = cuadros.filter(tieneManos).length;
  if (conManos < 3) throw new Error('casi no se vieron las manos en el video');

  return {
    id: crypto.randomUUID(),
    tipo,
    etiqueta,
    origen: 'video',
    archivo: nombre,
    fecha: new Date().toISOString(),
    ancho: video.videoWidth,
    alto: video.videoHeight,
    cuadros,
  };
}

// ───────────── Carpeta «Abecedario Faunia» ─────────────

const RUTA_DATASET = '/__faunia/dataset/';

interface EntradaDataset {
  tipo: TipoSena;
  etiqueta: string;
  ruta: string;
  original: string;
}

interface Manifiesto {
  fotos: EntradaDataset[];
  videos: EntradaDataset[];
  pendientes: { original: string; motivo: string }[];
}

export interface ResultadoDataset {
  ejemplos: Ejemplo[];
  sinMano: string[];
  errores: string[];
  pendientes: number;
}

/**
 * Analiza la carpeta «Abecedario Faunia» ya preparada con `npm run dataset`.
 * Cada ejemplo guarda en `archivo` "dataset/<ruta original>", así se puede
 * volver a procesar sin duplicar.
 */
export async function plantillasDesdeDataset(alAvanzar?: (texto: string) => void): Promise<ResultadoDataset> {
  const respuesta = await fetch(`${RUTA_DATASET}manifiesto.json`, { cache: 'no-store' });
  if (!respuesta.ok) throw new Error('No está preparado: corre «npm run dataset» y vuelve a intentar');
  const manifiesto = (await respuesta.json()) as Manifiesto;
  const detectores = await cargarDetectoresImagen();
  const resultado: ResultadoDataset = { ejemplos: [], sinMano: [], errores: [], pendientes: manifiesto.pendientes.length };
  const total = manifiesto.fotos.length + manifiesto.videos.length;
  let hechos = 0;

  for (const foto of manifiesto.fotos) {
    alAvanzar?.(`(${++hechos}/${total}) Foto ${foto.original}…`);
    await respirar();
    try {
      const imagen = await cargarImagen(RUTA_DATASET + foto.ruta);
      const { cuadro } = detectarImagen(detectores, imagen);
      if (!tieneManos(cuadro)) {
        resultado.sinMano.push(foto.original);
        continue;
      }
      resultado.ejemplos.push({
        id: crypto.randomUUID(),
        tipo: 'letra',
        etiqueta: foto.etiqueta,
        origen: 'foto',
        archivo: `dataset/${foto.original}`,
        fecha: new Date().toISOString(),
        ancho: imagen.naturalWidth,
        alto: imagen.naturalHeight,
        cuadros: [cuadro],
      });
    } catch (e) {
      resultado.errores.push(`${foto.original}: ${(e as Error).message}`);
    }
  }

  for (const video of manifiesto.videos) {
    const prefijo = `(${++hechos}/${total}) `;
    try {
      const ejemplo = await plantillaDesdeVideo(RUTA_DATASET + video.ruta, video.etiqueta, `dataset/${video.original}`, (t) => alAvanzar?.(prefijo + t), video.tipo);
      resultado.ejemplos.push(ejemplo);
    } catch (e) {
      resultado.errores.push(`${video.original}: ${(e as Error).message}`);
    }
  }
  return resultado;
}
