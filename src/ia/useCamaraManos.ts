// ─────────────────────────────────────────────────────────────
// useCamaraManos.ts — Prende la cámara, corre MediaPipe en cada cuadro
// y dibuja los puntos.
//
// Estados de la cámara (como en el prototipo):
//   'espera'   → todavía no se prende (botón «Comenzar»)
//   'cargando' → pidiendo permiso / cargando los modelos
//   'activa'   → captando
//   'pausa'    → imagen congelada, no se analiza
//   'error'    → no hay cámara o no dieron permiso
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react';
import { cargarDetectores, detectar, type Deteccion, type Detectores } from './detector';
import { dibujarDeteccion } from './dibujar';

export type EstadoCamara = 'espera' | 'cargando' | 'activa' | 'pausa' | 'error';

/** Resumen para mostrar en pantalla (se actualiza unas 4 veces por segundo). */
export interface InfoDeteccion {
  manos: number;
  nariz: boolean;
  hombros: boolean;
  cuadrosPorSegundo: number;
}

const INFO_VACIA: InfoDeteccion = { manos: 0, nariz: false, hombros: false, cuadrosPorSegundo: 0 };

export function useCamaraManos(alDetectar?: (deteccion: Deteccion, video: HTMLVideoElement) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [estado, setEstado] = useState<EstadoCamara>('espera');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<InfoDeteccion>(INFO_VACIA);

  // Valores que el ciclo de cada cuadro necesita sin volver a dibujar React
  const estadoRef = useRef<EstadoCamara>('espera');
  const detectoresRef = useRef<Detectores | null>(null);
  const flujoRef = useRef<MediaStream | null>(null);
  const alDetectarRef = useRef(alDetectar);
  alDetectarRef.current = alDetectar;

  const cambiarEstado = (nuevo: EstadoCamara) => {
    estadoRef.current = nuevo;
    setEstado(nuevo);
  };

  // Ciclo: analiza cada cuadro nuevo del video mientras la cámara esté activa.
  useEffect(() => {
    let animacion = 0;
    let tiempoVideoAnterior = -1;
    let cuadros = 0;
    let inicioConteo = performance.now();
    let ultimaDeteccion: Deteccion | null = null;

    const ciclo = () => {
      animacion = requestAnimationFrame(ciclo);
      const video = videoRef.current;
      const detectores = detectoresRef.current;
      if (estadoRef.current !== 'activa' || !video || !detectores || video.readyState < 2) return;
      if (video.currentTime === tiempoVideoAnterior) return; // todavía es el mismo cuadro
      tiempoVideoAnterior = video.currentTime;

      ultimaDeteccion = detectar(detectores, video);
      if (canvasRef.current) dibujarDeteccion(canvasRef.current, video, ultimaDeteccion);
      alDetectarRef.current?.(ultimaDeteccion, video);

      // Resumen para la pantalla, 4 veces por segundo
      cuadros++;
      const ahora = performance.now();
      if (ahora - inicioConteo >= 250) {
        const { cuadro } = ultimaDeteccion;
        setInfo({
          manos: (cuadro.derecha ? 1 : 0) + (cuadro.izquierda ? 1 : 0),
          nariz: cuadro.nariz !== null,
          hombros: cuadro.hombroDerecho !== null && cuadro.hombroIzquierdo !== null,
          cuadrosPorSegundo: Math.round((cuadros * 1000) / (ahora - inicioConteo)),
        });
        cuadros = 0;
        inicioConteo = ahora;
      }
    };
    animacion = requestAnimationFrame(ciclo);
    return () => cancelAnimationFrame(animacion);
  }, []);

  // Al salir de la pantalla se apaga la cámara.
  useEffect(() => () => flujoRef.current?.getTracks().forEach((pista) => pista.stop()), []);

  const comenzar = useCallback(async () => {
    if (estadoRef.current === 'activa' || estadoRef.current === 'cargando') return;
    cambiarEstado('cargando');
    setError(null);
    try {
      const [flujo, detectores] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        }),
        cargarDetectores(),
      ]);
      flujoRef.current = flujo;
      detectoresRef.current = detectores;
      const video = videoRef.current!;
      video.srcObject = flujo;
      await video.play();
      cambiarEstado('activa');
    } catch (e) {
      const nombre = (e as Error).name;
      setError(
        nombre === 'NotAllowedError'
          ? 'No hay permiso para usar la cámara. Actívalo en el candado de la barra de direcciones.'
          : nombre === 'NotFoundError'
            ? 'No se encontró ninguna cámara conectada.'
            : `No se pudo prender la cámara: ${(e as Error).message}`,
      );
      cambiarEstado('error');
    }
  }, []);

  const pausar = useCallback(() => {
    if (estadoRef.current !== 'activa') return;
    videoRef.current?.pause();
    cambiarEstado('pausa');
  }, []);

  const reanudar = useCallback(async () => {
    if (estadoRef.current !== 'pausa') return;
    await videoRef.current?.play();
    cambiarEstado('activa');
  }, []);

  /** Tamaño real del video (para normalizar los puntos). */
  const tamanoVideo = useCallback(
    () => ({ ancho: videoRef.current?.videoWidth || 1280, alto: videoRef.current?.videoHeight || 720 }),
    [],
  );

  return { videoRef, canvasRef, estado, error, info, comenzar, pausar, reanudar, tamanoVideo };
}
