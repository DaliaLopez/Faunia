// ─────────────────────────────────────────────────────────────
// MotorJuego.tsx — Recorre el flujo de la Granja (flujo.ts) y muestra la
// pantalla de cada paso. El paso actual se guarda en localStorage, así
// que al recargar la página se sigue donde iban.
//
// Para desarrollo: #/paso/25 salta directo al paso 25 (ver la lista en
// el menú de desarrollo, #/dev).
// ─────────────────────────────────────────────────────────────
import { Fragment, useCallback, useEffect } from 'react';
import { BotonCircular } from '../componentes';
import { BARRA } from '../pantallas/base/Comunes';
import { Adulto } from '../pantallas/actividades/Adulto';
import { Cartas, Tutorial } from '../pantallas/actividades/Nino';
import { Conocer } from '../pantallas/conocer/Conocer';
import { Equipo } from '../pantallas/equipo/Equipo';
import { Historia } from '../pantallas/historia/Historia';
import { Bienvenida, ElegirMundo, Participantes, Portada, Proximamente } from '../pantallas/intro/Intro';
import { Celebracion, Logro, SinSena } from '../pantallas/logros/Logros';
import { Mapa } from '../pantallas/mapa/Mapa';
import { MinirretoCompletar, MinirretoUnir } from '../pantallas/minirretos/Minirretos';
import type { PropsPantalla } from '../pantallas/tipos';
import { juego, useEstadoJuego } from './estado';
import { FLUJO_GRANJA, type Paso } from './flujo';

const FLUJO = FLUJO_GRANJA;

function irA(paso: number) {
  const destino = Math.max(0, Math.min(FLUJO.length - 1, paso));
  const p = FLUJO[destino];
  // Al terminar el nivel se desbloquea la Selva (queda guardado)
  const desbloquear = (p.tipo === 'mapa' && p.variante === 'consiguieron') || (p.tipo === 'elegirMundo' && p.final);
  juego.actualizar((e) => ({ paso: destino, pasoMaximo: Math.max(e.pasoMaximo ?? 0, destino), selvaDesbloqueada: e.selvaDesbloqueada || desbloquear }));
}

/** Pantalla de los mundos (G-004) */
const PASO_MUNDOS = FLUJO.findIndex((p) => p.tipo === 'elegirMundo' && !p.final);
/** Primera pantalla de la granja (mapa con los animales perdidos) */
const PASO_INICIO_GRANJA = FLUJO.findIndex((p) => p.tipo === 'mapa');

/** "Home" de la granja: el último mapa al que han llegado */
function pasoHomeGranja() {
  const { pasoMaximo } = juego.obtener();
  for (let i = Math.min(pasoMaximo, FLUJO.length - 1); i >= PASO_INICIO_GRANJA; i--) if (FLUJO[i].tipo === 'mapa') return i;
  return PASO_INICIO_GRANJA;
}

/** Volver a jugar un animal ya rescatado: empieza en su primera pantalla («Empecemos a deletrear») */
function repetirAnimal(animal: string) {
  const i = FLUJO.findIndex((p) => p.tipo !== 'mapa' && 'animal' in p && p.animal === animal);
  if (i >= 0) irA(i);
}

/** Siguiente pantalla. Al terminar de repetir un animal (su mapa actualizado) se vuelve al home. */
function siguiente() {
  const { paso } = juego.obtener();
  const p = FLUJO[paso];
  if (p.tipo === 'mapa' && p.variante === 'actualizado') {
    const home = pasoHomeGranja();
    if (home > paso) return irA(home);
  }
  irA(paso + 1);
}

