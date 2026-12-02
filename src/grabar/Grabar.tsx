// ─────────────────────────────────────────────────────────────
// Grabar.tsx — grabar.html: herramienta interna para grabar las señas modelo.
//
// Cómo se usa:
//   1. Prender la cámara («Comenzar»).
//   2. Elegir una etiqueta (letra V, A… o palabra VACA, PATO…).
//   3. «Grabar ejemplo»: cuenta 3, 2, 1 y graba 2 s (letras) o 3 s (palabras).
//      Conviene grabar 5 o más ejemplos por etiqueta, con personas distintas.
//   4. «Probar»: hace la seña y muestra el % de parecido, para calibrar el
//      umbral (UMBRAL_PARECIDO en src/config.ts). Las letras muestran el % en vivo.
//   5. «Descargar senas.json» y poner el archivo en la carpeta public/.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import BarraParecido from '../componentes/BarraParecido';
import VistaCamara from '../componentes/VistaCamara';
import {
  DURACION_GRABACION_LETRA,
  DURACION_GRABACION_PALABRA,
  ETIQUETAS_LETRAS,
  ETIQUETAS_PALABRAS,
  RUTA_GUARDAR_SENAS,
  UMBRAL_PARECIDO,
} from '../config';
import { rutaVideoSena } from '../data/letras';
import { clasificar, evaluarSena, prepararPlantillas, type Evaluacion } from '../ia/comparar';
import { plantillaDesdeVideo, plantillasDesdeDataset, plantillasDesdeFotos } from '../ia/importar';
import { normalizarCuadro, tieneManos } from '../ia/normalizar';
import { esArchivoSenas } from '../ia/plantillas';
import type { ArchivoSenas, Coincidencia, CuadroNormal, Ejemplo, OrigenEjemplo, TipoSena } from '../ia/tipos';
import { useCamaraManos } from '../ia/useCamaraManos';
import { useGrabacion } from '../ia/useGrabacion';
import {
  guardarBase,
  guardarEjemplos,
  guardarEtiquetasExtra,
  leerBase,
  leerEjemplos,
  leerEtiquetasExtra,
  type EtiquetaExtra,
} from './almacen';

const CUADROS_EN_VIVO = 8;

interface Seleccion {
  tipo: TipoSena;
  etiqueta: string;
}

interface ResultadoPrueba extends Evaluacion {
  ranking: Coincidencia[]; // con todas las del mismo tipo
}

/** "Firma" de una lista de ejemplos (sus ids), para saber si cambió desde el último guardado. */
const firmaDe = (lista: Ejemplo[]) => lista.map((e) => e.id).join(',');

/** Lo que diría el juego después de que la IA evalúa (mismos textos del prototipo). */
function textoJuego(evaluacion: Evaluacion, etiqueta: string) {
  if (evaluacion.reconocida) return 'El juego diría: «¡Muy bien! El niño revisará tu seña»';
  const motivo =
    evaluacion.parecido >= UMBRAL_PARECIDO && evaluacion.mejor
      ? ` (pasa el umbral, pero se parece más a ${evaluacion.mejor.etiqueta} que a ${etiqueta})`
      : '';
  return `El juego diría: «No reconocimos la seña. ¡El niño la revisará!»${motivo}`;
}

const NOMBRE_ORIGEN: Record<OrigenEjemplo, string> = {
  camara: '🎥 cámara',
  foto: '📷 foto',
  video: '🎬 video',
};

