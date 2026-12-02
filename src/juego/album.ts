// ─────────────────────────────────────────────────────────────
// album.ts — ¿Está abierto el álbum de sellos?
// El álbum se abre ENCIMA de la pantalla actual (mundos, mapa, recompensa…),
// así al cerrarlo se vuelve exactamente al mismo lugar y estado.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react';

let abierto = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export function abrirAlbum() {
  abierto = true;
  avisar();
}

export function cerrarAlbum() {
  abierto = false;
  avisar();
}

export function useAlbumAbierto() {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => abierto,
  );
}
