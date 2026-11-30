// ─────────────────────────────────────────────────────────────
// useGrabacion.ts — Graba los cuadros de la cámara durante unos segundos.
// Primero hace una cuenta regresiva (3, 2, 1) para que la persona se prepare.
// Guarda ~15 cuadros por segundo (suficiente y deja senas.json liviano).
// ─────────────────────────────────────────────────────────────
import { useCallback, useRef, useState } from 'react';
import type { CuadroCrudo } from './tipos';

export type FaseGrabacion = 'quieto' | 'cuenta' | 'grabando';

const MS_ENTRE_CUADROS = 66; // ≈ 15 cuadros por segundo

export function useGrabacion() {
  const [fase, setFase] = useState<FaseGrabacion>('quieto');
  const [cuenta, setCuenta] = useState(0); // 3, 2, 1…
  const [progreso, setProgreso] = useState(0); // 0 a 1 mientras graba

  const faseRef = useRef<FaseGrabacion>('quieto');
  const cuadrosRef = useRef<CuadroCrudo[]>([]);
  const ultimoRef = useRef(0);

  const cambiarFase = (nueva: FaseGrabacion) => {
    faseRef.current = nueva;
    setFase(nueva);
  };

  /** Llamarlo con cada cuadro detectado (solo guarda si está grabando). */
  const agregarCuadro = useCallback((cuadro: CuadroCrudo) => {
    if (faseRef.current !== 'grabando') return;
    const ahora = performance.now();
    if (ahora - ultimoRef.current < MS_ENTRE_CUADROS) return;
    ultimoRef.current = ahora;
    cuadrosRef.current.push(cuadro);
  }, []);

  /** Cuenta regresiva y graba durante `duracion` ms. Devuelve los cuadros grabados. */
  const grabar = useCallback(async (duracion: number, segundosCuenta = 3): Promise<CuadroCrudo[]> => {
    if (faseRef.current !== 'quieto') return [];
    const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

    cambiarFase('cuenta');
    for (let s = segundosCuenta; s > 0; s--) {
      setCuenta(s);
      await esperar(1000);
    }

    cuadrosRef.current = [];
    ultimoRef.current = 0;
    setProgreso(0);
    cambiarFase('grabando');
    const inicio = performance.now();
    while (performance.now() - inicio < duracion) {
      setProgreso((performance.now() - inicio) / duracion);
      await esperar(50);
    }
    setProgreso(1);
    cambiarFase('quieto');
    return cuadrosRef.current;
  }, []);

  return { fase, cuenta, progreso, agregarCuadro, grabar };
}
