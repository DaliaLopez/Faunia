// ─────────────────────────────────────────────────────────────
// flujo.ts — El orden de las pantallas, armado a partir de los DATOS
// (animales.ts). Así, agregar un animal o un mundo no obliga a tocar
// las pantallas: el flujo se arma solo.
//
// Granja: vaca → pato → Minirreto 1 → pavo → gato → Minirreto 2 → fin.
// Selva:  mono → rana → tucán → Minirreto 1 → puma → tigre → danta → Minirreto 2 → fin.
// Es un solo recorrido: portada… elegir mundo → Granja → elegir mundo (con la
// Selva abierta) → Selva → elegir mundo. Elegir un mundo lleva a su "home".
// Los nombres de los pasos siguen los frames de Figma (G-### / S-###).
// ─────────────────────────────────────────────────────────────
import { ANIMALES, MUNDOS, type IdMundo } from '../data/animales';

export type IdHistoria =
  | 'ohNo' // G-006
  | 'empecemosDeletrear' // G-009 · Empecemos a deletrear (antes de conocer el deletreo)
  | 'ahoraSena' // G-009 · Ahora hagamos la seña (antes de conocer la seña)
  | 'horaPracticar' // G-009 · ¡Hora de practicar! (antes de la seña con cámara)
  | 'aprendamosEscribir' // ¡Aprendamos a escribir! (niño, antes del tutorial; solo vaca y mono)
  | 'vamosIntentarlo' // ¡Vamos a intentarlo! (niño, antes de las cartas)
  | 'rescatemos' // G-009 / G-093
  | 'botonAzul' // G-009-2 (antes de cada animal)
  | 'calificarPadre' // G-010 / G-094
  | 'sigueCalificando' // G-039 / G-123
  | 'calificarNino' // G-058 / G-142
  | 'uneInstruccion' // G-177 / G-208
  | 'completaInstruccion'; // G-192 / G-223

export type IdLogro = 'excelenteDeletreo' | 'senaPerfecta' | 'excelenteCartas' | 'unionPerfecta' | 'palabrasPerfectas';
export type IdCelebracion = 'loHicimos' | 'selloCooperacion' | 'loLograron' | 'loHicieronBienUnir' | 'loHicieronBienCompletar';
export type VarianteMapa = 'perdidos' | 'buscar' | 'actualizado' | 'anuncioReto' | 'anuncioUltimo' | 'trasMinirreto' | 'consiguieron';

export type Paso =
  | { tipo: 'portada' }
  | { tipo: 'bienvenida' }
  | { tipo: 'participantes' }
  | { tipo: 'elegirMundo'; final?: boolean }
  | { tipo: 'proximamente' }
  | { tipo: 'mapa'; variante: VarianteMapa; mundo: IdMundo; animal?: string; ronda?: number }
  | { tipo: 'historia'; id: IdHistoria; animal?: string; ronda?: number; turno?: 'adulto' | 'nino' }
  | { tipo: 'conocer'; animal: string; modo: 'deletreo' | 'sena' }
  | { tipo: 'equipo'; turno: 'adulto' | 'nino' | 'juntos'; ronda?: number }
  | { tipo: 'deletreo'; animal: string }
  | { tipo: 'sena'; animal: string }
  | { tipo: 'sinSena'; animal: string }
  | { tipo: 'tutorial'; animal: string; parte: 1 | 2 }
  | { tipo: 'cartas'; animal: string }
  | { tipo: 'logro'; id: IdLogro; animal?: string; ronda?: number }
  | { tipo: 'celebracion'; id: IdCelebracion; animal?: string; ronda?: number }
  | { tipo: 'minirretoUnir'; animales: string[]; ronda: number }
  | { tipo: 'minirretoCompletar'; animales: string[]; ronda: number };

/**
 * Pasos de un animal (vaca y mono con tutorial; los demás siguen el flujo del pato).
 * Orden de Figma ("Screens 2 GRANJA"):
 *  · Adulto (deletreo y seña): pantalla puente → conocer → «Rescatemos» /
 *    «Hora de practicar» → ¡Usa tus pistas! → «califica» → Somos un equipo → cámara.
 *  · Niño: Somos un equipo → (¡Aprendamos a escribir! + tutorial, solo la vaca)
 *    → ¡Vamos a intentarlo! → ¡Usa tus pistas! → «califica» → cartas.
 */
