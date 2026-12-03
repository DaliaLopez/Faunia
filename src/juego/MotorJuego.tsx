// ─────────────────────────────────────────────────────────────
// MotorJuego.tsx — Recorre el flujo del juego (flujo.ts: Granja y Selva) y
// muestra la pantalla de cada paso, con el tema de su mundo (ContextoMundo). El paso actual se guarda en localStorage, así
// que al recargar la página se sigue donde iban.
//
// Para desarrollo: #/paso/25 salta directo al paso 25 (ver la lista en
// el menú de desarrollo, #/dev).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect } from 'react';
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
import { FLUJO_JUEGO, MUNDO_DE_PASO, type Paso } from './flujo';
import { ContextoMundo } from './mundo';
import type { IdMundo } from '../data/animales';

const FLUJO = FLUJO_JUEGO;

function irA(paso: number) {
  const destino = Math.max(0, Math.min(FLUJO.length - 1, paso));
  const p = FLUJO[destino];
  // Al terminar la Granja se desbloquea la Selva (queda guardado)
  const desbloquear = (p.tipo === 'mapa' && p.variante === 'consiguieron' && p.mundo === 'granja') || (p.tipo === 'elegirMundo' && p.final);
  juego.actualizar((e) => ({ paso: destino, pasoMaximo: Math.max(e.pasoMaximo ?? 0, destino), selvaDesbloqueada: e.selvaDesbloqueada || desbloquear }));
}

/** Pantalla de los mundos (G-004) */
const PASO_MUNDOS = FLUJO.findIndex((p) => p.tipo === 'elegirMundo' && !p.final);

/** Primer y último paso del nivel de cada mundo (del mapa inicial a «¡Consiguieron…!») */
function rangoNivel(mundo: IdMundo): [number, number] {
  const inicio = FLUJO.findIndex((p) => p.tipo === 'mapa' && p.mundo === mundo && p.variante === 'perdidos');
  const fin = FLUJO.findIndex((p) => p.tipo === 'mapa' && p.mundo === mundo && p.variante === 'consiguieron');
  return [inicio, fin];
}

/**
 * "Home" de un mundo: el último mapa de ese mundo al que han llegado (o su mapa
 * inicial si todavía no han entrado). pasoMaximo es de todo el juego, así que se
 * busca dentro del nivel del mundo.
 */
function pasoHome(mundo: IdMundo) {
  const { pasoMaximo } = juego.obtener();
  const [inicio, fin] = rangoNivel(mundo);
  for (let i = Math.min(pasoMaximo, fin); i >= inicio; i--) if (FLUJO[i].tipo === 'mapa') return i;
  return inicio;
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
    const home = pasoHome(p.mundo);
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
          alElegirGranja={() => irA(pasoHome('granja'))}
          alElegirSelva={() => irA(pasoHome('selva'))}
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
    <ContextoMundo.Provider value={MUNDO_DE_PASO[indice]} key={indice}>
      <PantallaDe paso={pasoActual} indice={indice} props={{ avanzar, retroceder }} />
      {/* «Salir de la partida»: en todas las pantallas del nivel, arriba a la derecha y a la
          altura de la barra de progreso. Vuelve a Elegir mundo; el progreso ya está guardado. */}
      {!FUERA_DEL_NIVEL.includes(pasoActual.tipo) && (
        // data-tema: el botón lleva el estilo de su mundo (madera / piedra).
        // zIndex 0: queda por encima del fondo pero DETRÁS de los animales y dibujos que se
        // asoman en esa esquina (p. ej. el animal de la tarjeta de la intérprete en las cartas)
        <div data-tema={MUNDO_DE_PASO[indice]} style={{ position: 'absolute', left: BARRA.salirX, top: BARRA.botonY, zIndex: 0 }}>
          <BotonCircular tipo="salir" onClick={() => irA(PASO_MUNDOS)} />
        </div>
      )}
    </ContextoMundo.Provider>
  );
}

/** Pantallas que no son parte de una partida (no llevan «Salir») */
const FUERA_DEL_NIVEL: Paso['tipo'][] = ['portada', 'bienvenida', 'participantes', 'elegirMundo', 'proximamente'];

/** Nombre corto de un paso (para la lista del menú de desarrollo) */
export function describirPaso(p: Paso) {
  const extra = 'animal' in p && p.animal ? ` · ${p.animal}` : '';
  switch (p.tipo) {
    case 'mapa':
      return `mapa ${p.mundo} · ${p.variante}${extra}`;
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
