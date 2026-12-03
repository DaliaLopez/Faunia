// ─────────────────────────────────────────────────────────────
// Adulto.tsx — Turno del adulto:
//   Deletreo  G-012…G-036 (una seña por letra, cámara vertical)
//   Seña      G-040…G-054 (la seña completa, cámara horizontal)
// El niño califica con ✓ / ↻ (en pantalla o con los botones físicos).
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type ReactNode } from 'react';
import { Hand } from 'lucide-react';
import {
  BotonAccion,
  BotonValidacion,
  CamaraJugador,
  CasillaLetra,
  EncabezadoPanel,
  Escalar,
  EtiquetaAnimal,
  EtiquetaInstruccion,
  FondoGranja,
  Icono,
  InsigniaTocar,
  TarjetaAnimal,
  VideoInterpreteLSC,
  Zorro,
  rutaAnimal,
  type EstadoCamaraJugador,
  type FuenteVideo,
  type EstadoCasillaLetra,
  type PoseZorro,
} from '../../componentes';
import { ANIMALES, fotoLetra, quitarTilde } from '../../data/animales';
import { PAUSA_RECONOCIMIENTO } from '../../config';
import { capturas } from '../../juego/capturas';
import { BotonVolver, DialogoAbajo, filaCasillas, ProgresoNivel, VIDEO_BIEN, VIDEO_ESTA_BIEN, VIDEO_REPETIR, VisorAmpliado, type Ampliado } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
import { Imagen, PanelMadera, Pantalla, type Caja } from '../base/Escena';
import { Vector, ZorroSelva } from '../base/Vectores';
import { useMundo } from '../../juego/mundo';
import type { PropsPantalla } from '../tipos';
import { useSenaAdulto, type FaseAdulto } from './useSenaAdulto';

type Modo = 'deletreo' | 'sena';

/** Zorro de la tabla en su caja (x, y, ancho) */
function ZorroEn({ pose, x, y, ancho }: { pose: PoseZorro; x: number; y: number; ancho: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 3, pointerEvents: 'none' }}>
      <Zorro pose={pose} ancho={ancho} />
    </div>
  );
}

/** Para los animales sin guía (no es el tutorial) */
export function SinMano(_: { x: number; y: number; ancho?: number; alto?: number }) {
  return null;
}

/** Mano guía (111×122) */
export function Mano({ x, y, ancho = 111, alto = 122 }: { x: number; y: number; ancho?: number; alto?: number }) {
  return <img className="mano-guia-animada" src={DECOR.manoGuia} alt="" style={{ position: 'absolute', left: x, top: y, width: ancho, height: alto, zIndex: 6, pointerEvents: 'none' }} />;
}

/** Botón de pista (120×120) en la posición del panel central; bloqueado = gris con el bombillo y candado */
export function BotonPista({ x, y, estado, onClick }: { x: number; y: number; estado: 'activo' | 'seleccionado' | 'bloqueado'; onClick?: () => void }) {
  if (estado === 'bloqueado') {
    return (
      <div style={{ position: 'absolute', left: x, top: y, zIndex: 2 }}>
        <BotonValidacion tipo="vacio" estado="bloqueado" />
        <Icono nombre="bombillo" tamano={73} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: 23, top: 21 }} />
      </div>
    );
  }
  return <BotonValidacion tipo="pista" estado={estado} onClick={onClick} style={{ position: 'absolute', left: x, top: y, zIndex: 2 }} />;
}

/**
 * Qué muestra la intérprete en el panel "¿Está bien?" según el momento:
 *   · pista      → la referencia (foto de la letra con fondo verde o video de la seña)
 *   · aprobada   → la seña de «Bien»      (videos/historia/bien.mp4)
 *   · repetir    → la seña de «Repetir»   (videos/historia/repetir.mp4)
 *   · el resto   → la pregunta: «El adulto ya terminó. Ahora, ¿cómo le fue?…» (esta-bien.mp4);
 *                  en el turno del niño, «¿La palabra que armó el niño corresponde…?» (`pregunta`)
 * Mientras esos videos no existan se ve el aviso «Falta el video».
 */
