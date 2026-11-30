// ─────────────────────────────────────────────────────────────
// decor.ts — Imágenes decorativas de las pantallas (exportadas de Figma).
// Los nombres "adulto-a", "nino-b"… son ilustraciones de los zorros que
// aparecen en varias pantallas (en Figma son capas "Objeto"/"Fondo").
// ─────────────────────────────────────────────────────────────
const D = '/assets/decor';

export const DECOR = {
  // Zorro adulto
  adultoA: `${D}/adulto-a.png`, // 447×650 (modales, turno del niño)
  adultoB: `${D}/adulto-b.png`, // 385×588 (logros con monedas, mapa)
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
  moneda: '/assets/recompensas/moneda.png',
} as const;
