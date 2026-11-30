// ─────────────────────────────────────────────────────────────
// useSenaAdulto.ts — Lógica del turno del adulto (deletreo y seña).
//
// Secuencia (exacta del documento):
//   inicio     → «Comenzar» prende la cámara
//   haz        → «Haz la letra señalada» / «Haz la seña». MediaPipe mira la
//                cámara todo el tiempo:
//                · LETRA: en cuanto el modelo reconoce la letra pedida (varios
//                  cuadros seguidos) se registra como reconocida. Si pasan
//                  TIEMPO_MAXIMO_LETRA ms con las manos a la vista y no la
//                  reconoce, se registra como NO reconocida.
//                · PALABRA: cuando aparecen las manos graba la seña completa
//                  (DTW necesita el movimiento) y la compara al terminar.
//   registrada → «¡Seña registrada!» (la imagen de la cámara queda quieta)
//   revisa     → ~2 s después, lo que dijo el modelo: «¡Muy bien! El niño
//                revisará tu seña» o «No reconocimos la seña ¡El niño la revisará!»
//   decide     → «Pulsa «Bien» o «Repetir»» (si la IA no la reconoció)
//   aprobada   → «¡Se aprobó tu seña!» → siguiente letra
//   repetir    → botón «Repite la seña» → vuelve a «haz»
//   pista      → «Observa la pista» → botón «¡Estoy listo!» → «haz»
//   completa   → «Continuar»
// La IA solo orienta: quien aprueba es el niño (botones en pantalla o
// botones físicos del Arduino, que solo cuentan cuando están habilitados).
//
// Atajos de desarrollo (sin cámara): Enter = seña reconocida,
// Shift+Enter = no reconocida.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react';
import { CUADROS_SEGUIDOS_LETRA, DURACION_GRABACION_PALABRA, TIEMPO_MAXIMO_LETRA } from '../../config';
import { arduino } from '../../hardware/arduino';
import { useBotonesFisicos } from '../../hardware/useArduino';
import { evaluarSena, type Plantillas } from '../../ia/comparar';
import { normalizarCuadro, tieneManos } from '../../ia/normalizar';
import { cargarDetectores } from '../../ia/detector';
import { cargarPlantillas } from '../../ia/plantillas';
import type { CuadroNormal, TipoSena } from '../../ia/tipos';
import { useCamaraManos } from '../../ia/useCamaraManos';
import { useGrabacion } from '../../ia/useGrabacion';
import { fotoDelVideo } from '../../juego/capturas';

export type FaseAdulto = 'inicio' | 'haz' | 'registrada' | 'revisa' | 'decide' | 'aprobada' | 'repetir' | 'pista' | 'listo' | 'completa';

/** Cuadros seguidos con manos antes de empezar a grabar (~0,4 s) */
const CUADROS_PARA_EMPEZAR = 8;
const MS_REGISTRADA = 2000; // «¡Seña registrada!» → resultado
/** Cuadros recientes con manos que se comparan en vivo (letras) */
const VENTANA_LETRA = 6;
const MS_REVISA = 2600;
const MS_APROBADA = 1800;
const MS_PISTA = 3500;