function pasosAnimal(id: string, esPrimero: boolean, mundo: IdMundo): Paso[] {
  const animal = ANIMALES[id];
  const pasos: Paso[] = [];
  if (!esPrimero) pasos.push({ tipo: 'mapa', variante: 'buscar', mundo, animal: id }); // G-091
  // ── Bloque A: deletreo ──
  pasos.push(
    { tipo: 'historia', id: 'empecemosDeletrear', animal: id }, // G-009 · Empecemos a deletrear
    { tipo: 'conocer', animal: id, modo: 'deletreo' }, // G-008 · Conocer · Deletreo
    { tipo: 'historia', id: 'rescatemos', animal: id }, // G-009 · Rescatemos
    { tipo: 'historia', id: 'botonAzul', animal: id }, // G-009-2 · ¡Usa tus pistas!
    { tipo: 'historia', id: 'calificarPadre', animal: id }, // G-010
    { tipo: 'equipo', turno: 'adulto' }, // G-011
    { tipo: 'deletreo', animal: id }, // G-012…G-036
    { tipo: 'logro', id: 'excelenteDeletreo', animal: id }, // G-037
    { tipo: 'celebracion', id: 'loHicimos', animal: id }, // G-038
  );
  // ── Bloque B: seña completa (el sello se gana al terminarla) ──
  if (animal.tieneSena) {
    pasos.push(
      { tipo: 'historia', id: 'ahoraSena', animal: id }, // G-009 · Ahora hagamos la seña
      { tipo: 'conocer', animal: id, modo: 'sena' }, // G-008 · Conocer · Seña
      { tipo: 'historia', id: 'horaPracticar', animal: id }, // G-009 · ¡Hora de practicar!
      { tipo: 'historia', id: 'botonAzul', animal: id }, // G-009-2 · ¡Usa tus pistas!
      { tipo: 'historia', id: 'sigueCalificando', animal: id }, // G-010 (califica la seña)
      { tipo: 'equipo', turno: 'adulto' }, // G-011
      { tipo: 'sena', animal: id }, // G-040…G-054
      { tipo: 'logro', id: 'senaPerfecta', animal: id }, // G-055
      { tipo: 'celebracion', id: 'selloCooperacion', animal: id }, // G-056 · Recompensa · Sello
    );
  } else {
    // La danta (no tiene seña en LSC): como en Figma, tras el deletreo sale «¡Seña perfecta!»
    // (Reclamar) y su sello, Héroes de la Selva
    pasos.push(
      { tipo: 'logro', id: 'senaPerfecta', animal: id }, // S-051 · ¡Seña perfecta!
      { tipo: 'celebracion', id: 'selloCooperacion', animal: id }, // S-052 · Recompensa · Sello
    );
  }
  // ── Turno del niño ──
  pasos.push({ tipo: 'equipo', turno: 'nino' }); // G-057
  if (animal.tutorial) {
    pasos.push(
      { tipo: 'historia', id: 'aprendamosEscribir', animal: id }, // ¡Aprendamos a escribir!
      { tipo: 'tutorial', animal: id, parte: 1 }, // G-060
      { tipo: 'tutorial', animal: id, parte: 2 }, // G-061
    );
  }
  pasos.push(
    { tipo: 'historia', id: 'vamosIntentarlo', animal: id }, // ¡Vamos a intentarlo!
    { tipo: 'historia', id: 'botonAzul', animal: id, turno: 'nino' }, // G-009-2 (pista del niño)
    { tipo: 'historia', id: 'calificarNino', animal: id }, // G-058
  );
  pasos.push(
    { tipo: 'cartas', animal: id }, // G-062…G-087
    { tipo: 'logro', id: 'excelenteCartas', animal: id }, // G-088
    { tipo: 'celebracion', id: 'loLograron', animal: id }, // G-089
    { tipo: 'mapa', variante: 'actualizado', mundo, animal: id }, // G-090
  );
  return pasos;
}

