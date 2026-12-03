// ─────────────────────────────────────────────────────────────
// animales.ts — Datos de los mundos y de cada animal.
//
// Agregar un animal nuevo = agregar sus datos aquí (y sus archivos en
// public/), sin tocar las pantallas. PAVO y GATO usan exactamente las
// mismas plantillas que el PATO, con sus propios datos; los de la Selva
// ("Screens 3 SELVA") usan las mismas pantallas con el tema de la Selva.
// Todas las cajas son [x, y, ancho, alto] en px de Figma (lienzo 1920×1080).
// ─────────────────────────────────────────────────────────────
import type { ImagenAnimal } from '../componentes';

export type IdMundo = 'granja' | 'selva';

export type Caja = [number, number, number, number];

/** Una imagen colocada en el mapa */
export interface EnMapa {
  imagen: ImagenAnimal;
  caja: Caja;
  /** Volteado (en Figma: rotación 180 / escala -1) */
  espejo?: boolean;
}

/** Pantalla "¡Encontremos al siguiente animal!" (G-007 / G-091) de cada animal */
export interface Busqueda {
  video: Caja;
  dialogo: Caja;
  texto: string;
  /** Mano guía (156×172); espejo = volteada */
  mano: { caja: Caja; espejo?: boolean };
  /**
   * Zorros que buscan. El adulto de la vaca usa la pose "Preocupado". `imagen`: otro dibujo (Selva).
   * `giro`: grados (como CSS, positivo = horario) alrededor del centro de la caja.
   */
  adulto: { caja: Caja; espejo?: boolean; pose?: 'adulto-preocupado'; imagen?: string; giro?: number };
  nino: { caja: Caja; espejo?: boolean; imagen?: string; giro?: number };
}

/** Zorro que celebra en el mapa. detras = queda debajo de la casita. */
export interface Celebrante {
  decor: 'adultoB' | 'adultoCelebraMapa' | 'ninoD' | 'ninoCelebraMapa' | 'selvaAdultoCelebraA' | 'selvaNinoCelebraA' | 'selvaAdultoCelebraB' | 'selvaNinoCelebraB';
  caja: Caja;
  espejo?: boolean;
  detras?: boolean;
}