export function useSenaAdulto({ tipo, etiquetas, alTerminar }: { tipo: TipoSena; etiquetas: string[]; alTerminar?: (fotos: string[]) => void }) {
  const [fase, setFase] = useState<FaseAdulto>('inicio');
  const [indice, setIndice] = useState(0);
  const [reconocida, setReconocida] = useState(false);
  const [fotos, setFotos] = useState<string[]>([]);
  const [plantillas, setPlantillas] = useState<Plantillas | null>(null);

  const faseRef = useRef(fase);
  faseRef.current = fase;
  const manosSeguidas = useRef(0);
  const grabando = useRef(false);
  // Letras en vivo
  const ventana = useRef<CuadroNormal[]>([]);
  const aciertosSeguidos = useRef(0);
  const inicioManos = useRef<number | null>(null);

  const grabacion = useGrabacion();
  const camara = useCamaraManos((deteccion, video) => {
    grabacion.agregarCuadro(deteccion.cuadro);
    const hayManos = tieneManos(deteccion.cuadro);
    manosSeguidas.current = hayManos ? manosSeguidas.current + 1 : 0;
    if (faseRef.current !== 'haz') return;

    if (tipo === 'palabra') {
      if (!grabando.current && manosSeguidas.current >= CUADROS_PARA_EMPEZAR) void grabar();
      return;
    }

    // ── Letra: comparar en vivo con el modelo ──
    if (!hayManos) {
      aciertosSeguidos.current = 0;
      return;
    }
    inicioManos.current ??= performance.now();
    ventana.current = [...ventana.current, normalizarCuadro(deteccion.cuadro, video.videoWidth, video.videoHeight)].slice(-VENTANA_LETRA);
    const evaluacion = plantillas ? evaluarSena(plantillas, 'letra', etiqueta, ventana.current) : null;
    aciertosSeguidos.current = evaluacion?.reconocida ? aciertosSeguidos.current + 1 : 0;
    if (aciertosSeguidos.current >= CUADROS_SEGUIDOS_LETRA) registrar(true);
    else if (performance.now() - inicioManos.current > TIEMPO_MAXIMO_LETRA) registrar(false);
  });

  useEffect(() => {
    cargarPlantillas().then(setPlantillas);
    // Se cargan los modelos de MediaPipe desde ya (mientras leen la pantalla),
    // así al presionar «Comenzar» la cámara empieza a reconocer enseguida.
    void cargarDetectores().catch(() => {});
  }, []);

  const etiqueta = etiquetas[Math.min(indice, etiquetas.length - 1)];

  /** Resultado de la IA (o del atajo de teclado): congela la cámara y guarda la foto */
  const registrar = useCallback(
    (esReconocida: boolean) => {
      if (faseRef.current !== 'haz') return;
      faseRef.current = 'registrada';
      const foto = fotoDelVideo(camara.videoRef.current);
      if (foto) setFotos((anteriores) => Object.assign([...anteriores], { [indice]: foto }));
      setReconocida(esReconocida);
      camara.pausar();
      setFase('registrada');
    },
    [camara, indice],
  );

  const grabar = async () => {
    grabando.current = true;
    const cuadros = await grabacion.grabar(DURACION_GRABACION_PALABRA, 0);
    grabando.current = false;
    if (faseRef.current !== 'haz') return;
    const { ancho, alto } = camara.tamanoVideo();
    const normales = cuadros.map((c) => normalizarCuadro(c, ancho, alto));
    const evaluacion = plantillas ? evaluarSena(plantillas, 'palabra', etiqueta, normales) : null;
    registrar(evaluacion?.reconocida ?? false);
  };

  // Avance automático entre mensajes
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (fase === 'registrada') {
      t = setTimeout(() => {
        arduino.enviar(reconocida ? 'BIEN' : 'MAL');
        setFase('revisa');
      }, MS_REGISTRADA);
    }
    if (fase === 'revisa' && !reconocida) t = setTimeout(() => setFase('decide'), MS_REVISA);
    if (fase === 'aprobada') {
      t = setTimeout(() => {
        if (indice + 1 < etiquetas.length) {
          setIndice(indice + 1);
          irAHaz();
        } else {
          setFase('completa');
          arduino.enviar('APAGAR');
        }
      }, MS_APROBADA);
    }
    if (fase === 'pista') t = setTimeout(() => setFase('listo'), MS_PISTA);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  useEffect(() => {
    if (fase === 'completa') alTerminar?.(fotos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  const irAHaz = () => {
    manosSeguidas.current = 0;
    ventana.current = [];
    aciertosSeguidos.current = 0;
    inicioManos.current = null;
    void camara.reanudar();
    setFase('haz');
  };

  // ── Acciones ──
  const comenzar = () => {
    void camara.comenzar();
    setFase('haz');
  };
  const puedeValidar = fase === 'revisa' || fase === 'decide';
  const aprobar = () => {
    if (!puedeValidar) return;
    arduino.enviar('BIEN');
    setFase('aprobada');
  };
  const repetir = () => {
    if (!puedeValidar) return;
    arduino.enviar('REPETIR');
    setFase('repetir');
  };
  const pedirPista = () => {
    if (fase !== 'haz') return;
    arduino.enviar('PISTA');
    setFase('pista');
  };
  const listo = () => irAHaz();

  // Botones físicos: solo cuando la pantalla los habilita
  useBotonesFisicos({
    correcto: { habilitado: puedeValidar, alPulsar: aprobar },
    repetir: { habilitado: puedeValidar, alPulsar: repetir },
    pista: { habilitado: fase === 'haz', alPulsar: pedirPista },
  });

  // Atajos de desarrollo
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || faseRef.current !== 'haz' || grabando.current) return;
      e.preventDefault();
      registrar(!e.shiftKey);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [registrar]);

  return {
    fase,
    indice,
    etiqueta,
    reconocida,
    fotos,
    camara,
    grabacion,
    puedeValidar,
    acciones: { comenzar, aprobar, repetir, pedirPista, listo, otraVez: irAHaz },
  };
}