/** Pasos de un minirreto (unir animal con seña + completar la palabra; `completar` va de arriba abajo). */
function pasosMinirreto(repaso: string[], completar: string[], ultimo: boolean, mundo: IdMundo, ronda: number): Paso[] {
  return [
    { tipo: 'mapa', variante: ultimo ? 'anuncioUltimo' : 'anuncioReto', mundo, ronda }, // G-175 / G-206
    { tipo: 'equipo', turno: 'juntos', ronda }, // G-176
    { tipo: 'historia', id: 'uneInstruccion', ronda }, // G-177 / G-208
    { tipo: 'minirretoUnir', animales: repaso, ronda }, // G-178…G-189
    { tipo: 'celebracion', id: 'loHicieronBienUnir', ronda }, // G-191 · ¡Unión perfecta! (el modal se quitó en Figma)
    { tipo: 'historia', id: 'completaInstruccion', ronda }, // G-192 / G-223
    { tipo: 'minirretoCompletar', animales: completar, ronda }, // G-193…G-202
    { tipo: 'celebracion', id: 'loHicieronBienCompletar', ronda }, // G-204 · ¡Palabras perfectas!
    { tipo: 'mapa', variante: 'trasMinirreto', mundo, ronda }, // G-205 / G-236
  ];
}

/** Pasos de un nivel: del mapa con los animales perdidos a «¡Consiguieron todos los animales!» */
function pasosNivel(mundo: IdMundo): Paso[] {
  const { animales, minirretoCada, unirAcumulativo, unir, completar } = MUNDOS[mundo];
  const pasos: Paso[] = [
    { tipo: 'mapa', variante: 'perdidos', mundo }, // G-005 / S-001
    { tipo: 'historia', id: 'ohNo' }, // G-006
    { tipo: 'mapa', variante: 'buscar', mundo, animal: animales[0] }, // G-007
  ];
  animales.forEach((id, i) => {
    pasos.push(...pasosAnimal(id, i === 0, mundo));
    if ((i + 1) % minirretoCada === 0) {
      const ronda = (i + 1) / minirretoCada;
      const nuevos = animales.slice(i + 1 - minirretoCada, i + 1);
      // Unir: los de Figma (Selva) o, en la Granja, todos los animales con seña hasta ahí
      const repaso = unir?.[ronda - 1] ?? (unirAcumulativo ? animales.slice(0, i + 1) : nuevos).filter((a) => ANIMALES[a].tieneSena);
      // Completar: las palabras de Figma (Selva) o los de la ronda, el más reciente arriba (Granja)
      const palabras = completar?.[ronda - 1] ?? [...nuevos].reverse();
      pasos.push(...pasosMinirreto(repaso, palabras, i === animales.length - 1, mundo, ronda));
    }
  });
  pasos.push({ tipo: 'mapa', variante: 'consiguieron', mundo }); // G-238
  return pasos;
}

/** Todo el juego, y el mundo al que pertenece cada paso (para el tema de las pantallas) */
function armarJuego() {
  const pasos: Paso[] = [];
  const mundos: IdMundo[] = [];
  const agregar = (lista: Paso[], mundo: IdMundo) => {
    pasos.push(...lista);
    mundos.push(...lista.map(() => mundo));
  };
  agregar(
    [
      { tipo: 'portada' }, // G-001
      { tipo: 'bienvenida' }, // G-002
      { tipo: 'participantes' }, // G-003
      { tipo: 'elegirMundo' }, // G-004
    ],
    'granja',
  );
  agregar(pasosNivel('granja'), 'granja');
  agregar([{ tipo: 'elegirMundo', final: true }], 'granja'); // G-004 con la Selva desbloqueada
  agregar(pasosNivel('selva'), 'selva');
  agregar([{ tipo: 'elegirMundo', final: true }], 'selva'); // S-xxx: Selva completada; Polar y Bosque «Pronto…»
  return { pasos, mundos };
}

const JUEGO = armarJuego();
export const FLUJO_JUEGO: Paso[] = JUEGO.pasos;
/** Mundo de cada paso del flujo (mismo índice) */
export const MUNDO_DE_PASO: IdMundo[] = JUEGO.mundos;