/** La pantalla de un paso */
function PantallaDe({ paso, indice, props }: { paso: Paso; indice: number; props: PropsPantalla }) {
  switch (paso.tipo) {
    case 'portada':
      return <Portada {...props} />;
    case 'bienvenida':
      return <Bienvenida {...props} />;
    case 'participantes':
      return <Participantes {...props} />;
    case 'elegirMundo':
      return (
        <ElegirMundo
          {...props}
          final={paso.final}
          alElegirGranja={() => irA(pasoHomeGranja())}
          alElegirSelva={() => irA(FLUJO.findIndex((x) => x.tipo === 'proximamente'))}
        />
      );
    case 'proximamente':
      return <Proximamente {...props} />;
    case 'mapa':
      // «Atrás» vuelve a la pantalla anterior; para ir a los mundos está «Salir»
      return <Mapa {...props} alRepetir={repetirAnimal} variante={paso.variante} mundo={paso.mundo} animal={paso.animal} ronda={paso.ronda} />;
    case 'historia':
      return <Historia {...props} id={paso.id} animal={paso.animal} ronda={paso.ronda} turno={paso.turno} />;
    case 'conocer':
      return <Conocer {...props} animal={paso.animal} modo={paso.modo} />;
    case 'equipo':
      return <Equipo {...props} turno={paso.turno} />;
    case 'deletreo':
      return <Adulto {...props} animal={paso.animal} modo="deletreo" />;
    case 'sena':
      return <Adulto {...props} animal={paso.animal} modo="sena" />;
    case 'sinSena':
      return <SinSena {...props} animal={paso.animal} />;
    case 'tutorial':
      return <Tutorial {...props} animal={paso.animal} parte={paso.parte} />;
    case 'cartas':
      return <Cartas {...props} animal={paso.animal} />;
    case 'logro':
      return <Logro {...props} id={paso.id} animal={paso.animal} ronda={paso.ronda} />;
    case 'celebracion':
      return <Celebracion {...props} id={paso.id} animal={paso.animal} ronda={paso.ronda} clave={`paso-${indice}`} />;
    case 'minirretoUnir':
      return <MinirretoUnir {...props} animales={paso.animales} />;
    case 'minirretoCompletar':
      return <MinirretoCompletar {...props} animales={paso.animales} />;
  }
}

export default function MotorJuego({ pasoInicial }: { pasoInicial?: number }) {
  const { paso } = useEstadoJuego();

  // #/paso/N (desarrollo)
  useEffect(() => {
    if (pasoInicial === undefined || Number.isNaN(pasoInicial)) return;
    irA(pasoInicial);
    history.replaceState(null, '', '#/'); // al recargar, seguir donde van
  }, [pasoInicial]);

  const indice = Math.max(0, Math.min(FLUJO.length - 1, paso));
  const avanzar = useCallback(() => siguiente(), []);
  const retroceder = useCallback(() => irA(juego.obtener().paso - 1), []);

  const pasoActual = FLUJO[indice];
  return (
    <Fragment key={indice}>
      <PantallaDe paso={pasoActual} indice={indice} props={{ avanzar, retroceder }} />
      {/* «Salir de la partida»: en todas las pantallas del nivel, arriba a la derecha y a la
          altura de la barra de progreso. Vuelve a Elegir mundo; el progreso ya está guardado. */}
      {!FUERA_DEL_NIVEL.includes(pasoActual.tipo) && (
        <BotonCircular tipo="salir" onClick={() => irA(PASO_MUNDOS)} style={{ position: 'absolute', left: BARRA.salirX, top: BARRA.botonY, zIndex: 150 }} />
      )}
    </Fragment>
  );
}

/** Pantallas que no son parte de una partida (no llevan «Salir») */
const FUERA_DEL_NIVEL: Paso['tipo'][] = ['portada', 'bienvenida', 'participantes', 'elegirMundo', 'proximamente'];

/** Nombre corto de un paso (para la lista del menú de desarrollo) */
export function describirPaso(p: Paso) {
  const extra = 'animal' in p && p.animal ? ` · ${p.animal}` : '';
  switch (p.tipo) {
    case 'mapa':
      return `mapa · ${p.variante}${extra}`;
    case 'historia':
    case 'logro':
    case 'celebracion':
      return `${p.tipo} · ${p.id}${extra}`;
    case 'equipo':
      return `equipo · ${p.turno}`;
    case 'tutorial':
      return `tutorial ${p.parte}${extra}`;
    case 'conocer':
      return `conocer · ${p.modo}${extra}`;
    case 'minirretoUnir':
    case 'minirretoCompletar':
      return `${p.tipo} · ${p.animales.join(', ')}`;
    default:
      return `${p.tipo}${extra}`;
  }
}

export { FLUJO };