export function videoPanel(
  momento: 'pista' | 'aprobada' | 'repetir' | 'pregunta',
  referencia: { video?: string; imagen?: string },
  pregunta: FuenteVideo = VIDEO_ESTA_BIEN,
  senal = 0,
): MedioPanel {
  // `senal` va en TODOS los casos con el mismo valor: si se quitara (p. ej. mientras suena
  // «Bien») y luego volviera, el video lo tomaría como una orden nueva y repetiría la pregunta
  if (momento === 'pista') return { ...referencia, senal };
  if (momento === 'aprobada') return { video: VIDEO_BIEN, senal };
  if (momento === 'repetir') return { video: VIDEO_REPETIR, senal };
  // La pregunta suena cuando toca calificar (`senal` cambia al llegar a «revisa»), no al abrir
  // la pantalla; mientras tanto queda quieta con el botón ▶ para verla cuando quieran
  return { video: pregunta, autoReproducir: false, senal };
}

/** Lo que muestra la intérprete del panel «¿Está bien?» */
export type MedioPanel = { video?: FuenteVideo; imagen?: string; autoReproducir?: boolean; senal?: number };

/** Sube cada vez que se llega a «revisa» (toca calificar): hace sonar la pregunta del panel */
export function useSenalCalificar(fase: string) {
  const [senal, setSenal] = useState(0);
  useEffect(() => {
    if (fase === 'revisa') setSenal((n) => n + 1);
  }, [fase]);
  return senal;
}

/**
 * Panel derecho "¿Está bien?" con la intérprete y los botones ✓ ↻.
 * `recomendado`: el botón que corresponde al resultado (✓ si se reconoció,
 * ↻ si no) salta y brilla para orientar a quien califica.
 */
export function PanelEstaBien({
  x,
  y = 234,
  medio,
  correcto,
  repetir,
  recomendado,
  alAprobar,
  alRepetir,
  botonesY = 405,
  children,
}: {
  x: number;
  y?: number;
  medio: MedioPanel;
  correcto: 'bloqueado' | 'activo' | 'seleccionado';
  repetir: 'bloqueado' | 'activo';
  recomendado?: 'correcto' | 'repetir';
  alAprobar: () => void;
  alRepetir: () => void;
  botonesY?: number;
  children?: ReactNode;
}) {
  return (
    <>
      <PanelMadera caja={[x, y, 400, 561]} recortar={false}>
        <VideoInterpreteLSC video={medio.video} imagen={medio.imagen} autoReproducir={medio.autoReproducir} senal={medio.senal} style={{ position: 'absolute', left: 39, top: 107 }} />
        <BotonValidacion tipo="correcto" estado={correcto} onClick={alAprobar} className={recomendado === 'correcto' ? 'recomendado' : ''} style={{ position: 'absolute', left: 50, top: botonesY }} />
        <BotonValidacion tipo="repetir" estado={repetir} onClick={alRepetir} className={recomendado === 'repetir' ? 'recomendado' : ''} style={{ position: 'absolute', left: 219, top: botonesY }} />
        {children}
      </PanelMadera>
      <EncabezadoPanel icono="ojo" titulo="¿Está bien?" style={{ position: 'absolute', left: x + 17, top: y - 51, width: 365, height: 100 }} />
    </>
  );
}

/** Aviso del deletreo en la cámara en espera: una sola mano frente a la cámara */
function AvisoUnaMano() {
  return (
    <>
      <span className="aviso-una-mano__icono" aria-hidden>
        <Hand size={40} strokeWidth={2.2} />
      </span>
      <strong>Usa una sola mano</strong>
      <span>y retira la otra de la cámara para una mejor detección</span>
      <small>
        La cámara se activará al presionar <b>«Comenzar»</b>
      </small>
    </>
  );
}

