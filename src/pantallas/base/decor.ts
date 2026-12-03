// ─────────────────────────────────────────────────────────────
// decor.ts — Imágenes decorativas de las pantallas (exportadas de Figma).
// Los nombres "adulto-a", "nino-b"… son ilustraciones de los zorros que
// aparecen en varias pantallas (en Figma son capas "Objeto"/"Fondo").
// ─────────────────────────────────────────────────────────────
const D = '/assets/decor';
const S = '/assets/decor/selva';

export const DECOR = {
  // Zorro adulto
  adultoA: `${D}/adulto-a.png`, // 447×650 (modales, turno del niño)
  adultoB: `${D}/adulto-b.png`, // 385×588 (logros de los minirretos, mapa)
  adultoC: `${D}/adulto-c.png`, // 631×813 (instrucciones de historia)
  adultoD: `${D}/adulto-d.png`, // 477×535 (minirretos)
  adultoE: `${D}/adulto-e.png`, // 557×810 (instrucciones: calificar, pista)
  adultoCelebraMapa: `${D}/adulto-celebra-mapa.png`, // 243×371
  adultoVector1: `${D}/adulto-vector-1.svg`, // girado 9° (instrucción calificar al niño)
  adultoVector2: `${D}/adulto-vector-2.svg`, // girado 12° (cartas: pon la letra)
  // Zorro niño
  ninoA: `${D}/nino-a.png`, // 337×475
  ninoB: `${D}/nino-b.png`, // 351×553
  ninoC: `${D}/nino-c.png`, // 267×437 (pensativo)
  ninoD: `${D}/nino-d.png`, // 341×533 (celebrando)
  ninoE: `${D}/nino-e.png`, // 333×487
  ninoF: `${D}/nino-f.png`, // 343×521
  ninoLupa: `${D}/nino-lupa.png`, // 356×527
  ninoCelebraMapa: `${D}/nino-celebra-mapa.png`, // 268×395
  ninoVector1: `${D}/nino-vector-1.svg`,
  ninoVector2: `${D}/nino-vector-2.svg`,
  ninoVector3: `${D}/nino-vector-3.svg`,
  ninoVector4: `${D}/nino-vector-4.svg`,
  ninoVector5: `${D}/nino-vector-5.svg`, // cartas: letra aprobada / palabra completa
  // Escenas
  zorrosPreocupados: '/assets/escenas/zorros-preocupados.png',
  zorrosChocaCinco: '/assets/escenas/zorros-choca-cinco.png',
  zorrosColasUnidas: '/assets/escenas/zorros-colas-unidas.png',
  manoGuia: '/assets/ui/mano-guia.png',
  // ───── Selva (Figma "Screens 3 SELVA") ─────
  selvaAdultoCelebraA: `${S}/adulto-celebra-a.webp`, // 488×754 (lo lograron, mapa)
  selvaNinoCelebraA: `${S}/nino-celebra-a.webp`, // 352×536
  selvaAdultoCelebraB: `${S}/adulto-celebra-b.webp`, // 540×754
  selvaNinoCelebraB: `${S}/nino-celebra-b.webp`, // 374×578
} as const;

/**
 * Zorros de la Selva de cuerpo entero (imágenes "Objeto" de Figma). Proporciones:
 * adultoNeutro 431×696 · ninoNeutro 319×480 · ninoExplorador 373×624 · adultoLupa 493×696 ·
 * ninoLupa 365×516 · adultoPensando 405×720 · zorrosChocan 774×774.
 */
export const SELVA = {
  adultoNeutro: `${S}/adulto-neutro.webp`,
  ninoNeutro: `${S}/nino-neutro.webp`,
  ninoExplorador: `${S}/nino-explorador.webp`,
  adultoLupa: `${S}/adulto-lupa.webp`,
  ninoLupa: `${S}/nino-lupa.webp`,
  adultoPensando: `${S}/adulto-pensando.webp`,
  ninoDePie: `${S}/nino-de-pie.webp`, // 306×529
  zorrosChocan: `${S}/zorros-chocan.webp`,
  zorrosHuellas: '/assets/escenas/selva-tras-huellas.png', // 666×666 (mapa inicial)
  // Minirretos (S-1xx): 436×675 · 332×530 · 288×526 y celebraciones 961×721 · 1017×763
  adultoSenala: `${S}/adulto-senala.webp`,
  ninoSenala: `${S}/nino-senala.webp`,
  ninoPensando: `${S}/nino-pensando.webp`,
  zorrosUnion: `${S}/zorros-union.webp`,
  zorrosPalabras: `${S}/zorros-palabras.webp`,
  // Anuncio del reto (S-1xx): 466×693 · 301×499
  adultoReto: `${S}/adulto-reto.webp`,
  ninoReto: `${S}/nino-reto.webp`,
} as const;
