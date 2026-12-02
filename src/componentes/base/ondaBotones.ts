// ─────────────────────────────────────────────────────────────
// ondaBotones.ts — Al presionar cualquier botón aparece la "onda" naranja
// (los aros del botón verde seleccionado de Figma), para que el adulto y
// el niño vean que el toque funcionó.
// Se instala una sola vez (App.tsx) y sirve para todas las pantallas.
// ─────────────────────────────────────────────────────────────

/** Muestra la onda sobre un botón (también la usan los botones físicos del Arduino). */
export function ondaEn(boton: HTMLElement | null) {
  if (!boton || (boton as HTMLButtonElement).disabled) return;
  const caja = boton.getBoundingClientRect();
  if (caja.width === 0) return;
  // El lienzo 1920×1080 está escalado: el radio del botón se escala igual
  const escala = caja.width / (boton.offsetWidth || caja.width);
  const radio = parseFloat(getComputedStyle(boton).borderTopLeftRadius) || 0;

  const onda = document.createElement('span');
  onda.className = 'onda-boton';
  Object.assign(onda.style, {
    left: `${caja.left}px`,
    top: `${caja.top}px`,
    width: `${caja.width}px`,
    height: `${caja.height}px`,
    borderRadius: `${radio * escala}px`,
  });
  onda.style.setProperty('--aro', `${Math.max(4, 7 * escala)}px`);
  document.body.appendChild(onda);
  setTimeout(() => onda.remove(), 900);
}

export function instalarOndaBotones() {
  const alPresionar = (evento: PointerEvent) => ondaEn((evento.target as HTMLElement | null)?.closest?.('button') ?? null);

  document.addEventListener('pointerdown', alPresionar, true);
  return () => document.removeEventListener('pointerdown', alPresionar, true);
}
