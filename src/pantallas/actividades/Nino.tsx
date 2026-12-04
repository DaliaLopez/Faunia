// ─────────────────────────────────────────────────────────────
// Nino.tsx — Turno del niño: escribe el animal pasando las cartas por el
// lector del Arduino (CARTA:X). El adulto califica con ✓ / ↻.
//   Cartas    G-062…G-087
//   Tutorial  G-060 (las letras se van llenando solas) · G-061 (completo)
// Sin Arduino: las teclas A–Z simulan las cartas (ver config.ts).
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BotonAccion,
  CasillaLetra,
  Escalar,
  EtiquetaInstruccion,
  FondoGranja,
  IlustracionLector,
  TarjetaSena,
  Zorro,
  rutaAnimal,
  type EstadoCasillaLetra,
  type PoseZorro,
} from '../../componentes';
import { ANIMALES, fotoLetra, quitarTilde } from '../../data/animales';
import { arduino } from '../../hardware/arduino';
import { useBotonesFisicos, useMensajesArduino } from '../../hardware/useArduino';
import { BotonVolver, DialogoAbajo, filaCasillas, ProgresoNivel, VIDEO_ESTA_BIEN_NINO, VisorAmpliado, type Ampliado } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
import { useMundo } from '../../juego/mundo';
import { Imagen, PanelMadera, Pantalla, Texto, type Caja } from '../base/Escena';
import { Vector, ZorroSelva, type NombreZorroSelva } from '../base/Vectores';
import type { PropsPantalla } from '../tipos';
import { BotonPista, Mano, PanelEstaBien, SinMano, useSenalCalificar, videoPanel } from './Adulto';

type FaseNino = 'inicio' | 'pon' | 'registrada' | 'revisa' | 'decide' | 'aprobada' | 'repetir' | 'pista' | 'listo' | 'completa';

const MS_REGISTRADA = 1300;
const MS_REVISA = 2600;
const MS_APROBADA = 1800;
const MS_PISTA = 3500;

/** Zorros de la Selva en las cartas (Figma S-062…S-084 del mono): el que tiene el turno lleva el resplandor */
function ZorrosSelva({ fase }: { fase: FaseNino }) {
  const par = (a: NombreZorroSelva, ax: number, n: NombreZorroSelva, nx: number) => (
    <>
      <ZorroSelva nombre={a} x={ax} />
      <ZorroSelva nombre={n} x={nx} z={5} />
    </>
  );
  switch (fase) {
    case 'inicio':
      return par('cartaAdultoInicio', 370, 'cartaNinoInicio', 1234);
    case 'pon':
      return par('cartaAdultoPon', 402, 'cartaNinoPon', 1496);
    case 'registrada':
    case 'repetir':
      return par('cartaAdultoRegistrada', fase === 'repetir' ? 387 : 396, 'cartaNinoPon', 1501);
    case 'revisa':
    case 'decide':
      // El adulto revisa la letra (componente «Zorro» · Adulto · Pensando activo)
      return (
        <>
          <div style={{ position: 'absolute', left: 431, top: 659, zIndex: 3, pointerEvents: 'none' }}>
            <Zorro pose="selva/adulto-pensando-activo" ancho={339} />
          </div>
          <ZorroSelva nombre="cartaNinoRevisa" x={1486} z={5} />
        </>
      );
    case 'pista':
      return par('cartaAdultoPon', 408, 'cartaNinoPista', 1468);
    case 'listo':
      return par('cartaAdultoPon', 399, 'cartaNinoPista', 1501);
    default:
      // aprobada, completa
      return par('cartaAdultoAprobada', 370, 'cartaNinoAprobada', fase === 'completa' ? 1489 : 1479);
  }
}

function ZorroEn({ pose, x, y, ancho }: { pose: PoseZorro; x: number; y: number; ancho: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 5, pointerEvents: 'none' }}>
      <Zorro pose={pose} ancho={ancho} />
    </div>
  );
}

/**
 * Casillas del panel central (130×222 agrandadas a 164×279). Es el turno del
 * niño: abajo NO se escribe la letra. La pista muestra la foto de la seña
 * (no la letra escrita) y se puede tocar para verla en grande.
 */