export interface Animal {
  id: string;
  palabra: string;
  mundo: IdMundo;
  /** Solo el primer animal de cada mundo (vaca, mono) tiene tutorial y manos guía. */
  tutorial: boolean;
  /** La danta no tiene seña propia en LSC: solo se deletrea. */
  tieneSena: boolean;
  /** Imagen en los paneles de las actividades */
  imagen: ImagenAnimal;
  /** Imagen pequeña de la pestaña (carita) */
  icono: string;
  /** Video de la seña completa de la palabra */
  videoSena: string;
  /** Nombre de la seña en las plantillas de la IA, si no es la palabra (la rana usa la de SAPO) */
  etiquetaSena?: string;
  /** Sello que ganan al terminar la seña del adulto (data/sellos.ts) */
  sello: string;
  /** Imagen dentro de la tarjeta de "conocer el animal" (relativa a la tarjeta 400×561) */
  cajaTarjeta: Caja;
  /** Celebración "¡Lo lograron!" (G-089 / G-173): animal saltando y X de los zorros.
   *  `zorros`: en la Selva cada zorro trae su dibujo y su caja. */
  festejo: { imagen: string; caja: Caja; adultoX: number; ninoX: number; zorros?: { adulto: Celebrante; nino: Celebrante } };
  /** Imagen del animal en el panel del deletreo (si no, la de la Granja: 137, 140, 311×317) */
  cajaDeletreo?: Caja;
  /** Tarjeta de los minirretos (380×280): imagen y su caja dentro de la tarjeta */
  mini: EnMapa;
  /** Minirreto "completa la palabra": posición de la letra que falta */
  faltante: number;
  mapa: {
    silueta: ImagenAnimal;
    caja: Caja;
    /** La silueta va volteada (Selva: tucán y puma) */
    siluetaEspejo?: boolean;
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
  /** Cada cuántos animales hay un minirreto de repaso */
  minirretoCada: number;
  /** Unir: true = todos los animales hasta ahí (Granja); false = solo los de la ronda */
  unirAcumulativo: boolean;
  /** Unir: animales de cada ronda como en Figma. Con 3: [arriba a la izquierda, abajo a la izquierda, en medio] */
  unir?: string[][];
  /** Completar: palabras de cada ronda, de arriba abajo. Si falta, los animales de la ronda (el más reciente arriba). */
  completar?: string[][];
  animales: string[];
}

export const MUNDOS: Record<IdMundo, Mundo> = {
  granja: { id: 'granja', nombre: 'Granja', minirretoCada: 2, unirAcumulativo: true, animales: ['vaca', 'pato', 'pavo', 'gato'] },
  // Nivel 2 (Figma "Screens 3 SELVA"). Minirretos como en Figma (decisión del equipo):
  //  · une: mono, rana y tucán; luego tigre y puma (la danta no tiene seña: no entra)
  //  · completa: solo dos palabras por ronda, MONO y RANA, luego DANTA y TIGRE
  selva: {
    id: 'selva',
    nombre: 'Selva',
    minirretoCada: 3,
    unirAcumulativo: false,
    unir: [
      ['mono', 'rana', 'tucan'],
      ['puma', 'tigre'],
    ],
    completar: [
      ['mono', 'rana'],
      ['danta', 'tigre'],
    ],
    animales: ['mono', 'rana', 'tucan', 'puma', 'tigre', 'danta'],
  },
};

/** Caja con la imagen (ancho × alto) encajada y centrada dentro de `en` (sin deformarla) */
function encajar(ancho: number, alto: number, en: Caja): Caja {
  const [x, y, w, h] = en;
  const s = Math.min(w / ancho, h / alto);
  const [nw, nh] = [Math.round(ancho * s), Math.round(alto * s)];
  return [x + Math.round((w - nw) / 2), y + Math.round((h - nh) / 2), nw, nh];
}

// ───── Datos comunes de los animales de la Selva (medidas de Figma) ─────
const SELVA_DIBUJO: Record<string, [number, number]> = {
  mono: [313, 292],
  rana: [426, 408],
  tucan: [506, 408],
  puma: [433, 408],
  tigre: [374, 408],
  danta: [384, 408],
};
const DS = '/assets/decor/selva';
/** Pareja de zorros que celebran en «¡Lo lograron!» (A: mono, puma y danta; B: rana, tucán y tigre) */
const FESTEJO_A = (x: number, ninoX: number, ninoY: number) => ({
  adulto: { decor: 'selvaAdultoCelebraA' as const, caja: [x, x === 312 ? 225 : 239, 488, 754] as Caja },
  nino: { decor: 'selvaNinoCelebraA' as const, caja: [ninoX, ninoY, 352, 536] as Caja },
});
const FESTEJO_B = {
  adulto: { decor: 'selvaAdultoCelebraB' as const, caja: [291, 248, 540, 754] as Caja },
  nino: { decor: 'selvaNinoCelebraB' as const, caja: [1253, 424, 374, 578] as Caja },
};
/** Búsqueda del 2.º y 3.º animal (rana, tucán): mismos zorros y cajas */
const BUSCA_IZQ = {
  video: [1077, 635, 534, 338] as Caja,
  dialogo: [313, 781, 585, 192] as Caja,
  texto: '¡Encontremos al siguiente animal!',
  adulto: { caja: [237, 351, 409, 577] as Caja, imagen: `${DS}/adulto-lupa.webp` },
  nino: { caja: [484, 455, 384, 495] as Caja, espejo: true, imagen: `${DS}/nino-lupa.webp` },
};

/** Datos de un animal de la Selva que salen de su dibujo */
function selva(id: string, datos: Omit<Animal, 'id' | 'mundo' | 'imagen' | 'icono' | 'videoSena' | 'cajaTarjeta' | 'mini' | 'cajaDeletreo' | 'tutorial' | 'tieneSena'> & Partial<Pick<Animal, 'tutorial' | 'tieneSena' | 'videoSena'>>): Animal {
  const [w, h] = SELVA_DIBUJO[id];
  return {
    id,
    mundo: 'selva',
    tutorial: false,
    tieneSena: true,
    imagen: `${id}-1` as ImagenAnimal,
    // En la Selva la pestaña lleva el letrero de piedra del animal
    icono: `/assets/mapa/selva/letrero-${id}.png`,
    videoSena: `/videos/senas/${id}.mp4`,
    cajaTarjeta: encajar(w, h, [40, 100, 320, 330]),
    cajaDeletreo: encajar(w, h, [137, 130, 311, 300]),
    mini: { imagen: `${id}-1` as ImagenAnimal, caja: encajar(w, h, [45, 35, 290, 210]) },
    ...datos,
  };
}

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

// ───────────── Selva (Figma "Screens 3 SELVA") ─────────────
// Orden: mono → rana → tucán → Minirreto 1 → puma → tigre → danta → Minirreto 2.
// Sellos (en el orden del álbum): mono → Rastreadores de huellas, rana → Miradas salvajes,
// tucán → Detectives tropicales, puma → Exploradores curiosos, tigre → Buscadores imparables,
// danta → Héroes de la selva.
Object.assign(ANIMALES, {
  mono: selva('mono', {
    palabra: 'MONO',
    tutorial: true, // primer animal de la Selva: «¡Aprendamos a escribir!», tutorial y manos guía
    sello: 'rastreadores-huellas',
    festejo: { imagen: '/assets/animales/mono-celebrando.png', caja: [662, 357, 575, 525], adultoX: 312, ninoX: 1132, zorros: FESTEJO_A(312, 1132, 443) },
    faltante: 2, // MO_O
    mapa: {
      silueta: 'mono-silueta',
      caja: [59, 218, 317, 296],
      pregunta: [225, 286],
      recuperado: { imagen: 'mono-1', caja: [58, 218, 321, 301] },
      recuperadoBuscar: { imagen: 'mono-1', caja: [58, 218, 321, 301] },
      recuperadoFinal: { imagen: 'mono-1', caja: [58, 218, 321, 301] },
      celebran: { adulto: { decor: 'selvaAdultoCelebraA', caja: [612, 407, 363, 561], espejo: true }, nino: { decor: 'selvaNinoCelebraA', caja: [438, 538, 290, 441] } },
      busqueda: {
        video: [320, 635, 534, 338],
        dialogo: [926, 781, 585, 192],
        texto: '¿Cómo encontramos al primer animal?',
        mano: { caja: [292, 398, 156, 172] },
        adulto: { caja: [1135, 356, 409, 577], espejo: true, imagen: `${DS}/adulto-lupa.webp` },
        nino: { caja: [945, 481, 320, 452], imagen: `${DS}/nino-lupa.webp` },
      },
    },
  }),
  rana: selva('rana', {
    palabra: 'RANA',
    // La seña de la rana es la del sapo (decisión del equipo): video y plantilla de SAPO
    videoSena: '/videos/senas/sapo.mp4',
    etiquetaSena: 'SAPO',
    sello: 'miradas-salvajes',
    festejo: { imagen: '/assets/animales/rana-celebrando.png', caja: [730, 443, 565, 505], adultoX: 291, ninoX: 1253, zorros: FESTEJO_B },
    faltante: 0, // _ANA
    mapa: {
      silueta: 'rana-silueta',
      caja: [874, 556, 142, 135],
      pregunta: [923, 576],
      recuperado: { imagen: 'rana-1', caja: [874, 556, 142, 135] },
      recuperadoBuscar: { imagen: 'rana-1', caja: [874, 556, 142, 135] },
      recuperadoFinal: { imagen: 'rana-1', caja: [874, 556, 142, 135] },
      celebran: { adulto: { decor: 'selvaAdultoCelebraB', caja: [310, 380, 411, 574] }, nino: { decor: 'selvaNinoCelebraB', caja: [528, 503, 327, 459], espejo: true } },
      busqueda: { ...BUSCA_IZQ, mano: { caja: [896, 649, 156, 172] } },
    },
  }),
  tucan: selva('tucan', {
    palabra: 'TUCÁN',
    sello: 'detectives-tropicales',
    festejo: { imagen: '/assets/animales/tucan-celebrando.png', caja: [658, 401, 726, 508], adultoX: 291, ninoX: 1253, zorros: FESTEJO_B },
    faltante: 1,
    mapa: {
      silueta: 'tucan-silueta',
      caja: [1185, 266, 256, 206],
      siluetaEspejo: true,
      pregunta: [1292, 310],
      recuperado: { imagen: 'tucan-1', caja: [1190, 266, 255, 206], espejo: true },
      recuperadoBuscar: { imagen: 'tucan-1', caja: [1185, 266, 255, 206], espejo: true },
      recuperadoFinal: { imagen: 'tucan-1', caja: [1190, 266, 255, 206], espejo: true },
      celebran: { adulto: { decor: 'selvaAdultoCelebraA', caja: [737, 379, 369, 569] }, nino: { decor: 'selvaNinoCelebraA', caja: [970, 534, 286, 434], espejo: true } },
      busqueda: { ...BUSCA_IZQ, mano: { caja: [1327, 404, 156, 172] } },
    },
  }),
  puma: selva('puma', {
    palabra: 'PUMA',
    sello: 'exploradores-curiosos',
    festejo: { imagen: '/assets/animales/puma-celebrando.png', caja: [758, 391, 530, 547], adultoX: 272, ninoX: 1246, zorros: FESTEJO_A(272, 1246, 457) },
    faltante: 1,
    mapa: {
      silueta: 'puma-silueta',
      caja: [1581, 498, 339, 320],
      siluetaEspejo: true,
      pregunta: [1676, 585],
      recuperado: { imagen: 'puma-1', caja: [1505, 410, 410, 397] },
      recuperadoBuscar: { imagen: 'puma-1', caja: [1517, 411, 410, 397] },
      recuperadoFinal: { imagen: 'puma-1', caja: [1505, 410, 410, 397] },
      celebran: { adulto: { decor: 'selvaAdultoCelebraB', caja: [745, 395, 411, 574] }, nino: { decor: 'selvaNinoCelebraB', caja: [856, 514, 460, 541], espejo: true } },
      busqueda: {
        video: [107, 635, 534, 338],
        dialogo: [763, 781, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [1717, 615, 156, 172] },
        // S-064: los dos con lupa, un poco girados (cajas sin girar, centradas donde están en Figma)
        adulto: { caja: [713, 298, 438, 691], giro: 3.4, imagen: `${DS}/zorro-buscando-lupa.webp` },
        nino: { caja: [983, 433, 399, 497], espejo: true, giro: -2.9, imagen: `${DS}/nino-buscando.webp` },
      },
    },
  }),
  tigre: selva('tigre', {
    palabra: 'TIGRE',
    sello: 'buscadores-imparables',
    festejo: { imagen: '/assets/animales/tigre-celebrando.png', caja: [760, 398, 485, 547], adultoX: 291, ninoX: 1253, zorros: FESTEJO_B },
    faltante: 1, // T_GRE
    mapa: {
      silueta: 'tigre-silueta',
      caja: [1254, 644, 350, 381],
      pregunta: [1360, 724],
      recuperado: { imagen: 'tigre-1', caja: [1254, 644, 350, 381] },
      recuperadoBuscar: { imagen: 'tigre-1', caja: [1254, 644, 350, 381] },
      recuperadoFinal: { imagen: 'tigre-1', caja: [1254, 644, 350, 381] },
      celebran: { adulto: { decor: 'selvaAdultoCelebraA', caja: [696, 394, 381, 588] }, nino: { decor: 'selvaNinoCelebraA', caja: [885, 539, 367, 477], espejo: true } },
      busqueda: {
        video: [60, 635, 534, 338],
        dialogo: [642, 781, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [1359, 897, 156, 172] },
        adulto: { caja: [618, 301, 432, 638], imagen: `${DS}/adulto-buscando.webp` },
        nino: { caja: [809, 436, 399, 497], espejo: true, giro: 13.3, imagen: `${DS}/nino-buscando.webp` },
      },
    },
  }),
  danta: selva('danta', {
    palabra: 'DANTA',
    tieneSena: false, // en LSC se deletrea: tras el deletreo sale el aviso y luego el sello
    sello: 'heroes-selva',
    festejo: { imagen: '/assets/animales/danta-celebrando.png', caja: [761, 379, 474, 593], adultoX: 272, ninoX: 1246, zorros: FESTEJO_A(272, 1246, 457) },
    faltante: 0, // _ANTA
    mapa: {
      silueta: 'danta-silueta',
      caja: [204, 605, 342, 363],
      pregunta: [414, 695],
      recuperado: { imagen: 'danta-1', caja: [243, 613, 342, 363] },
      recuperadoBuscar: { imagen: 'danta-1', caja: [204, 605, 342, 363] },
      recuperadoFinal: { imagen: 'danta-1', caja: [243, 613, 342, 363] },
      celebran: { adulto: { decor: 'selvaAdultoCelebraB', caja: [772, 395, 411, 574], espejo: true }, nino: { decor: 'selvaNinoCelebraB', caja: [612, 514, 460, 541] } },
      busqueda: {
        video: [1267, 635, 534, 338],
        dialogo: [615, 781, 585, 192],
        texto: '¡Encontremos al siguiente animal!',
        mano: { caja: [392, 842, 156, 172] },
        adulto: { caja: [769, 301, 432, 638], espejo: true, imagen: `${DS}/adulto-buscando.webp` },
        nino: { caja: [611, 436, 399, 497], giro: -13.3, imagen: `${DS}/nino-buscando.webp` },
      },
    },
  }),
} satisfies Record<string, Animal>);

export function animalesDe(mundo: IdMundo) {
  return MUNDOS[mundo].animales.map((id) => ANIMALES[id]).filter(Boolean);
}

/** Tilde aguda que queda suelta al separar la letra (NFD): U+0301 */
const TILDE = String.fromCharCode(0x301);

/**
 * Quita la tilde (TUCÁN → TUCAN): en LSC la Á se deletrea como A, las cartas del lector
 * y las fotos del abecedario no tienen tilde y la seña está grabada como «TUCAN».
 * La Ñ se respeta (es otra letra).
 */
export function quitarTilde(texto: string) {
  return texto.normalize('NFD').replaceAll(TILDE, '').normalize('NFC');
}

/** Foto del abecedario en LSC de una letra */
export function fotoLetra(letra: string) {
  return `/assets/letras/${quitarTilde(letra)}.jpg`;
}

/** Video de la intérprete haciendo una letra (panel "¿Está bien?") */
export function videoLetra(letra: string) {
  return `/videos/letras/${quitarTilde(letra).toLowerCase()}.mp4`;
}
