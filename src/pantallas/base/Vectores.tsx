// ─────────────────────────────────────────────────────────────
// Vectores.tsx — Zorros dibujados en vectores (grupos de Figma). En Figma
// se salen por debajo de la pantalla, así que la exportación quedó
// recortada justo en el borde inferior (y = 1080). Cada uno se ubica con
// la X del grupo en Figma; el desfase de la exportación se suma aquí.
// ─────────────────────────────────────────────────────────────
import { DECOR } from './decor';
import { Imagen } from './Escena';

/** [desfase x, y de la exportación, ancho, alto] */
const VECTORES = {
  ninoVector1: [-52, 679, 489, 401], // Group 15 (deletreo: palabra completa)
  ninoVector2: [-52, 658, 535, 422], // Group 5  (instrucciones al niño)
  ninoVector3: [-58, 607, 558, 473], // Group 44 (cartas: palabra completa, tutorial)
  ninoVector4: [0, 678, 411, 402], // Group 48 (cartas: pista) — x = 1429
  ninoVector5: [-48, 663, 412, 418], // Group 44 achicado (cartas: aprobada) — grupo en x = 1482
  adultoVector1: [0, 482, 767, 598], // Group 50, girado 9°
  adultoVector2: [0, 601, 525, 479], // Group 51, girado 12°
} as const;

export type NombreVector = keyof typeof VECTORES;

/** x = posición X del grupo en Figma */
export function Vector({ nombre, x, z }: { nombre: NombreVector; x: number; z?: number }) {
  const [dx, y, w, h] = VECTORES[nombre];
  return <Imagen src={DECOR[nombre]} caja={[x + dx, y, w, h]} z={z} />;
}

// ───────────── Zorros de la Selva (grupos de vectores de "Screens 3 SELVA") ─────────────
// También se salen por debajo de la pantalla: la exportación termina en y = 1080. Los que
// tienen el resplandor del turno lo traen dibujado (60 px alrededor del grupo).
// [resplandor, ancho, alto de la exportación, y del grupo en Figma]. Ubicarlos con una y
// MAYOR o igual a la de Figma (si se suben, se vería el corte de abajo).
const VECTORES_SELVA = {
  adultoPunoBrillo: [60, 638, 473, 667], // Group 158/173/174 (517 de ancho): puño arriba, turno del adulto
  adultoNeutroBrillo: [60, 549, 454, 686], // Group 167/187 (429): neutro con resplandor
  adultoNeutro: [0, 429, 394, 686], // Group 168/169/175 (429): neutro
  adultoPreocupado: [0, 465, 420, 660], // Group 60 (464): preocupado, señala
  adultoPreocupadoBrillo: [60, 614, 507, 629], // Group 180 (493): preocupado con resplandor (pista)
  ninoLupaBrillo: [60, 521, 387, 753], // Group 170 (400): lupa arriba con resplandor
  ninoLupaArriba: [0, 391, 341, 739], // Group 171 (391): lupa arriba, puño
  ninoLupaArribaB: [0, 355, 321, 759], // Group 174/177/182 (355): igual, más pequeño
  ninoPensandoLupa: [0, 358, 344, 736], // Group 161/169/175/179 (358): pensando con lupa
  ninoPensandoBrillo: [60, 455, 379, 761], // Group 176/177/178 (335): pensando con resplandor
  // Minirretos e instrucciones de los minirretos
  adultoLupaGuino: [0, 453, 392, 688], // une · ¡Listo! Ya eligieron una pareja
  adultoLupaGuinoB: [0, 381, 358, 722], // completa · ¡Letra registrada! / ¡Inténtenlo de nuevo!
  adultoPreocupadoB: [0, 477, 378, 702], // une · ¡Vamos a intentarlo otra vez!
  ninoPensandoLupaB: [0, 311, 290, 790], // une · ¡Listo! Ya eligieron una pareja
  ninoPensandoLupaC: [0, 311, 281, 799], // completa · ¡Letra registrada!
  adultoPunoBrilloB: [60, 650, 507, 633], // instrucciones de los minirretos (530 de ancho)
  ninoBrillo: [60, 426, 408, 732], // instrucciones de los minirretos (306 de ancho)
  // Turno del niño (S-055…S-084 del mono)
  adultoNeutroAlto: [0, 406, 468, 612], // ¡Aprendamos a escribir! / ¡Vamos a intentarlo! / pistas del niño
  ninoPunoBrillo: [60, 526, 458, 682], // ¡Vamos a intentarlo!
  adultoLupaBrillo: [60, 569, 517, 619], // ¡Ahora tú calificarás! (el adulto califica al niño)
  tutorialAdulto: [0, 406, 364, 716], // tutorial del lector
  cartaAdultoInicio: [0, 389, 396, 684],
  cartaNinoInicio: [60, 479, 375, 765],
  cartaAdultoPon: [0, 379, 431, 649], // ¡Pon la letra! / pista / ¡Estoy listo!
  cartaNinoPon: [60, 419, 415, 725], // ¡Pon la letra! / ¡Letra registrada!
  cartaAdultoRegistrada: [0, 353, 419, 661], // ¡Letra registrada! / Repite la letra
  cartaNinoRevisa: [0, 306, 360, 720], // el adulto revisa (ya viene volteado)
  cartaAdultoAprobada: [0, 415, 396, 684], // ¡Se aprobó tu letra! / palabra completa
  cartaNinoAprobada: [60, 445, 421, 719],
  cartaNinoPista: [60, 434, 419, 721], // pista / ¡Estoy listo!
  modalAdulto: [0, 389, 403, 677], // modal «¡Excelente!» de las cartas
  modalNino: [0, 299, 282, 798],
} as const;