function Casillas({
  letras,
  estado,
  actual,
  alAmpliar,
}: {
  letras: string[];
  estado: (i: number) => { estado: EstadoCasillaLetra; grande?: string; foto?: string };
  actual?: number;
  alAmpliar?: (letra: string) => void;
}) {
  const fila = filaCasillas(letras.length, 164, 188, 279); // con 5 letras se achican
  return (
    <>
      {letras.map((letra, i) => {
        const c = estado(i);
        const casilla = <CasillaLetra estado={c.estado} letra={letra} letraGrande={c.grande} foto={c.foto} ocultarLetra />;
        return (
          <Escalar key={i} className={i === actual ? 'casilla-actual casilla-actual--nino' : undefined} ancho={130} alto={222} escala={(164 / 130) * fila.escala} style={{ position: 'absolute', left: 35 + fila.x(i), top: 115 + fila.dy }}>
            {c.estado === 'pista' && alAmpliar ? (
              <button className="boton-ampliar" onClick={() => alAmpliar(letra)} aria-label="Ver la seña de la letra más grande">
                {casilla}
              </button>
            ) : (
              casilla
            )}
          </Escalar>
        );
      })}
    </>
  );
}

/** Grupo derecho: animal, palabra y su seña */
/**
 * Grupo derecho: el dibujo del animal y su seña. Es el turno del niño, así
 * que NO se escribe el nombre del animal (sería darle la respuesta).
 */
function PanelPalabra({ animal, x0 = 1439, conNombre = false }: { animal: string; x0?: number; conNombre?: boolean }) {
  const a = ANIMALES[animal];
  const dx = x0 - 1439;
  // En la Selva el dibujo se encaja sin deformarse (misma caja que en el deletreo, corrida)
  const base: Caja = a.cajaDeletreo ? [a.cajaDeletreo[0] - 137 + 1496 + dx, a.cajaDeletreo[1] + 20, a.cajaDeletreo[2], a.cajaDeletreo[3]] : [1496 + dx, 150, 311, 317];
  // Un poco más pequeño (85 %) y 40 px más arriba: antes la tarjeta de la intérprete tapaba
  // casi la mitad del animal
  const caja: Caja = [base[0] + (base[2] * 0.15) / 2, base[1] - 40, base[2] * 0.85, base[3] * 0.85];
  return (
    <>
      <PanelMadera caja={[x0, 234, 400, 561]} />
      <Imagen src={rutaAnimal(a.imagen)} caja={caja} z={1} />
      <TarjetaSena video={a.videoSena} reproducirAlTocar style={{ position: 'absolute', left: 1471 + dx, top: 331, zIndex: 2 }} />
      {/* Animal sin seña propia (la danta): la intérprete y un aviso en vez del video */}
      {!a.tieneSena && (
        <div className="aviso-sin-sena" style={{ left: 1471 + dx + 18, top: 331 + 236, width: 300 }}>
          {a.palabra[0] + a.palabra.slice(1).toLowerCase()} no tiene seña propia en LSC: se deletrea
        </div>
      )}
      {/* Tutorial de la Selva: el nombre del animal debajo (es la palabra que van a aprender a escribir) */}
      {conNombre && (
        <Texto caja={[x0, 712, 400, 70]} tamano={56} peso={800} alinear="center" style={{ letterSpacing: 8, zIndex: 2 }}>
          {a.palabra}
        </Texto>
      )}
    </>
  );
}

/** `tutorialSelva`: en el tutorial de la Selva la tarjeta del animal va a la izquierda y el lector a la derecha (Figma) */
function Base({ animal, children, retroceder, conProgreso = false, tutorialSelva = false }: { animal: string; children: ReactNode; retroceder: () => void; conProgreso?: boolean; tutorialSelva?: boolean }) {
  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <BotonVolver x={60} y={857} onClick={retroceder} />
      {conProgreso && <ProgresoNivel mundo={ANIMALES[animal].mundo} />}
      {tutorialSelva ? <PanelPalabra animal={animal} x0={81} conNombre /> : <PanelPalabra animal={animal} />}
      {children}
      <EtiquetaInstruccion icono="abc" texto="Completa la palabra" style={{ position: 'absolute', left: 675, top: 183, width: 571, height: 100, zIndex: 2 }} />
    </Pantalla>
  );
}

// ───────────── Cartas ─────────────

