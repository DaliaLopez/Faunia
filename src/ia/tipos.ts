// ─────────────────────────────────────────────────────────────
// tipos.ts — Formas de los datos del reconocimiento de señas.
// ─────────────────────────────────────────────────────────────

/** Un punto sobre la imagen: x, y entre 0 y 1 (0,0 = esquina superior izquierda). */
export type Punto = [number, number];

/**
 * Lo que capta la cámara en un instante, SIN normalizar.
 * Se guarda así en senas.json para poder cambiar la forma de comparar
 * más adelante sin tener que volver a grabar las señas.
 * "derecha" e "izquierda" son las manos DE LA PERSONA (no del que mira).
 */
export interface CuadroCrudo {
  derecha: Punto[] | null; // 21 puntos de la mano derecha
  izquierda: Punto[] | null; // 21 puntos de la mano izquierda
  nariz: Punto | null;
  hombroDerecho: Punto | null;
  hombroIzquierdo: Punto | null;
}

/** "letra" = forma quieta (deletreo) · "palabra" = seña completa con movimiento. */
export type TipoSena = 'letra' | 'palabra';

/** De dónde salió un ejemplo: grabado con la cámara, de una foto del abecedario o de un video. */
export type OrigenEjemplo = 'camara' | 'foto' | 'video';

/** Una grabación de ejemplo (hecha o importada en grabar.html). */
export interface Ejemplo {
  id: string;
  tipo: TipoSena;
  etiqueta: string; // "V", "VACA"…
  origen?: OrigenEjemplo; // si falta, es 'camara' (archivos antiguos)
  archivo?: string; // foto o video del que salió
  fecha: string;
  ancho: number; // tamaño del video, para corregir la proporción de la imagen
  alto: number;
  cuadros: CuadroCrudo[];
}

/** Contenido de public/senas.json */
export interface ArchivoSenas {
  version: 1;
  creado: string;
  ejemplos: Ejemplo[];
}

// ───────────── Datos ya normalizados (listos para comparar) ─────────────

export interface ManoNormal {
  /** 20 puntos (sin la muñeca) relativos a la muñeca, medidos en "tamaños de mano": x0,y0,x1,y1… */
  forma: number[];
  /** Dónde está la muñeca respecto a la nariz, medido en "anchos de hombros". */
  posicion: [number, number];
}

export interface CuadroNormal {
  derecha: ManoNormal | null;
  izquierda: ManoNormal | null;
}

/** Resultado de comparar con una etiqueta. */
export interface Coincidencia {
  etiqueta: string;
  parecido: number; // 0 a 1
}