/** Círculo que se llena durante la pausa antes de registrar la seña (PAUSA_RECONOCIMIENTO) */
export function Analizando({ caja }: { caja: Caja }) {
  return (
    <div className="analizando" style={{ left: caja[0], top: caja[1], width: caja[2], height: caja[3] }} role="status">
      <svg viewBox="0 0 120 120" width={120} height={120} aria-hidden>
        <circle cx="60" cy="60" r="50" className="analizando__fondo" />
        <circle cx="60" cy="60" r="50" className="analizando__avance" style={{ animationDuration: `${PAUSA_RECONOCIMIENTO}ms` }} />
      </svg>
      <span>Analizando…</span>
    </div>
  );
}

/** Texto del diálogo de cada momento */
function textoDialogo(fase: FaseAdulto, modo: Modo, reconocida: boolean): ReactNode {
  switch (fase) {
    case 'haz':
      return modo === 'deletreo' ? 'Haz la letra señalada' : 'Haz la seña';
    case 'registrada':
      return '¡Seña registrada!';
    case 'revisa':
      return reconocida ? (
        <>
          <span className="verde">¡Muy bien!</span>
          <span>El niño revisará tu seña</span>
        </>
      ) : (
        <>
          <span className="rojo">No reconocimos la seña</span>
          <span>¡El niño la revisará!</span>
        </>
      );
    case 'decide':
      return 'Pulsa «Bien» o «Repetir»';
    case 'aprobada':
      return '¡Se aprobó tu seña!';
    case 'pista':
      return 'Observa la pista';
    default:
      return null;
  }
}

/**
 * Zorros de la Selva en cada momento (Figma "Screens 3 SELVA", S-008…S-032 del mono).
 * Son grupos de vectores que se salen por abajo (ver Vectores.tsx).
 */
function ZorrosSelva({ fase, reconocida }: { fase: FaseAdulto; reconocida: boolean }) {
  switch (fase) {
    case 'inicio': // Antes de comenzar
      return (
        <>
          <ZorroSelva nombre="adultoPunoBrillo" x={231} y={679} />
          <ZorroSelva nombre="ninoLupaArriba" x={1232} />
        </>
      );
    case 'revisa':
    case 'decide':
      if (fase === 'revisa' && reconocida)
        // Niño revisa
        return (
          <>
            <ZorroSelva nombre="adultoPreocupado" x={265} />
            <ZorroSelva nombre="ninoPensandoBrillo" x={1272} />
          </>
        );
      // No reconocida / el niño decide
      return (
        <>
          <Imagen src={SELVA.adultoPensando} caja={[255, 630, 402, 714]} espejo z={3} />
          <ZorroSelva nombre="ninoPensandoBrillo" x={1322} espejo />
        </>
      );
    case 'aprobada':
      return (
        <>
          <ZorroSelva nombre="adultoPunoBrillo" x={193} y={679} />
          <ZorroSelva nombre="ninoLupaArribaB" x={1497} />
        </>
      );
    case 'completa':
      return (
        <>
          <ZorroSelva nombre="adultoPunoBrillo" x={205} y={679} />
          <ZorroSelva nombre="ninoLupaArribaB" x={1494} />
        </>
      );
    case 'pista':
      return (
        <>
          <ZorroSelva nombre="adultoPreocupadoBrillo" x={224} />
          <ZorroSelva nombre="ninoPensandoLupa" x={1478} y={752} />
        </>
      );
    case 'listo':
      return (
        <>
          <ZorroSelva nombre="adultoNeutro" x={284} />
          <ZorroSelva nombre="ninoLupaArribaB" x={1484} />
        </>
      );
    default:
      // haz la letra, registrada, repetir
      return (
        <>
          <ZorroSelva nombre="adultoNeutro" x={233} />
          <ZorroSelva nombre="ninoPensandoLupa" x={1460} />
        </>
      );
  }
}