export function Cartas({ avanzar, retroceder, animal }: PropsPantalla & { animal: string }) {
  const a = ANIMALES[animal];
  const selva = useMundo() === 'selva';
  const letras = a.palabra.split('');
  const [fase, setFase] = useState<FaseNino>('inicio');
  const senalCalificar = useSenalCalificar(fase);
  const [indice, setIndice] = useState(0);
  const [puestas, setPuestas] = useState<string[]>([]); // letra que leyó el lector en cada casilla
  const [correcta, setCorrecta] = useState(false);
  const [ampliado, setAmpliado] = useState<Ampliado>(null);
  const faseRef = useRef(fase);
  faseRef.current = fase;

  // Carta leída por el lector (o tecla A–Z en modo simulado)
  const [avisoLectura, setAvisoLectura] = useState(false);
  useMensajesArduino((m) => {
    // Solo cuentan las cartas que se pasan después de pulsar «Comenzar»
    if (faseRef.current !== 'pon') return;
    // La carta no se pudo leer (el Arduino pone naranja y vibra): no cuenta como error, se pasa otra vez
    if (m.tipo === 'DESCONOCIDA' || m.tipo === 'ERROR') {
      setAvisoLectura(true);
      return;
    }
    if (m.tipo !== 'CARTA') return;
    setAvisoLectura(false);
    const letra = m.letra.toUpperCase();
    setPuestas((p) => Object.assign([...p], { [indice]: letra }));
    setCorrecta(letra === quitarTilde(letras[indice])); // la carta de la Á es la A
    setFase('registrada');
  });

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (fase === 'registrada')
      t = setTimeout(() => {
        arduino.enviar(correcta ? 'BIEN' : 'MAL');
        setFase('revisa');
      }, MS_REGISTRADA);
    if (fase === 'revisa' && !correcta) t = setTimeout(() => setFase('decide'), MS_REVISA);
    if (fase === 'aprobada')
      t = setTimeout(() => {
        if (indice + 1 < letras.length) {
          setIndice(indice + 1);
          setFase('pon');
        } else {
          setFase('completa');
          arduino.enviar('APAGAR');
        }
      }, MS_APROBADA);
    if (fase === 'pista') t = setTimeout(() => setFase('listo'), MS_PISTA);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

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
    if (fase !== 'pon') return;
    arduino.enviar('PISTA');
    setFase('pista');
  };
  useBotonesFisicos({
    correcto: { habilitado: puedeValidar, alPulsar: aprobar },
    repetir: { habilitado: puedeValidar, alPulsar: repetir },
    pista: { habilitado: fase === 'pon', alPulsar: pedirPista },
  });

  const estadoCasilla = (i: number): { estado: EstadoCasillaLetra; grande?: string; foto?: string } => {
    if (i < indice || fase === 'completa') return { estado: 'vacia', grande: puestas[i] ?? letras[i] };
    if (i > indice) return { estado: 'vacia' };
    if (fase === 'registrada' || fase === 'aprobada' || (fase === 'revisa' && correcta)) return { estado: 'vacia', grande: puestas[i] };
    if (fase === 'revisa' || fase === 'decide' || fase === 'repetir') return { estado: 'error', grande: puestas[i] };
    // Pista del niño: la seña de la letra en LSC (foto de la profesora), no la letra escrita
    if (fase === 'pista' || fase === 'listo') return { estado: 'pista', foto: fotoLetra(letras[i]) };
    return { estado: 'vacia' };
  };

  // La vaca es el tutorial: brillo naranja de sugerencia y manos guía solo ahí.
  const guia = a.tutorial;
  const ManoSiGuia = guia ? Mano : SinMano;
  const correctoBtn = guia && fase === 'aprobada' ? 'seleccionado' : puedeValidar || fase === 'aprobada' ? 'activo' : 'bloqueado';
  // El botón que corresponde al resultado (carta correcta o no) salta y brilla
  const recomendado = puedeValidar ? (correcta ? 'correcto' : 'repetir') : undefined;
  const repetirBtn = puedeValidar || fase === 'aprobada' ? 'activo' : 'bloqueado';
  const pista = fase === 'revisa' || fase === 'decide' || fase === 'repetir' || fase === 'completa' ? 'bloqueado' : 'activo';

  let dialogo: ReactNode = null;
  if (fase === 'pon') dialogo = '¡Pon la letra!';
  if (fase === 'registrada') dialogo = '¡Letra registrada!';
  if (fase === 'revisa')
    dialogo = correcta ? (
      <>
        <span className="verde">¡Muy bien!</span>
        <span>El adulto revisará tu letra</span>
      </>
    ) : (
      <>
        <span className="rojo">No reconocimos la letra</span>
        <span>¡El adulto la revisará!</span>
      </>
    );
  if (fase === 'decide') dialogo = 'Pulsa «Bien» o «Repetir»';
  if (fase === 'aprobada') dialogo = '¡Se aprobó tu letra!';
  if (fase === 'pista') dialogo = 'Observa la pista';

  // Zorros de cada momento (Figma G-062…G-087; en la Selva, los exploradores)
  let zorros: ReactNode;
  if (selva) zorros = <ZorrosSelva fase={fase} />;
  else if (fase === 'inicio')
    zorros = (
      <>
        <Imagen src={DECOR.adultoA} caja={[325, 664, 447, 650]} z={3} />
        <ZorroEn pose="nino-saludo-activo" x={1230} y={740} ancho={370} />
      </>
    );
  else if (fase === 'pon' || fase === 'pista' || fase === 'listo')
    zorros = (
      <>
        <Vector nombre="adultoVector2" x={361} z={3} />
        {fase === 'pon' ? <ZorroEn pose="nino-feliz-activo" x={1500} y={722} ancho={279} /> : <Vector nombre="ninoVector4" x={1429} z={3} />}
      </>
    );
  else if (fase === 'registrada' || fase === 'repetir')
    zorros = (
      <>
        <ZorroEn pose="adulto-de-pie-activo" x={fase === 'repetir' ? 372 : 361} y={645} ancho={352} />
        <ZorroEn pose="nino-feliz-activo" x={1520} y={722} ancho={279} />
      </>
    );
  else if (fase === 'revisa' || fase === 'decide')
    zorros = (
      <>
        <ZorroEn pose="adulto-senalando-activo" x={correcta ? 416 : 424} y={645} ancho={359} />
        <Imagen src={DECOR.ninoC} caja={[correcta ? 1518 : 1509, 711, 267, 437]} z={3} />
      </>
    );
  else
    zorros = (
      <>
        <ZorroEn pose="adulto-saludo-activo" x={359} y={637} ancho={447} />
        <Vector nombre="ninoVector5" x={1482} z={3} />
      </>
    );

  return (
    <Base animal={animal} retroceder={retroceder} conProgreso>
      <PanelEstaBien
        x={81}
        y={235}
        // Solo durante la pista la intérprete se cambia por la foto de la letra (fondo verde)
        // Siempre la intérprete (también durante la pista: la foto de la letra ya sale en la casilla)
        medio={videoPanel(fase === 'aprobada' ? 'aprobada' : fase === 'repetir' ? 'repetir' : 'pregunta', {}, VIDEO_ESTA_BIEN_NINO, senalCalificar)}
        correcto={correctoBtn}
        repetir={repetirBtn}
        recomendado={recomendado}
        botonesY={correctoBtn === 'bloqueado' ? 412 : 405}
        alAprobar={aprobar}
        alRepetir={repetir}
      />
      <PanelMadera caja={[561, 234, 798, 561]}>
        <Casillas
          letras={letras}
          estado={estadoCasilla}
          actual={fase === 'pon' || fase === 'pista' || fase === 'listo' || fase === 'repetir' ? indice : undefined}
          alAmpliar={(letra) => setAmpliado({ letra, ocultarLetra: true })}
        />
      </PanelMadera>
      <BotonPista x={900} y={649} estado={pista} onClick={pedirPista} />
      {zorros}

      {dialogo && (
        // Cuando el adulto revisa, el zorro grande (señalando) tapaba el cartel: se corre al
        // espacio libre entre los dos zorros, sin mover al zorro
        <DialogoAbajo alto={112} centro={fase === 'revisa' || fase === 'decide' ? (selva ? 1128 : 1169) : undefined}>
          {fase === 'pon' && avisoLectura ? (
            <>
              <span>No pudimos leer la carta.</span>
              <span>¡Pásala otra vez!</span>
            </>
          ) : (
            dialogo
          )}
        </DialogoAbajo>
      )}
      {fase === 'inicio' && (
        <>
          <BotonAccion color="verde" texto="Comenzar" onClick={() => setFase('pon')} guiado={guia} style={{ left: 748, top: 855, width: 424, zIndex: 5 }} />
          <ManoSiGuia x={923} y={919} ancho={131} alto={144} />
        </>
      )}
      {(fase === 'revisa' && correcta) && <ManoSiGuia x={175} y={670} />}
      {fase === 'decide' && <ManoSiGuia x={348} y={668} />}
      {fase === 'repetir' && (
        <>
          <BotonAccion color="verde" texto="Repite la letra" onClick={() => setFase('pon')} guiado={guia} style={{ left: 760, top: 851, width: 530, zIndex: 5 }} />
          <ManoSiGuia x={1219} y={912} />
        </>
      )}
      {fase === 'listo' && (
        <>
          <BotonAccion color="verde" texto="¡Estoy listo!" onClick={() => setFase('pon')} guiado={guia} style={{ left: 740, top: 853, width: 441, zIndex: 5 }} />
          <ManoSiGuia x={1104} y={895} />
        </>
      )}
      {fase === 'completa' && <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 743, top: 850, width: 434, zIndex: 5 }} />}
      <VisorAmpliado que={ampliado} alCerrar={() => setAmpliado(null)} />
    </Base>
  );
}