export default function Grabar() {
  const [ejemplos, setEjemplos] = useState<Ejemplo[]>([]);
  const [listo, setListo] = useState(false); // ya se decidió de dónde salen los ejemplos
  const [recuperables, setRecuperables] = useState<Ejemplo[]>([]); // grabaciones viejas del navegador
  // El respaldo del navegador se lee UNA vez, antes de que se escriba nada (en desarrollo
  // React ejecuta dos veces el efecto de abajo y la segunda vez ya vería la base nueva).
  const [respaldo] = useState(() => ({ ejemplos: leerEjemplos() ?? [], base: leerBase() }));
  const [extras, setExtras] = useState<EtiquetaExtra[]>(leerEtiquetasExtra);
  const [seleccion, setSeleccion] = useState<Seleccion>({ tipo: 'letra', etiqueta: ETIQUETAS_LETRAS[0] });
  const [aviso, setAviso] = useState<{ texto: string; tipo: 'ok' | 'error' } | null>(null);
  const [enProyecto, setEnProyecto] = useState<string | null>(null); // firma de lo que hay en public/senas.json
  const [guardando, setGuardando] = useState(false);
  const [importando, setImportando] = useState<string | null>(null); // texto de avance mientras analiza archivos
  const [resultadoImportar, setResultadoImportar] = useState<{ texto: string; tipo: 'ok' | 'error' }[]>([]);
  const [prueba, setPrueba] = useState<ResultadoPrueba | null>(null);
  const [enVivo, setEnVivo] = useState<Evaluacion | null>(null);
  const [nuevaEtiqueta, setNuevaEtiqueta] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState<TipoSena>('letra');

  const ventana = useRef<CuadroNormal[]>([]);
  const grabacion = useGrabacion();
  const camara = useCamaraManos((deteccion, video) => {
    const normal = normalizarCuadro(deteccion.cuadro, video.videoWidth, video.videoHeight);
    ventana.current = [...ventana.current, normal].slice(-CUADROS_EN_VIVO);
    grabacion.agregarCuadro(deteccion.cuadro);
  });

  const plantillas = useMemo(() => prepararPlantillas(ejemplos), [ejemplos]);

  // Al abrir: ¿se sigue con lo del navegador o con public/senas.json?
  //  · Lo del navegador, solo si parte de ESTE mismo senas.json (trabajo sin guardar).
  //  · Si senas.json cambió después (otro computador, otra persona, un arreglo…),
  //    se usa senas.json. Las grabaciones de cámara del navegador que no estén
  //    ahí se ofrecen para recuperarlas (no se pierden ni se mezclan solas).
  useEffect(() => {
    const local = respaldo.ejemplos;
    fetch('/senas.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((datos) => {
        if (!esArchivoSenas(datos)) {
          setEnProyecto(firmaDe([]));
          setEjemplos(local);
          return;
        }
        setEnProyecto(firmaDe(datos.ejemplos));
        if (local.length > 0 && respaldo.base === datos.creado) {
          setEjemplos(local);
          return;
        }
        guardarBase(datos.creado);
        setEjemplos(datos.ejemplos);
        const enArchivo = new Set(datos.ejemplos.map((e) => e.id));
        setRecuperables(local.filter((e) => (e.origen ?? 'camara') === 'camara' && !enArchivo.has(e.id)));
        setAviso({ texto: `Se cargaron ${datos.ejemplos.length} ejemplos de public/senas.json`, tipo: 'ok' });
      })
      .finally(() => setListo(true));
  }, []); // solo al abrir la página

  const hayCambiosSinGuardar = enProyecto !== null && enProyecto !== firmaDe(ejemplos);

  // Respaldo automático en el navegador (no antes de cargar: se borraría el respaldo)
  useEffect(() => {
    if (listo && !guardarEjemplos(ejemplos)) {
      setAviso({ texto: 'No se pudo guardar el respaldo en el navegador. ¡Descarga senas.json para no perder nada!', tipo: 'error' });
    }
  }, [ejemplos, listo]);
  useEffect(() => {
    guardarEtiquetasExtra(extras);
  }, [extras]);

  // % en vivo de la letra seleccionada (5 veces por segundo)
  useEffect(() => {
    if (seleccion.tipo !== 'letra') {
      setEnVivo(null);
      return;
    }
    const temporizador = setInterval(() => {
      if (camara.estado !== 'activa') return;
      setEnVivo(evaluarSena(plantillas, 'letra', seleccion.etiqueta, ventana.current));
    }, 200);
    return () => clearInterval(temporizador);
  }, [seleccion, plantillas, camara.estado]);

  // ───────────── Etiquetas ─────────────

  const etiquetasDe = (tipo: TipoSena) => {
    const base = tipo === 'letra' ? ETIQUETAS_LETRAS : ETIQUETAS_PALABRAS;
    const otras = [
      ...extras.filter((e) => e.tipo === tipo).map((e) => e.etiqueta),
      ...ejemplos.filter((e) => e.tipo === tipo).map((e) => e.etiqueta),
    ];
    return [...new Set([...base, ...otras])];
  };

  const cuantos = (tipo: TipoSena, etiqueta: string) =>
    ejemplos.filter((e) => e.tipo === tipo && e.etiqueta === etiqueta).length;

  const agregarEtiqueta = () => {
    const etiqueta = nuevaEtiqueta.trim().toUpperCase();
    if (!etiqueta) return;
    if (!etiquetasDe(nuevoTipo).includes(etiqueta)) setExtras([...extras, { tipo: nuevoTipo, etiqueta }]);
    setSeleccion({ tipo: nuevoTipo, etiqueta });
    setNuevaEtiqueta('');
  };

  const elegir = (tipo: TipoSena, etiqueta: string) => {
    setSeleccion({ tipo, etiqueta });
    setPrueba(null);
  };

  // ───────────── Grabar y probar ─────────────

  const duracion = seleccion.tipo === 'letra' ? DURACION_GRABACION_LETRA : DURACION_GRABACION_PALABRA;
  const ocupado = camara.estado !== 'activa' || grabacion.fase !== 'quieto';

  const grabarEjemplo = async () => {
    setAviso(null);
    setPrueba(null);
    const cuadros = await grabacion.grabar(duracion);
    const conManos = cuadros.filter(tieneManos).length;
    if (cuadros.length === 0 || conManos < cuadros.length * 0.3) {
      setAviso({ texto: 'Casi no se vieron las manos. Acércate o mejora la luz e inténtalo otra vez.', tipo: 'error' });
      return;
    }
    const { ancho, alto } = camara.tamanoVideo();
    const nuevo: Ejemplo = {
      id: crypto.randomUUID(),
      tipo: seleccion.tipo,
      etiqueta: seleccion.etiqueta,
      origen: 'camara',
      fecha: new Date().toISOString(),
      ancho,
      alto,
      cuadros,
    };
    setEjemplos((anteriores) => [...anteriores, nuevo]);
    setAviso({ texto: `✓ Ejemplo de ${seleccion.etiqueta} guardado (${cuadros.length} cuadros)`, tipo: 'ok' });
  };

  const probar = async () => {
    setAviso(null);
    setPrueba(null);
    const cuadros = await grabacion.grabar(duracion);
    const { ancho, alto } = camara.tamanoVideo();
    const normales = cuadros.map((c) => normalizarCuadro(c, ancho, alto));
    setPrueba({
      ...evaluarSena(plantillas, seleccion.tipo, seleccion.etiqueta, normales),
      ranking: clasificar(plantillas, seleccion.tipo, normales),
    });
  };

  // ───────────── Plantillas desde fotos y videos ─────────────

  /** Reemplaza los ejemplos importados antes desde el mismo archivo (para no duplicarlos). */
  const agregarImportados = (nuevos: Ejemplo[]) => {
    const archivos = new Set(nuevos.map((e) => `${e.origen}:${e.archivo}`));
    setEjemplos((anteriores) => [
      ...anteriores.filter((e) => !archivos.has(`${e.origen}:${e.archivo}`)),
      ...nuevos,
    ]);
  };

  const importarFotos = async () => {
    setResultadoImportar([]);
    setImportando('Cargando MediaPipe…'); // desde ya, para que no se pueda pulsar dos veces
    try {
      const { ejemplos: nuevos, sinMano } = await plantillasDesdeFotos(setImportando);
      agregarImportados(nuevos);
      setResultadoImportar([
        { texto: `✓ ${nuevos.length} fotos convertidas en plantillas de letras`, tipo: 'ok' },
        ...(sinMano.length > 0
          ? [{ texto: `No se encontró la mano en: ${sinMano.join(', ')}`, tipo: 'error' as const }]
          : []),
      ]);
    } catch (e) {
      setResultadoImportar([{ texto: `Error: ${(e as Error).message}`, tipo: 'error' }]);
    }
    setImportando(null);
  };

  /**
   * Procesa la carpeta «Abecedario Faunia» (preparada con `npm run dataset`).
   *  · Reemplaza lo que se haya procesado antes de esa carpeta (no duplica).
   *  · Todo lo demás se conserva, también las grabaciones de cámara de G, J, Ñ,
   *    S, X y Z: medido el 2026-12-01, con solo los videos del iPhone esas letras
   *    hechas frente a la cámara no se reconocían (0 de 16; con ambos, 11 de 16).
   */
  const importarDataset = async () => {
    setResultadoImportar([]);
    setImportando('Cargando MediaPipe…');
    try {
      const r = await plantillasDesdeDataset(setImportando);
      setEjemplos((anteriores) => [...anteriores.filter((e) => !e.archivo?.startsWith('dataset/')), ...r.ejemplos]);
      const porTipo = (t: string) => r.ejemplos.filter((e) => e.tipo === t).length;
      setResultadoImportar([
        { texto: `✓ ${r.ejemplos.length} plantillas nuevas: ${porTipo('letra')} de letras y ${porTipo('palabra')} de animales`, tipo: 'ok' },
        ...(r.sinMano.length ? [{ texto: `Sin mano visible (${r.sinMano.length}): ${r.sinMano.join(', ')}`, tipo: 'error' as const }] : []),
        ...r.errores.map((texto) => ({ texto, tipo: 'error' as const })),
        ...(r.pendientes ? [{ texto: `${r.pendientes} archivos sin procesar (fotos HEIC / videos HEVC del iPhone): ver la consola de npm run dataset`, tipo: 'error' as const }] : []),
        { texto: 'Pulsa «Guardar en el proyecto» para que el juego los use.', tipo: 'ok' },
      ]);
    } catch (e) {
      setResultadoImportar([{ texto: `Error: ${(e as Error).message}`, tipo: 'error' }]);
    }
    setImportando(null);
  };

  /** Busca en public/videos/senas/ un video por cada palabra (vaca.mp4, pato.mp4…). */
  const importarVideos = async () => {
    setResultadoImportar([]);
    setImportando('Cargando MediaPipe…');
    const mensajes: { texto: string; tipo: 'ok' | 'error' }[] = [];
    const nuevos: Ejemplo[] = [];
    for (const palabra of etiquetasDe('palabra')) {
      const ruta = rutaVideoSena(palabra);
      try {
        const ejemplo = await plantillaDesdeVideo(ruta, palabra, undefined, setImportando);
        nuevos.push(ejemplo);
        mensajes.push({ texto: `✓ ${palabra}: ${ejemplo.cuadros.length} cuadros`, tipo: 'ok' });
      } catch (e) {
        mensajes.push({ texto: `${palabra}: ${ruta} ${(e as Error).message}`, tipo: 'error' });
      }
    }
    agregarImportados(nuevos);
    setResultadoImportar(mensajes);
    setImportando(null);
  };

  /** Usa un video elegido del computador para la palabra seleccionada. */
  const importarVideoArchivo = async (archivo: File | undefined) => {
    if (!archivo) return;
    setResultadoImportar([]);
    setImportando('Cargando MediaPipe…');
    const url = URL.createObjectURL(archivo);
    try {
      const ejemplo = await plantillaDesdeVideo(url, seleccion.etiqueta, archivo.name, setImportando);
      agregarImportados([ejemplo]);
      setResultadoImportar([{ texto: `✓ ${seleccion.etiqueta}: ${ejemplo.cuadros.length} cuadros de ${archivo.name}`, tipo: 'ok' }]);
    } catch (e) {
      setResultadoImportar([{ texto: `${archivo.name}: ${(e as Error).message}`, tipo: 'error' }]);
    }
    URL.revokeObjectURL(url);
    setImportando(null);
  };

  // ───────────── Ejemplos y archivo ─────────────

  const ejemplosSeleccion = ejemplos.filter((e) => e.tipo === seleccion.tipo && e.etiqueta === seleccion.etiqueta);

  const borrarEjemplo = (id: string) => setEjemplos((anteriores) => anteriores.filter((e) => e.id !== id));

  const borrarEtiqueta = () => {
    if (!confirm(`¿Borrar los ${ejemplosSeleccion.length} ejemplos de ${seleccion.etiqueta}?`)) return;
    setEjemplos((anteriores) =>
      anteriores.filter((e) => !(e.tipo === seleccion.tipo && e.etiqueta === seleccion.etiqueta)),
    );
  };

  const borrarTodo = () => {
    if (!confirm(`¿Borrar TODOS los ${ejemplos.length} ejemplos? (Descarga senas.json antes si los quieres guardar)`)) return;
    setEjemplos([]);
  };

  /** Escribe public/senas.json directamente (solo funciona con `npm run dev`). */
  const guardarEnProyecto = async () => {
    setGuardando(true);
    const archivo: ArchivoSenas = { version: 1, creado: new Date().toISOString(), ejemplos };
    try {
      const respuesta = await fetch(RUTA_GUARDAR_SENAS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Faunia': 'grabar' },
        body: JSON.stringify(archivo),
      });
      if (respuesta.status === 404) throw new Error('solo funciona con «npm run dev». Usa «Descargar senas.json».');
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error ?? `error ${respuesta.status}`);
      setEnProyecto(firmaDe(ejemplos));
      guardarBase(archivo.creado);
      setRecuperables([]);
      setAviso({ texto: `✓ Guardado en public/senas.json (${datos.ejemplos} ejemplos). Recarga el juego para usarlo.`, tipo: 'ok' });
    } catch (e) {
      setAviso({ texto: `No se pudo guardar en el proyecto: ${(e as Error).message}`, tipo: 'error' });
    }
    setGuardando(false);
  };

  const descargar = () => {
    const archivo: ArchivoSenas = { version: 1, creado: new Date().toISOString(), ejemplos };
    const url = URL.createObjectURL(new Blob([JSON.stringify(archivo)], { type: 'application/json' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'senas.json';
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const cargar = async (archivo: File | undefined) => {
    if (!archivo) return;
    try {
      const datos: unknown = JSON.parse(await archivo.text());
      if (!esArchivoSenas(datos)) throw new Error('no tiene la forma de senas.json');
      const reemplazar =
        ejemplos.length === 0 ||
        confirm(`El archivo tiene ${datos.ejemplos.length} ejemplos.\nAceptar = REEMPLAZAR los actuales · Cancelar = AGREGARLOS`);
      if (reemplazar) {
        setEjemplos(datos.ejemplos);
        setAviso({ texto: `✓ Se cargaron ${datos.ejemplos.length} ejemplos`, tipo: 'ok' });
      } else {
        // Agregar sin duplicar: el archivo de otro computador trae también los que ya teníamos
        const ya = new Set(ejemplos.map((e) => e.id));
        const nuevos = datos.ejemplos.filter((e) => !ya.has(e.id));
        setEjemplos([...ejemplos, ...nuevos]);
        setAviso({ texto: `✓ Se agregaron ${nuevos.length} ejemplos nuevos (${datos.ejemplos.length - nuevos.length} ya estaban)`, tipo: 'ok' });
      }
    } catch (e) {
      setAviso({ texto: `No se pudo leer el archivo: ${(e as Error).message}`, tipo: 'error' });
    }
  };

  // ───────────── Pantalla ─────────────

  return (
    <div className="grabar">
      <header className="grabar__cabeza">
        <h1>Faunia · Grabar señas</h1>
        <a href="/#/">← Volver al menú</a>
      </header>

      <main className="grabar__cuerpo">
        {/* ── Cámara ── */}
        <section className="grabar__camara">
          <VistaCamara
            videoRef={camara.videoRef}
            canvasRef={camara.canvasRef}
            estado={camara.estado}
            error={camara.error}
            alComenzar={camara.comenzar}
          >
            {grabacion.fase === 'cuenta' && <div className="grabar__cuenta">{grabacion.cuenta}</div>}
            {grabacion.fase === 'grabando' && (
              <div className="grabar__grabando">
                <span>● Grabando {seleccion.etiqueta}</span>
                <div className="grabar__grabando-barra" style={{ width: `${grabacion.progreso * 100}%` }} />
              </div>
            )}
          </VistaCamara>

          <div className="grabar__fila">
            {camara.estado === 'activa' && (
              <button className="grabar__boton grabar__boton--amarillo" onClick={camara.pausar}>❚❚ Pausa</button>
            )}
            {camara.estado === 'pausa' && (
              <button className="grabar__boton grabar__boton--verde" onClick={camara.reanudar}>▶ Reanudar</button>
            )}
            <span className={`grabar__chip ${camara.info.manos > 0 ? 'grabar__chip--ok' : ''}`}>✋ Manos: {camara.info.manos}</span>
            <span className={`grabar__chip ${camara.info.nariz ? 'grabar__chip--ok' : ''}`}>Nariz {camara.info.nariz ? '✓' : '✗'}</span>
            <span className={`grabar__chip ${camara.info.hombros ? 'grabar__chip--ok' : ''}`}>Hombros {camara.info.hombros ? '✓' : '✗'}</span>
            <span className="grabar__chip">{camara.info.cuadrosPorSegundo} cuadros/s</span>
          </div>

          {enVivo && (
            <div className="grabar__tarjeta">
              <h3>En vivo · ¿se parece a {seleccion.etiqueta}?</h3>
              {cuantos('letra', seleccion.etiqueta) === 0 ? (
                <p className="grabar__nota">Graba al menos un ejemplo de {seleccion.etiqueta} para ver el % en vivo.</p>
              ) : (
                <>
                  <BarraParecido etiqueta={seleccion.etiqueta} parecido={enVivo.parecido} destacada />
                  {enVivo.mejor && (
                    <p className="grabar__nota">
                      La letra más parecida ahora: <strong>{enVivo.mejor.etiqueta}</strong> ({Math.round(enVivo.mejor.parecido * 100)} %)
                    </p>
                  )}
                  <p className={`grabar__aviso grabar__aviso--${enVivo.reconocida ? 'ok' : 'error'} grabar__aviso--lista`}>
                    {textoJuego(enVivo, seleccion.etiqueta)}
                  </p>
                </>
              )}
            </div>
          )}
        </section>

        {/* ── Panel derecho ── */}
        <aside className="grabar__panel">
          <div className="grabar__tarjeta">
            {(['letra', 'palabra'] as const).map((tipo) => (
              <div key={tipo}>
                <h3>{tipo === 'letra' ? 'Letras (deletreo)' : 'Palabras (seña completa)'}</h3>
                <div className="grabar__etiquetas">
                  {etiquetasDe(tipo).map((etiqueta) => (
                    <button
                      key={etiqueta}
                      className={`grabar__etiqueta ${seleccion.tipo === tipo && seleccion.etiqueta === etiqueta ? 'grabar__etiqueta--elegida' : ''}`}
                      onClick={() => elegir(tipo, etiqueta)}
                    >
                      {etiqueta}
                      <span className={`grabar__cuenta-ejemplos ${cuantos(tipo, etiqueta) >= 5 ? 'grabar__cuenta-ejemplos--ok' : ''}`}>
                        {cuantos(tipo, etiqueta)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <form
              className="grabar__agregar"
              onSubmit={(e) => {
                e.preventDefault();
                agregarEtiqueta();
              }}
            >
              <input value={nuevaEtiqueta} onChange={(e) => setNuevaEtiqueta(e.target.value)} placeholder="Nueva etiqueta" maxLength={20} />
              <select value={nuevoTipo} onChange={(e) => setNuevoTipo(e.target.value as TipoSena)}>
                <option value="letra">Letra</option>
                <option value="palabra">Palabra</option>
              </select>
              <button className="grabar__boton grabar__boton--crema" type="submit">+ Agregar</button>
            </form>
          </div>

          <div className="grabar__tarjeta grabar__tarjeta--seleccion">
            <div className="grabar__seleccion">
              <span className="grabar__seleccion-letra">{seleccion.etiqueta}</span>
              <span className="grabar__nota">
                {seleccion.tipo === 'letra' ? 'Letra' : 'Palabra'} · se graba {duracion / 1000} s · {ejemplosSeleccion.length} ejemplos
              </span>
            </div>
            <div className="grabar__fila">
              <button className="grabar__boton grabar__boton--rojo" disabled={ocupado} onClick={grabarEjemplo}>● Grabar ejemplo</button>
              <button
                className="grabar__boton grabar__boton--azul"
                disabled={ocupado || ejemplosSeleccion.length === 0}
                onClick={probar}
              >
                Probar
              </button>
              {seleccion.tipo === 'palabra' && (
                <label className={`grabar__boton grabar__boton--crema ${importando ? 'grabar__boton--apagado' : ''}`}>
                  🎬 Usar un video
                  <input
                    type="file"
                    accept="video/*"
                    hidden
                    disabled={importando !== null}
                    onChange={(e) => {
                      importarVideoArchivo(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
            </div>
            {aviso && <p className={`grabar__aviso grabar__aviso--${aviso.tipo}`}>{aviso.texto}</p>}
            {prueba && (
              <div className="grabar__prueba">
                <BarraParecido etiqueta={seleccion.etiqueta} parecido={prueba.parecido} destacada />
                <p className={`grabar__aviso grabar__aviso--${prueba.reconocida ? 'ok' : 'error'} grabar__aviso--lista`}>
                  {textoJuego(prueba, seleccion.etiqueta)}
                </p>
                <details>
                  <summary>Comparación con las demás</summary>
                  {prueba.ranking.map((c) => (
                    <BarraParecido key={c.etiqueta} etiqueta={c.etiqueta} parecido={c.parecido} />
                  ))}
                </details>
              </div>
            )}
          </div>

          <div className="grabar__tarjeta">
            <div className="grabar__fila grabar__fila--separada">
              <h3>Ejemplos de {seleccion.etiqueta}</h3>
              {ejemplosSeleccion.length > 0 && (
                <button className="grabar__boton grabar__boton--gris grabar__boton--pequeno" onClick={borrarEtiqueta}>Borrar todos</button>
              )}
            </div>
            {ejemplosSeleccion.length === 0 ? (
              <p className="grabar__nota">Todavía no hay ejemplos. Graba 5 o más, ojalá con personas distintas.</p>
            ) : (
              <ol className="grabar__lista">
                {ejemplosSeleccion.map((ejemplo, i) => {
                  const conManos = ejemplo.cuadros.filter(tieneManos).length;
                  return (
                    <li key={ejemplo.id}>
                      <span>
                        Ejemplo {i + 1} · {NOMBRE_ORIGEN[ejemplo.origen ?? 'camara']}
                        {ejemplo.archivo && ` (${ejemplo.archivo})`} · {ejemplo.cuadros.length} cuadros · manos en{' '}
                        {Math.round((conManos / ejemplo.cuadros.length) * 100)} %
                      </span>
                      <button className="grabar__quitar" onClick={() => borrarEjemplo(ejemplo.id)} title="Borrar este ejemplo">✕</button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="grabar__tarjeta">
            <h3>Plantillas desde archivos</h3>
            <div className="grabar__fila">
              <button className="grabar__boton grabar__boton--azul" disabled={importando !== null} onClick={importarFotos}>
                📷 Desde las fotos del abecedario
              </button>
              <button className="grabar__boton grabar__boton--azul" disabled={importando !== null} onClick={importarVideos}>
                🎬 Desde los videos de las señas
              </button>
              <button className="grabar__boton grabar__boton--verde" disabled={importando !== null} onClick={importarDataset}>
                📦 Procesar Abecedario Faunia
              </button>
            </div>
            {importando && <p className="grabar__nota">{importando}</p>}
            {resultadoImportar.map((mensaje) => (
              <p key={mensaje.texto} className={`grabar__aviso grabar__aviso--${mensaje.tipo} grabar__aviso--lista`}>
                {mensaje.texto}
              </p>
            ))}
            <p className="grabar__nota">
              Fotos: <code>public/assets/letras/</code> (una plantilla por foto). Videos: uno por palabra en{' '}
              <code>public/videos/senas/</code> con el nombre de la palabra (<code>vaca.mp4</code>, <code>pato.mp4</code>…).
              Si se vuelven a importar, se reemplazan las anteriores del mismo archivo.
            </p>
          </div>

          <div className="grabar__tarjeta">
            <h3>Archivo · {ejemplos.length} ejemplos en total</h3>
            {hayCambiosSinGuardar ? (
              <p className="grabar__aviso grabar__aviso--error grabar__aviso--lista">
                Hay cambios que el juego todavía no usa. Pulsa «Guardar en el proyecto».
              </p>
            ) : (
              enProyecto !== null && (
                <p className="grabar__aviso grabar__aviso--ok grabar__aviso--lista">✓ El juego está usando estas señas.</p>
              )
            )}
            {recuperables.length > 0 && (
              <div className="grabar__aviso grabar__aviso--error grabar__aviso--lista">
                <p>
                  Este navegador tenía {recuperables.length} grabaciones de cámara de una versión anterior que no están en
                  public/senas.json ({[...new Set(recuperables.map((e) => e.etiqueta))].join(', ')}).
                </p>
                <div className="grabar__fila">
                  <button
                    className="grabar__boton grabar__boton--crema grabar__boton--pequeno"
                    onClick={() => {
                      setEjemplos((anteriores) => [...anteriores, ...recuperables]);
                      setRecuperables([]);
                    }}
                  >
                    Recuperarlas
                  </button>
                  <button className="grabar__boton grabar__boton--gris grabar__boton--pequeno" onClick={() => setRecuperables([])}>
                    Descartarlas
                  </button>
                </div>
              </div>
            )}
            <div className="grabar__fila">
              <button className="grabar__boton grabar__boton--verde" disabled={guardando} onClick={guardarEnProyecto}>
                💾 Guardar en el proyecto
              </button>
              <button className="grabar__boton grabar__boton--crema" disabled={ejemplos.length === 0} onClick={descargar}>⬇ Descargar</button>
              <label className="grabar__boton grabar__boton--crema">
                Cargar…
                <input type="file" accept=".json,application/json" hidden onChange={(e) => cargar(e.target.files?.[0])} />
              </label>
              <button className="grabar__boton grabar__boton--gris" disabled={ejemplos.length === 0} onClick={borrarTodo}>Borrar todo</button>
            </div>
            <p className="grabar__nota">
              «Guardar en el proyecto» escribe <code>public/senas.json</code>, que es lo que usa el juego (guarda una copia
              del anterior en <code>respaldos/</code>). «Descargar» sirve para pasarle el archivo a otra persona. Si el % sale
              muy bajo con señas bien hechas, sube <code>DISTANCIA_CERO_LETRA</code> / <code>DISTANCIA_CERO_LETRA_MOVIMIENTO</code> /{' '}
              <code>DISTANCIA_CERO_PALABRA</code> en{' '}
              <code>src/config.ts</code>.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