export type NombreZorroSelva = keyof typeof VECTORES_SELVA;

const ARCHIVO_SELVA: Record<NombreZorroSelva, string> = {
  adultoPunoBrillo: 'adulto-puno-brillo',
  adultoNeutroBrillo: 'adulto-neutro-brillo',
  adultoNeutro: 'adulto-neutro-medio',
  adultoPreocupado: 'adulto-preocupado',
  adultoPreocupadoBrillo: 'adulto-preocupado-brillo',
  ninoLupaBrillo: 'nino-lupa-brillo',
  ninoLupaArriba: 'nino-lupa-arriba',
  ninoLupaArribaB: 'nino-lupa-arriba-b',
  ninoPensandoLupa: 'nino-pensando-lupa',
  ninoPensandoBrillo: 'nino-pensando-brillo',
  adultoLupaGuino: 'adulto-lupa-guino',
  adultoLupaGuinoB: 'adulto-lupa-guino-b',
  adultoPreocupadoB: 'adulto-preocupado-b',
  ninoPensandoLupaB: 'nino-pensando-lupa-b',
  ninoPensandoLupaC: 'nino-pensando-lupa-c',
  adultoPunoBrilloB: 'adulto-puno-brillo-b',
  ninoBrillo: 'nino-brillo',
  adultoNeutroAlto: 'adulto-neutro-alto',
  ninoPunoBrillo: 'nino-puno-brillo',
  adultoLupaBrillo: 'adulto-lupa-brillo',
  tutorialAdulto: 'tutorial-adulto',
  cartaAdultoInicio: 'carta-adulto-inicio',
  cartaNinoInicio: 'carta-nino-inicio',
  cartaAdultoPon: 'carta-adulto-pon',
  cartaNinoPon: 'carta-nino-pon',
  cartaAdultoRegistrada: 'carta-adulto-registrada',
  cartaNinoRevisa: 'carta-nino-revisa',
  cartaAdultoAprobada: 'carta-adulto-aprobada',
  cartaNinoAprobada: 'carta-nino-aprobada',
  cartaNinoPista: 'carta-nino-pista',
  modalAdulto: 'modal-adulto',
  modalNino: 'modal-nino',
};

/** Zorro de la Selva: (x, y) = esquina del grupo en Figma (sin el resplandor). y por defecto = la de Figma. */
export function ZorroSelva({ nombre, x, y, z = 3, espejo }: { nombre: NombreZorroSelva; x: number; y?: number; z?: number; espejo?: boolean }) {
  const [brillo, w, h, y0] = VECTORES_SELVA[nombre];
  return <Imagen src={`/assets/decor/selva/${ARCHIVO_SELVA[nombre]}.webp`} caja={[x - brillo, Math.max(y ?? y0, y0) - brillo, w, h]} z={z} espejo={espejo} />;
}
