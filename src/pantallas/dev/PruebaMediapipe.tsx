// ─────────────────────────────────────────────────────────────
// PruebaMediapipe.tsx — Página para probar la cámara y MediaPipe:
//   · cámara en vivo con los puntos de las manos, nariz y hombros
//   · si existe public/senas.json: qué letra cree la IA que estás haciendo
//     (en vivo) y prueba de seña completa de 3 s (DTW)
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import BarraParecido from '../../componentes/BarraParecido';
import VistaCamara from '../../componentes/VistaCamara';
import { DURACION_GRABACION_PALABRA, UMBRAL_PARECIDO } from '../../config';
import { clasificar, type Plantillas } from '../../ia/comparar';
import { normalizarCuadro } from '../../ia/normalizar';
import { cargarPlantillas } from '../../ia/plantillas';
import type { Coincidencia, CuadroNormal } from '../../ia/tipos';
import { useCamaraManos } from '../../ia/useCamaraManos';
import { useGrabacion } from '../../ia/useGrabacion';
import './dev.css';

const CUADROS_EN_VIVO = 8; // la letra en vivo se calcula con los últimos 8 cuadros

export default function PruebaMediapipe() {
  const [plantillas, setPlantillas] = useState<Plantillas | null | undefined>(undefined); // undefined = cargando
  const [letrasEnVivo, setLetrasEnVivo] = useState<Coincidencia[]>([]);
  const [resultadoPalabra, setResultadoPalabra] = useState<Coincidencia[] | null>(null);

  const ventana = useRef<CuadroNormal[]>([]);
  const grabacion = useGrabacion();

  const camara = useCamaraManos((deteccion, video) => {
    const normal = normalizarCuadro(deteccion.cuadro, video.videoWidth, video.videoHeight);
    ventana.current = [...ventana.current, normal].slice(-CUADROS_EN_VIVO);
    grabacion.agregarCuadro(deteccion.cuadro);
  });

  useEffect(() => {
    cargarPlantillas().then(setPlantillas);
  }, []);

  // Letra en vivo: 5 veces por segundo
  useEffect(() => {
    if (!plantillas || plantillas.letras.size === 0) return;
    const temporizador = setInterval(() => {
      setLetrasEnVivo(clasificar(plantillas, 'letra', ventana.current).slice(0, 3));
    }, 200);
    return () => clearInterval(temporizador);
  }, [plantillas]);

  const probarPalabra = async () => {
    if (!plantillas) return;
    setResultadoPalabra(null);
    const cuadros = await grabacion.grabar(DURACION_GRABACION_PALABRA);
    const { ancho, alto } = camara.tamanoVideo();
    const normales = cuadros.map((c) => normalizarCuadro(c, ancho, alto));
    setResultadoPalabra(clasificar(plantillas, 'palabra', normales));
  };

  const { info } = camara;
  const mejorPalabra = resultadoPalabra?.[0];

  return (
    <div className="dev-pagina">
      <div className="dev-titulo panel">
        <a className="dev-volver" href="#/dev">←</a>
        <h1>Prueba de MediaPipe</h1>
      </div>

      {/* ── Cámara ── */}
      <section className="dev-columna dev-columna--camara panel" style={{ left: 60 }}>
        <VistaCamara
          videoRef={camara.videoRef}
          canvasRef={camara.canvasRef}
          estado={camara.estado}
          error={camara.error}
          alComenzar={camara.comenzar}
        >
          {grabacion.fase === 'cuenta' && <div className="dev-cuenta">{grabacion.cuenta}</div>}
          {grabacion.fase === 'grabando' && (
            <div className="dev-grabando">
              <span>● Grabando</span>
              <div className="dev-grabando__barra" style={{ width: `${grabacion.progreso * 100}%` }} />
            </div>
          )}
        </VistaCamara>

        <div className="dev-fila">
          {camara.estado === 'activa' && (
            <button className="dev-boton dev-boton--amarillo" onClick={camara.pausar}>
              ❚❚ Pausa
            </button>
          )}
          {camara.estado === 'pausa' && (
            <button className="dev-boton dev-boton--verde" onClick={camara.reanudar}>
              ▶ Reanudar
            </button>
          )}
          <span className={`dev-chip ${info.manos > 0 ? 'dev-chip--ok' : ''}`}>✋ Manos: {info.manos}</span>
          <span className={`dev-chip ${info.nariz ? 'dev-chip--ok' : ''}`}>👃 Nariz {info.nariz ? '✓' : '✗'}</span>
          <span className={`dev-chip ${info.hombros ? 'dev-chip--ok' : ''}`}>
            Hombros {info.hombros ? '✓' : '✗'}
          </span>
          <span className="dev-chip">{info.cuadrosPorSegundo} cuadros/s</span>
        </div>
      </section>

      {/* ── Reconocimiento ── */}
      <section className="dev-columna panel" style={{ left: 1260, width: 600 }}>
        <h2>Reconocimiento</h2>

        {plantillas === undefined && <p className="dev-nota">Cargando senas.json…</p>}
        {plantillas === null && (
          <p className="dev-error">
            Todavía no hay <code>public/senas.json</code>. Graba las señas en{' '}
            <a href="/grabar.html">grabar.html</a>, descarga el archivo y ponlo en la carpeta <code>public/</code>.
          </p>
        )}

        {plantillas && (
          <>
            <h3>Letra en vivo</h3>
            {plantillas.letras.size === 0 ? (
              <p className="dev-nota">senas.json no tiene letras grabadas.</p>
            ) : (
              <div className="dev-barras">
                {letrasEnVivo.map((c, i) => (
                  <BarraParecido key={c.etiqueta} etiqueta={c.etiqueta} parecido={c.parecido} destacada={i === 0} />
                ))}
              </div>
            )}

            <h3>Seña completa (3 s)</h3>
            <button
              className="dev-boton dev-boton--azul"
              disabled={camara.estado !== 'activa' || grabacion.fase !== 'quieto' || plantillas.palabras.size === 0}
              onClick={probarPalabra}
            >
              Probar seña
            </button>
            {resultadoPalabra && (
              <>
                <div className="dev-barras">
                  {resultadoPalabra.map((c, i) => (
                    <BarraParecido key={c.etiqueta} etiqueta={c.etiqueta} parecido={c.parecido} destacada={i === 0} />
                  ))}
                </div>
                {mejorPalabra && (
                  <p className="dev-nota">
                    {mejorPalabra.parecido >= UMBRAL_PARECIDO
                      ? `Se parece más a ${mejorPalabra.etiqueta}.`
                      : 'Ninguna pasa el umbral: el juego diría «No reconocimos la seña».'}
                  </p>
                )}
              </>
            )}
          </>
        )}

        <p className="dev-nota dev-nota--abajo">
          Umbral actual: {Math.round(UMBRAL_PARECIDO * 100)} % (se cambia en <code>src/config.ts</code>)
        </p>
      </section>
    </div>
  );
}