/** Posiciones de los zorros en cada momento (deletreo / seña difieren un poco en Figma) */
function Zorros({ fase, modo, reconocida }: { fase: FaseAdulto; modo: Modo; reconocida: boolean }) {
  const sena = modo === 'sena';
  if (useMundo() === 'selva') return <ZorrosSelva fase={fase} reconocida={reconocida} />;
  switch (fase) {
    case 'inicio':
      return (
        <>
          <ZorroEn pose="adulto-saludo-activo" x={sena ? 303 : 235} y={sena ? 623 : 666} ancho={550} />
          <ZorroEn pose="nino-lupa" x={sena ? 1478 : 1231} y={sena ? 759 : 768} ancho={363} />
        </>
      );
    case 'revisa':
    case 'decide':
      if (fase === 'revisa' && reconocida) {
        return (
          <>
            <Imagen src={DECOR.zorrosPreocupados} caja={sena ? [177, 670, 535, 717] : [158, 662, 535, 717]} z={3} />
            <ZorroEn pose="nino-pensando-activo" x={sena ? 1408 : 1415} y={sena ? 772 : 752} ancho={348} />
          </>
        );
      }
      return (
        <>
          <ZorroEn pose="adulto-pensando" x={sena ? 241 : 238} y={sena ? 654 : 648} ancho={456} />
          <ZorroEn pose="nino-pensando-activo" x={sena ? 1408 : 1404} y={sena ? 772 : 758} ancho={348} />
        </>
      );
    case 'aprobada':
      return (
        <>
          <ZorroEn pose="adulto-saludo-activo" x={sena ? 183 : 185} y={sena ? 663 : 666} ancho={550} />
          <ZorroEn pose="nino-lupa-activo" x={sena ? 1447 : 1478} y={772} ancho={377} />
        </>
      );
    case 'completa':
      return (
        <>
          <ZorroEn pose="adulto-saludo-activo" x={sena ? 218 : 199} y={sena ? 663 : 636} ancho={550} />
          <Vector nombre="ninoVector1" x={sena ? 1249 : 1250} z={3} />
        </>
      );
    default:
      // haz, registrada, pista, listo, repetir
      return (
        <>
          <ZorroEn pose="adulto-de-pie-activo" x={244} y={665} ancho={416} />
          <Imagen src={DECOR.ninoLupa} caja={[1468, 759, 353, 522]} z={3} />
        </>
      );
  }
}