// ───────────── Tutorial del lector ─────────────

/**
 * parte 1 (G-060): las letras aparecen una a una con la mano guía; al
 *   terminar pasa sola a la parte 2.
 * parte 2 (G-061): la palabra completa y «¡Vamos!» activo.
 */
export function Tutorial({ avanzar, retroceder, animal, parte }: PropsPantalla & { animal: string; parte: 1 | 2 }) {
  const letras = ANIMALES[animal].palabra.split('');
  const selva = useMundo() === 'selva';
  const [llenas, setLlenas] = useState(parte === 2 ? letras.length : 1);

  useEffect(() => {
    if (parte === 2) return;
    if (llenas >= letras.length) {
      const t = setTimeout(avanzar, 1200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLlenas((n) => n + 1), 1400);
    return () => clearTimeout(t);
  }, [llenas, parte, letras.length, avanzar]);

  const dx = parte === 2 ? 24 : 0; // en G-061 los zorros están 24 px a la derecha
  const manoX = 561 + 126 + Math.min(llenas - 1, letras.length - 1) * 178.7;

  return (
    <Base animal={animal} retroceder={retroceder} tutorialSelva={selva}>
      {/* Lector: a la izquierda en la Granja; a la derecha en la Selva (S-056 / S-057) */}
      <PanelMadera caja={[selva ? 1439 : parte === 2 ? 79 : 81, 234, 400, 561]}>
        <IlustracionLector style={{ position: 'absolute', left: 37, top: 100 }} />
      </PanelMadera>
      <EtiquetaInstruccion icono="lector" texto="Lector" style={{ position: 'absolute', left: selva ? 1506 : parte === 2 ? 146 : 148, top: 184, width: 266, height: 100 }} />
      <PanelMadera caja={[561, 234, 798, 561]}>
        <div style={{ position: 'absolute', left: 35, top: 115, width: 164, height: 279, borderRadius: 25, boxShadow: llenas === 1 && parte === 1 ? '0 0 30px 8px rgba(6, 221, 67, 0.55)' : undefined }} />
        <Casillas letras={letras} estado={(i) => (i < llenas ? { estado: 'vacia', grande: letras[i] } : { estado: 'vacia' })} />
      </PanelMadera>
      {/* key: la animación de la mano vuelve a empezar en cada letra (si no, se desvanece a los 2,4 s) */}
      <Mano key={parte === 2 ? 'fin' : llenas} x={parte === 2 ? 561 + 662 : manoX} y={234 + 349} ancho={131} alto={144} />
      {selva ? (
        <>
          {/* S-056 / S-057 */}
          <ZorroSelva nombre="tutorialAdulto" x={parte === 2 ? 537 : 557} />
          <Imagen src={SELVA.ninoNeutro} caja={[parte === 2 ? 952 : 972, 786, 336, 505]} z={3} />
        </>
      ) : (
        <>
          <Imagen src={DECOR.adultoA} caja={[528 + dx, 689, 447, 650]} z={3} />
          <Imagen src={DECOR.ninoA} caja={[961 + dx, 776, 337, 475]} z={3} />
        </>
      )}
      <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} desactivado={parte === 1} style={{ left: 1422, top: 850, width: 434, zIndex: 5 }} />
    </Base>
  );
}
