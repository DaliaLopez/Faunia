// ─────────────────────────────────────────────────────────────
// capturas.ts — Fotos que se toman de la cámara durante el deletreo del
// adulto (una por letra). Se muestran después en "¡Excelente deletreo!".
// Solo viven en memoria (son imágenes pesadas para localStorage).
// ─────────────────────────────────────────────────────────────
const fotos = new Map<string, string[]>();

export const capturas = {
  guardar(animal: string, indice: number, foto: string) {
    const lista = fotos.get(animal) ?? [];
    lista[indice] = foto;
    fotos.set(animal, lista);
  },
  de(animal: string): string[] {
    return fotos.get(animal) ?? [];
  },
};

/** Toma una foto del video (en espejo, como se ve en pantalla) y la devuelve como imagen JPEG. */
export function fotoDelVideo(video: HTMLVideoElement | null, ancho = 260, alto = 300): string | undefined {
  if (!video || video.readyState < 2 || !video.videoWidth) return undefined;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) return undefined;
  // Recorte centrado con la proporción de la casilla
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const escala = Math.max(ancho / vw, alto / vh);
  const w = ancho / escala;
  const h = alto / escala;
  ctx.translate(ancho, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, ancho, alto);
  return lienzo.toDataURL('image/jpeg', 0.8);
}
