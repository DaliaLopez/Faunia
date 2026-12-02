// ─────────────────────────────────────────────────────────────
// animales.ts — Datos de los mundos y de cada animal.
//
// Agregar un animal nuevo = agregar sus datos aquí (y sus archivos en
// public/), sin tocar las pantallas. PAVO y GATO usan exactamente las
// mismas plantillas que el PATO, con sus propios datos.
// Todas las cajas son [x, y, ancho, alto] en px de Figma (lienzo 1920×1080).
// ─────────────────────────────────────────────────────────────
import type { ImagenAnimal } from '../componentes';

export type IdMundo = 'granja' | 'selva';

export type Caja = [number, number, number, number];

/** Una imagen colocada en el mapa */
export interface EnMapa {
  imagen: ImagenAnimal;
  caja: Caja;
}

/** Pantalla "¡Encontremos al siguiente animal!" (G-007 / G-091) de cada animal */
export interface Busqueda {
  video: Caja;
  dialogo: Caja;
  texto: string;
  /** Mano guía (156×172); espejo = volteada */
  mano: { caja: Caja; espejo?: boolean };
  /** Zorros que buscan. El adulto de la vaca usa la pose "Preocupado". */
  adulto: { caja: Caja; espejo?: boolean; pose?: 'adulto-preocupado' };
  nino: { caja: Caja; espejo?: boolean };
}

/** Zorro que celebra en el mapa. detras = queda debajo de la casita. */
export interface Celebrante {
  decor: 'adultoB' | 'adultoCelebraMapa' | 'ninoD' | 'ninoCelebraMapa';
  caja: Caja;
  espejo?: boolean;
  detras?: boolean;
}

export interface Animal {
  id: string;
  palabra: string;
  mundo: IdMundo;
  /** Solo el primer animal del juego (la vaca) tiene tutorial del lector. */
  tutorial: boolean;
  /** La danta no tiene seña propia en LSC: solo se deletrea. */
  tieneSena: boolean;
  /** Imagen en los paneles de las actividades */
  imagen: ImagenAnimal;
  /** Imagen pequeña de la pestaña (carita) */
  icono: string;
  /** Video de la seña completa de la palabra */
  videoSena: string;
  /** Sello que ganan al terminar la seña del adulto (data/sellos.ts) */
  sello: string;
  /** Imagen dentro de la tarjeta de "conocer el animal" (relativa a la tarjeta 400×561) */
  cajaTarjeta: Caja;
  /** Celebración "¡Lo lograron!" (G-089 / G-173): animal saltando y X de los zorros */
  festejo: { imagen: string; caja: Caja; adultoX: number; ninoX: number };
  /** Tarjeta de los minirretos (380×280): imagen y su caja dentro de la tarjeta */
  mini: EnMapa;
  /** Minirreto "completa la palabra": posición de la letra que falta */
  faltante: number;
  mapa: {
    silueta: ImagenAnimal;
    caja: Caja;
    pregunta: [number, number];
    /** Recuperado en "mapa actualizado" (G-090 / G-205) */
    recuperado: EnMapa;
    /** Recuperado en las pantallas con fondo opaco (buscar, anuncio del reto) */
    recuperadoBuscar: EnMapa;
    /** Recuperado al final del nivel (G-206 / G-238) */
    recuperadoFinal: EnMapa;
    busqueda?: Busqueda;
    /** Zorros que celebran en "mapa actualizado" (claves de DECOR) */
    celebran: { adulto: Celebrante; nino: Celebrante };
  };
}

export interface Mundo {
  id: IdMundo;
  nombre: string;
  /** Cada cuántos animales hay un minirreto de repaso (acumulativo) */
  minirretoCada: number;
  animales: string[];
}

export const MUNDOS: Record<IdMundo, Mundo> = {
  granja: { id: 'granja', nombre: 'Granja', minirretoCada: 2, animales: ['vaca', 'pato', 'pavo', 'gato'] },
  // Nivel 2 (todavía no se construye; los datos quedan listos)
  selva: { id: 'selva', nombre: 'Selva', minirretoCada: 3, animales: ['mono', 'tucan', 'puma', 'tigre', 'sapo', 'danta'] },
};