export function Adulto({ avanzar, retroceder, animal, modo }: PropsPantalla & { animal: string; modo: Modo }) {
  const a = ANIMALES[animal];
  const letras = a.palabra.split('');
  const sena = modo === 'sena';
  const s = useSenaAdulto({
    tipo: sena ? 'palabra' : 'letra',
    // Las plantillas no llevan tilde (TUCAN, letra A)
    etiquetas: sena ? [a.etiquetaSena ?? quitarTilde(a.palabra)] : letras.map(quitarTilde),
    alTerminar: (fotos) => {
      if (!sena) fotos.forEach((f, i) => f && capturas.guardar(animal, i, f));
    },
  });
  const { fase, indice, reconocida, fotos, camara, acciones, analizando } = s;
  const [ampliado, setAmpliado] = useState<Ampliado>(null);
  const senalCalificar = useSenalCalificar(fase);
  const letraActual = letras[Math.min(indice, letras.length - 1)];
  const conPista = fase === 'pista' || fase === 'listo';

  // ── Estado de los botones ✓ ↻ ──
  // La vaca es el tutorial: ahí el ✓ se sugiere con el brillo naranja y la mano guía.
  // En los demás animales los botones quedan normales y sin mano.
  const guia = a.tutorial;
  const ManoSiGuia = guia ? Mano : SinMano;
  const correcto = guia && fase === 'aprobada' ? 'seleccionado' : fase === 'revisa' || fase === 'decide' || fase === 'aprobada' ? 'activo' : 'bloqueado';
  // El botón que corresponde al resultado de la IA salta y brilla (en todos los animales)
  const recomendado = fase === 'revisa' || fase === 'decide' ? (reconocida ? 'correcto' : 'repetir') : undefined;
  const repetir = fase === 'revisa' || fase === 'decide' || fase === 'aprobada' ? 'activo' : 'bloqueado';

  // ── Botón de pista ──
  const pista = fase === 'haz' ? 'activo' : fase === 'pista' || fase === 'listo' || fase === 'registrada' ? 'activo' : 'bloqueado';

  // ── Cámara ──
  const estadoCamara: EstadoCamaraJugador =
    camara.estado === 'espera' || camara.estado === 'error'
      ? 'espera'
      : sena && (fase === 'revisa' || fase === 'decide' || fase === 'aprobada' || fase === 'completa' || fase === 'repetir')
        ? 'validado'
        : camara.estado === 'pausa'
          ? 'pausa'
          : 'activa';

  // ── Casillas del deletreo ──
  const estadoCasilla = (i: number): { estado: EstadoCasillaLetra; foto?: string } => {
    if (fase === 'completa' || i < indice) return { estado: 'correcta', foto: fotos[i] ?? fotoLetra(letras[i]) };
    if (i > indice) return { estado: 'vacia' };
    if (fase === 'registrada') return { estado: 'capturada', foto: fotos[i] };
    if (fase === 'revisa' || fase === 'decide' || fase === 'repetir') return { estado: reconocida ? 'capturada' : 'error', foto: fotos[i] };
    if (fase === 'aprobada') return { estado: 'correcta', foto: fotos[i] };
    if (fase === 'pista' || fase === 'listo') return { estado: 'pista', foto: fotoLetra(letras[i]) };
    return { estado: 'vacia' };
  };

  const dialogo = textoDialogo(fase, modo, reconocida);
  const caja = (x: number, y: number, w: number, h: number): Caja => [x, y, w, h];

  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <BotonVolver x={60} y={857} onClick={retroceder} />
      <ProgresoNivel mundo={a.mundo} />

      {/* ── Izquierda ── */}
      {sena ? (
        <>
          <TarjetaAnimal palabra={a.palabra} imagen={rutaAnimal(a.imagen)} textoArriba imagenCaja={{ x: 57, y: 178, ancho: 311, alto: 317 }} style={{ position: 'absolute', left: 81, top: 234 }} />
          <EtiquetaAnimal imagen={a.icono} style={{ position: 'absolute', left: 181, top: 186 }} />
        </>
      ) : (
        <>
          <PanelMadera caja={[81, 234, 400, 561]} />
          <Imagen src={rutaAnimal(a.imagen)} caja={a.cajaDeletreo ?? caja(137, 140, 311, 317)} />
          {/* Solo en el deletreo (en la seña algunos animales usan las dos manos): el aviso
              va en el recuadro azul ANTES de prender la cámara, para que lo lean primero */}
          <CamaraJugador
            formato="vertical"
            estado={estadoCamara}
            videoRef={camara.videoRef}
            cargando={camara.estado === 'cargando'}
            canvasRef={camara.canvasRef}
            avisoEspera={<AvisoUnaMano />}
            style={{ position: 'absolute', left: 103, top: 341 }}
          />
          {analizando && <Analizando caja={[103, 341, 355, 408]} />}
        </>
      )}

      {/* ── Centro ── */}
      <PanelMadera caja={[561, 234, 798, 561]}>
        {sena ? (
          <CamaraJugador
            formato="horizontal"
            estado={estadoCamara}
            videoRef={camara.videoRef} cargando={camara.estado === 'cargando'}
            canvasRef={camara.canvasRef}
            resultado={reconocida ? 'correcto' : 'error'}
            pista={conPista ? a.videoSena : undefined}
            style={{ position: 'absolute', left: 49, top: 77 }}
          />
        ) : (
          letras.map((letra, i) => {
            const c = estadoCasilla(i);
            const actual = i === indice && (fase === 'haz' || fase === 'pista' || fase === 'listo' || fase === 'repetir');
            const fila = filaCasillas(letras.length, 164, 188, 279);
            return (
              <Escalar key={i} className={actual ? 'casilla-actual' : undefined} ancho={130} alto={222} escala={(164 / 130) * fila.escala} style={{ position: 'absolute', left: 35 + fila.x(i), top: 107 + fila.dy }}>
                {c.estado === 'pista' ? (
                  // La pista (foto de la profesora) se toca para verla en grande
                  <button className="boton-ampliar" onClick={() => setAmpliado({ letra })} aria-label={`Ver la letra ${letra} más grande`}>
                    <CasillaLetra estado={c.estado} letra={letra} foto={c.foto} />
                  </button>
                ) : (
                  <CasillaLetra estado={c.estado} letra={letra} foto={c.foto} />
                )}
              </Escalar>
            );
          })
        )}
        {camara.error && <p className="aviso-camara">{camara.error}</p>}
      </PanelMadera>
      {/* Seña: la pista en video también se puede ampliar (lupa arriba a la derecha) */}
      {sena && conPista && (
        <button className="boton-ampliar" onClick={() => setAmpliado({ video: a.videoSena })} aria-label="Ver la seña más grande" style={{ position: 'absolute', left: 561 + 49 + 700 - 70, top: 234 + 77 + 14, zIndex: 3 }}>
          <InsigniaTocar />
        </button>
      )}
      {sena && analizando && <Analizando caja={[561 + 49, 234 + 77, 700, 310]} />}
      <BotonPista x={900} y={639} estado={pista} onClick={acciones.pedirPista} />
      {sena ? (
        <EtiquetaInstruccion icono="sena" texto="Haz la seña en LSC" style={{ position: 'absolute', left: 703, top: 187, width: 514, height: 96 }} />
      ) : (
        <EtiquetaInstruccion icono="deletreo" texto="Haz el deletreo en LSC" style={{ position: 'absolute', left: 669, top: 183, width: 581, height: 100 }} />
      )}

      {/* ── Derecha: ¿Está bien? ── */}
      <PanelEstaBien
        x={1439}
        medio={videoPanel(conPista ? 'pista' : fase === 'aprobada' ? 'aprobada' : fase === 'repetir' ? 'repetir' : 'pregunta', sena ? { video: a.videoSena } : { imagen: fotoLetra(letraActual) }, VIDEO_ESTA_BIEN, senalCalificar)}
        correcto={correcto}
        repetir={repetir}
        recomendado={recomendado}
        alAprobar={acciones.aprobar}
        alRepetir={acciones.repetir}
      />

      <Zorros fase={fase} modo={modo} reconocida={reconocida} />

      {/* ── Abajo: diálogo o botón ── */}
      {dialogo && <DialogoAbajo alto={112}>{dialogo}</DialogoAbajo>}
      {fase === 'inicio' && (
        <>
          <BotonAccion color="verde" texto="Comenzar" onClick={acciones.comenzar} guiado={guia} style={{ left: sena ? 769 : 748, top: sena ? 850 : 855, width: 424, zIndex: 5 }} />
          <ManoSiGuia x={1053} y={sena ? 941 : 944} />
        </>
      )}
      {fase === 'repetir' && <BotonAccion color="verde" texto="Repite la seña" onClick={acciones.otraVez} style={{ left: 702, top: sena ? 850 : 839, width: 516, zIndex: 5 }} />}
      {fase === 'listo' && (
        <>
          <BotonAccion color="verde" texto="¡Estoy listo!" onClick={acciones.listo} guiado={guia} style={{ left: 740, top: 852, width: 441, zIndex: 5 }} />
          <ManoSiGuia x={1104} y={894} />
        </>
      )}
      {/* La mano señala el botón recomendado: ✓ si la IA reconoció la seña, ↻ si no */}
      {fase === 'revisa' && reconocida && <ManoSiGuia x={1535} y={669} />}
      {fase === 'revisa' && !reconocida && <ManoSiGuia x={1704} y={669} />}
      {fase === 'decide' && <ManoSiGuia x={1704} y={669} />}
      {fase === 'completa' && <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 743, top: sena ? 859 : 848, width: 434, zIndex: 5 }} />}
      <VisorAmpliado que={ampliado} alCerrar={() => setAmpliado(null)} />
    </Pantalla>
  );
}