export const ANIMALES: Record<string, Animal> = {
  vaca: {
    id: 'vaca',
    palabra: 'VACA',
    mundo: 'granja',
    tutorial: true,
    tieneSena: true,
    imagen: 'vaca-1',
    icono: '/assets/animales/vaca-icono.png',
    videoSena: '/videos/senas/vaca.mp4',
    sello: 'cooperacion',
    cajaTarjeta: [49, 102, 311, 317],
    festejo: { imagen: '/assets/animales/vaca-celebrando.png', caja: [718, 213, 498, 575], adultoX: 278, ninoX: 1248 },
    mini: { imagen: 'vaca-1', caja: [87, 35, 207, 210] },
    faltante: 2,
    mapa: {
      silueta: 'vaca-silueta',
      caja: [420, 319, 269, 274],
      pregunta: [547, 360],
      recuperado: { imagen: 'vaca-2', caja: [449, 327, 251, 255] },
      recuperadoBuscar: { imagen: 'vaca-2', caja: [443, 320, 268, 272] },
      recuperadoFinal: { imagen: 'vaca-1', caja: [420, 319, 269, 274] },
      celebran: { adulto: { decor: 'adultoB', caja: [229, 327, 216, 330], detras: true }, nino: { decor: 'ninoD', caja: [691, 377, 177, 277] } },
      busqueda: {
        video: [320, 630, 534, 338],
        dialogo: [926, 776, 585, 192],
        texto: '¿Cómo encontramos al primer animal?',
        mano: { caja: [598, 388, 156, 172] },
        adulto: { caja: [1021, 314, 580, 618], pose: 'adulto-preocupado' },
        nino: { caja: [837, 424, 506, 492], espejo: true },
      },
    },
  },
  pato: {
    id: 'pato',
    palabra: 'PATO',
    mundo: 'granja',
    tutorial: false,
    tieneSena: true,
    imagen: 'pato-2',
    icono: '/assets/animales/pato-icono.png',
    videoSena: '/videos/senas/pato.mp4',
    sello: 'guardianes-granja',
    cajaTarjeta: [58, 102, 289, 318],
    festejo: { imagen: '/assets/animales/pato-celebrando.png', caja: [714, 219, 582, 582], adultoX: 278, ninoX: 1248 },
    mini: { imagen: 'pato-1', caja: [99, 40, 182, 200] },
    faltante: 1,
    mapa: {
      silueta: 'pato-silueta',
      caja: [1210, 304, 187, 206],
      pregunta: [1270, 371],
      recuperado: { imagen: 'pato-1', caja: [1216, 310, 182, 200] },
      recuperadoBuscar: { imagen: 'pato-1', caja: [1221, 307, 182, 200] },
      recuperadoFinal: { imagen: 'pato-1', caja: [1210, 304, 188, 207] },
      celebran: { adulto: { decor: 'adultoCelebraMapa', caja: [881, 228, 243, 371] }, nino: { decor: 'ninoCelebraMapa', caja: [1020, 334, 206, 303], espejo: true } },
      busqueda: {
        video: [996, 630, 534, 338],
        dialogo: [339, 776, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [1110, 407, 156, 172], espejo: true },
        adulto: { caja: [265, 314, 580, 619] },
        nino: { caja: [522, 424, 506, 492] },
      },
    },
  },
  pavo: {
    id: 'pavo',
    palabra: 'PAVO',
    mundo: 'granja',
    tutorial: false,
    tieneSena: true,
    imagen: 'pavo-1',
    icono: '/assets/animales/pavo-icono.png',
    videoSena: '/videos/senas/pavo.mp4',
    sello: 'grandes-aventureros',
    cajaTarjeta: [35, 116, 329, 330],
    festejo: { imagen: '/assets/animales/pavo-celebrando.png', caja: [694, 201, 573, 598], adultoX: 246, ninoX: 1270 },
    mini: { imagen: 'pavo-1', caja: [85, 35, 210, 211] },
    faltante: 1,
    mapa: {
      silueta: 'pavo-silueta',
      caja: [1356, 673, 302, 304],
      pregunta: [1479, 765],
      recuperado: { imagen: 'pavo-1', caja: [1356, 677, 299, 300] },
      recuperadoBuscar: { imagen: 'pavo-1', caja: [1379, 673, 303, 304] },
      recuperadoFinal: { imagen: 'pavo-1', caja: [1356, 673, 303, 304] },
      celebran: { adulto: { decor: 'adultoB', caja: [1077, 549, 290, 443] }, nino: { decor: 'ninoD', caja: [1573, 659, 224, 349] } },
      busqueda: {
        video: [68, 623, 534, 338],
        dialogo: [676, 776, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [1304, 796, 156, 172], espejo: true },
        adulto: { caja: [602, 314, 580, 619] },
        nino: { caja: [859, 424, 506, 492] },
      },
    },
  },
  gato: {
    id: 'gato',
    palabra: 'GATO',
    mundo: 'granja',
    tutorial: false,
    tieneSena: true,
    imagen: 'gato-1',
    icono: '/assets/animales/gato-icono.png',
    videoSena: '/videos/senas/gato.mp4',
    sello: 'juntos-logramos',
    cajaTarjeta: [15, 169, 338, 210],
    festejo: { imagen: '/assets/animales/gato-celebrando.png', caja: [668, 205, 623, 614], adultoX: 246, ninoX: 1270 },
    mini: { imagen: 'gato-1', caja: [45, 50, 290, 181] },
    faltante: 0,
    mapa: {
      silueta: 'gato-silueta',
      caja: [150, 775, 310, 193],
      pregunta: [349, 822],
      recuperado: { imagen: 'gato-1', caja: [202, 781, 310, 193] },
      recuperadoBuscar: { imagen: 'gato-1', caja: [150, 775, 310, 193] },
      recuperadoFinal: { imagen: 'gato-1', caja: [150, 775, 310, 193] },
      celebran: { adulto: { decor: 'adultoCelebraMapa', caja: [531, 465, 347, 530], espejo: true }, nino: { decor: 'ninoCelebraMapa', caja: [25, 684, 268, 395] } },
      busqueda: {
        video: [1240, 623, 534, 338],
        dialogo: [551, 776, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [295, 875, 156, 172] },
        adulto: { caja: [659, 314, 580, 619], espejo: true },
        nino: { caja: [476, 424, 506, 492], espejo: true },
      },
    },
  },
};

export function animalesDe(mundo: IdMundo) {
  return MUNDOS[mundo].animales.map((id) => ANIMALES[id]).filter(Boolean);
}

/** Foto del abecedario en LSC de una letra */
export function fotoLetra(letra: string) {
  return `/assets/letras/${letra}.jpg`;
}

/** Video de la intérprete haciendo una letra (panel "¿Está bien?") */
export function videoLetra(letra: string) {
  return `/videos/letras/${letra.toLowerCase()}.mp4`;
}
