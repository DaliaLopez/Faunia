// ─────────────────────────────────────────────────────────────
// Historia.tsx — Pantallas de instrucciones: video de la intérprete
// (829×560, madera 20) + panel de texto (585×560) a su derecha.
//   ohNo G-006 · empecemosDeletrear / ahoraSena (puentes G-009) ·
//   rescatemos · horaPracticar · aprendamosEscribir · vamosIntentarlo ·
//   botonAzul G-009-2 «¡Usa tus pistas!» (adulto o niño) ·
//   calificarPadre / sigueCalificando G-010 · calificarNino G-058 ·
//   uneInstruccion G-177 · completaInstruccion G-192
// ─────────────────────────────────────────────────────────────
import type { ReactNode } from 'react';
import { BotonAccion, BotonValidacion, Escalar, EtiquetaAnimal, EtiquetaGif, FondoGranja, GifCalificar, PanelCompleto, type FuenteVideo } from '../../componentes';
import { ANIMALES } from '../../data/animales';
import type { IdHistoria } from '../../juego/flujo';
import { BotonVolver, VideoMadera, videoAnimal, videoHistoria, videoMinirreto } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
import { ZorroSelva } from '../base/Vectores';
import { useMundo } from '../../juego/mundo';
import { Imagen, PanelMadera, Pantalla, Texto, type Caja } from '../base/Escena';
import type { PropsPantalla } from '../tipos';

/** Video + panel de texto. El panel va 893 px a la derecha del video. */
function Marco({ x0, y0, video, children, completo }: { x0: number; y0: number; video: FuenteVideo; children?: ReactNode; completo?: { titulo: string; subtitulo: string; parrafo: ReactNode } }) {
  return (
    <>
      <VideoMadera caja={[x0, y0, 829, 560]} video={video} />
      {completo ? (
        // En estas pantallas el título del panel va en 70 px y el relleno es crema
        <PanelCompleto {...completo} className="panel-completo--historia" style={{ position: 'absolute', left: x0 + 893, top: y0, width: 585, height: 560, zIndex: 2 }} />
      ) : (
        <PanelMadera caja={[x0 + 893, y0, 585, 560]} grosor={20} style={{ zIndex: 2 }}>
          {children}
        </PanelMadera>
      )}
    </>
  );
}

/** Pestaña con la carita del animal, arriba a la derecha del panel */
function Pestana({ animal, x, y }: { animal?: string; x: number; y: number }) {
  const a = animal ? ANIMALES[animal] : undefined;
  if (!a) return null;
  return <EtiquetaAnimal imagen={a.icono} style={{ position: 'absolute', left: x, top: y, zIndex: 3 }} />;
}

/** Recuadro "GIF" con el botón azul de pista (G-009-2) */
function GifPista() {
  return (
    <div style={{ position: 'absolute', left: 147, top: 257, width: 291, height: 278, borderRadius: 29, background: 'var(--arena-claro)' }}>
      <EtiquetaGif style={{ position: 'absolute', left: 22, top: 16 }} />
      <div style={{ position: 'absolute', left: 22, top: 61, width: 248, height: 198, borderRadius: 16, background: '#fffbf4' }}>
        <Escalar ancho={120} alto={120} escala={154 / 120} style={{ position: 'absolute', left: 47, top: 22 }}>
          <BotonValidacion tipo="pista" estado="activo" />
        </Escalar>
      </div>
    </div>
  );
}

/** Mano guía que aparece, toca el botón de pista dos veces y desaparece, una y otra vez */
const MANO = (x: number, y: number) => (
  <img className="mano-aparece" src={DECOR.manoGuia} alt="" style={{ position: 'absolute', left: x, top: y, width: 111, height: 122, pointerEvents: 'none' }} />
);

/** Video de una pantalla puente: el propio del animal y, si no existe, el general */
const videoPuente = (nombre: string, animal?: string): FuenteVideo =>
  animal && animal !== 'vaca' ? [`/videos/historia/${nombre}-${animal}.mp4`, `/videos/historia/${nombre}.mp4`] : `/videos/historia/${nombre}.mp4`;

// ───── Zorros de las pantallas con intérprete (versión de Figma: más pequeños para no tapar las manos) ─────
// Las cajas mantienen la proporción de cada imagen; el adulto siempre se ve más grande que el niño.
const Z = '/assets/zorros';
const POSES = {
  adultoNeutro: { src: `${Z}/adulto-neutral.png`, caja: [440, 600, 380, 572] as Caja },
  adultoPuno: { src: DECOR.adultoC, caja: [420, 590, 440, 567] as Caja },
  adultoLupa: { src: '/assets/decor/adulto-vector-1.svg', caja: [380, 690, 500, 390] as Caja }, // trae su destello
  ninoNeutro: { src: `${Z}/nino-neutral.png`, caja: [880, 720, 290, 457] as Caja },
  ninoPuno: { src: '/assets/decor/nino-d.png', caja: [875, 705, 300, 469] as Caja },
  ninoLupa: { src: '/assets/decor/nino-vector-2.svg', caja: [835, 734, 440, 346] as Caja }, // trae su destello
};
type Pose = keyof typeof POSES;

/**
 * Zorros de la Selva en estas pantallas (Figma "Screens 3 SELVA": S-002…S-006). Son grupos
 * de vectores que se salen por abajo; los del turno traen el resplandor dibujado.
 */
function ZorrosSelva({ adulto, nino, destello }: { adulto: Pose; nino: Pose; destello?: 'adulto' | 'nino' }) {
  // Turno del niño (S-055, S-058, S-006 del niño): el adulto neutro más alto y, según el caso,
  // el niño con el puño y su resplandor o el niño explorador
  if (adulto === 'adultoLupa')
    return (
      <>
        <ZorroSelva nombre="adultoLupaBrillo" x={447} />
        <Imagen src={SELVA.ninoExplorador} caja={[851, 696, 345, 577]} z={3} />
      </>
    );
  if (destello === 'nino')
    return (
      <>
        <ZorroSelva nombre="adultoNeutroAlto" x={428} />
        <ZorroSelva nombre="ninoPunoBrillo" x={834} />
      </>
    );
  let izq: ReactNode;
  if (destello === 'adulto') izq = adulto === 'adultoPuno' ? <ZorroSelva nombre="adultoPunoBrillo" x={429} /> : <ZorroSelva nombre="adultoNeutroBrillo" x={411} />;
  else izq = <ZorroSelva nombre="adultoNeutro" x={405} />;
  const der = nino === 'ninoNeutro' ? <Imagen src={SELVA.ninoExplorador} caja={[885, 736, 373, 624]} z={3} /> : <ZorroSelva nombre="ninoLupaBrillo" x={865} />;
  return (
    <>
      {izq}
      {der}
    </>
  );
}

/** Los dos zorros. `destello`: el que tiene el turno lleva el resplandor azul. */
function Zorros({ adulto, nino, destello }: { adulto: Pose; nino: Pose; destello?: 'adulto' | 'nino' }) {
  if (useMundo() === 'selva') return <ZorrosSelva adulto={adulto} nino={nino} destello={destello} />;
  return (
    <>
      {([adulto, nino] as Pose[]).map((pose, i) => (
        <Imagen
          key={pose}
          src={POSES[pose].src}
          caja={POSES[pose].caja}
          z={3}
          ajuste="contain"
          style={destello === (i === 0 ? 'adulto' : 'nino') ? { filter: 'var(--destello-turno)' } : undefined}
        />
      ))}
    </>
  );
}

/** Pantalla con intérprete + panel de texto (título, párrafo, cierre en negrita) */
function PantallaTexto({
  video,
  animal,
  titulo,
  parrafo,
  cierre,
  detalle,
  zorros,
  volver,
  continuar,
}: {
  video: FuenteVideo;
  animal?: string;
  titulo: string;
  parrafo: ReactNode;
  cierre: string;
  detalle?: string;
  zorros: ReactNode;
  volver: ReactNode;
  continuar: ReactNode;
}) {
  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <Marco x0={221} y0={236} video={video}>
        <Texto caja={[56, 88, 473, 150]} tamano={48} peso={700} alto={1}>
          {titulo}
        </Texto>
        {/* Debajo de un título de hasta 3 líneas */}
        <Texto caja={[56, 254, 473, 240]} tamano={32} alto={1.1}>
          {parrafo}
          <br />
          <br />
          <b style={{ fontSize: 36 }}>{cierre}</b>
          {detalle && (
            <>
              <br />
              {detalle}
            </>
          )}
        </Texto>
      </Marco>
      <Pestana animal={animal} x={1325} y={186} />
      {zorros}
      {volver}
      {continuar}
    </Pantalla>
  );
}

export function Historia({ avanzar, retroceder, id, animal, ronda = 1, turno = 'adulto' }: PropsPantalla & { id: IdHistoria; animal?: string; ronda?: number; turno?: 'adulto' | 'nino' }) {
  const a = animal ? ANIMALES[animal] : undefined;
  const selva = useMundo() === 'selva';
  // El primer animal de cada mundo (vaca, mono): «primer animal», manos guía y videos de la vaca
  const esVaca = !a || a.tutorial;
  const cual = esVaca ? 'primer' : 'siguiente';
  const continuar = (x = 1282) => <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: x, top: 850, width: 434, zIndex: 3 }} />;
  const volver = <BotonVolver x={202} y={857} onClick={retroceder} />;
  const comun = { animal, volver, continuar: continuar() };

  switch (id) {
    // ───── G-006 ¡Oh, no! ─────
    case 'ohNo':
      return (
        <Pantalla>
          {selva ? (
            // S-002: la selva con pasto (sin velo) y los zorros con lupa a los lados
            <FondoGranja />
          ) : (
            <>
              <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />
              <Imagen src="/assets/mapa/arbustos.png" caja={[0, 912, 579, 168]} />
              <Imagen src="/assets/mapa/arbustos.png" caja={[1342, 912, 579, 168]} espejo />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(10, 72, 130, 0.2)' }} />
            </>
          )}
          <Marco
            x0={221}
            y0={206}
            video={videoHistoria('G-006')}
            completo={{ titulo: '¡Oh, no!', subtitulo: selva ? 'Los animales\nse han escondido' : 'Los animales\nhan desaparecido', parrafo: '¿Nos ayudan a encontrarlos?' }}
          />
          {selva ? (
            <>
              <Imagen src={SELVA.adultoLupa} caja={[88, 616, 493, 696]} z={3} />
              <Imagen src={SELVA.ninoLupa} caja={[1417, 725, 365, 516]} z={3} />
            </>
          ) : (
            <>
              <Imagen src={DECOR.zorrosPreocupados} caja={[24, 560, 561, 751]} z={3} />
              <Imagen src="/assets/mapa/zorros-buscando-2.png" caja={[1418, 673, 428, 556]} espejo z={3} />
            </>
          )}
          <BotonVolver x={657} y={828} onClick={retroceder} />
          <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} style={{ left: 912, top: 828, width: 403, zIndex: 3 }} />
        </Pantalla>
      );

    // ───── G-009 Empecemos por deletrear (vaca) / Sigamos deletreando (los demás) ─────
    case 'empecemosDeletrear':
      return (
        <PantallaTexto
          {...comun}
          video={videoPuente('G-009-deletrear', animal)}
          titulo={esVaca ? '¡Empecemos por deletrear!' : '¡Sigamos deletreando!'}
          parrafo={
            <>
              Para encontrar nuestro {cual} animal, debemos <b>deletrear su nombre en LSC</b>
            </>
          }
          cierre="¡Vamos a aprender!"
          // Selva (S-003): el adulto ya levanta el puño
          zorros={selva ? <ZorrosSelva adulto="adultoPuno" nino="ninoNeutro" destello="adulto" /> : <Zorros adulto="adultoNeutro" nino="ninoNeutro" />}
        />
      );

    // ───── G-009 ¡Ahora, hagamos la seña! ─────
    case 'ahoraSena':
      return (
        <PantallaTexto
          {...comun}
          video={videoPuente('G-009-sena', animal)}
          titulo="¡Ahora, hagamos la seña!"
          parrafo={
            <>
              Estamos cerca de encontrar nuestro {cual} animal, ahora debemos aprender cómo es su <b>seña en LSC</b>
            </>
          }
          cierre="¡Vamos a aprender!"
          zorros={<Zorros adulto="adultoNeutro" nino="ninoNeutro" />}
        />
      );

    // ───── G-009 ¡Rescatemos…! (antes del deletreo) ─────
    case 'rescatemos':
      return (
        <PantallaTexto
          {...comun}
          // «Ya conocen cómo se escribe y se hace en lengua de señas»: sirve para todos los animales
          video={videoAnimal(9, animal, true)}
          titulo={`¡Rescatemos nuestro ${cual} animal!`}
          parrafo={
            <>
              Ya conocemos cómo se deletrea la palabra <b>{a?.palabra}</b> en LSC
            </>
          }
          cierre="¡Es turno del adulto!"
          detalle="Deletrea el animal"
          zorros={<Zorros adulto="adultoPuno" nino="ninoNeutro" destello="adulto" />}
        />
      );

    // ───── G-009 ¡Hora de practicar! (antes de la seña) ─────
    case 'horaPracticar':
      return (
        <PantallaTexto
          {...comun}
          video={videoPuente('G-009-practicar', animal)}
          titulo="¡Hora de practicar!"
          parrafo={
            <>
              Ya conocen la seña de la <b>{a?.palabra}</b> en LSC
            </>
          }
          cierre="¡Es turno del adulto!"
          detalle="Haz la seña del animal"
          zorros={<Zorros adulto="adultoPuno" nino="ninoNeutro" destello="adulto" />}
        />
      );

    // ───── ¡Aprendamos a escribir! (niño, antes del tutorial; solo la vaca) ─────
    case 'aprendamosEscribir':
      return (
        <PantallaTexto
          {...comun}
          // «¡Ahora es tu turno! Ayúdanos a escribir el nombre…» (antes en «Ver tutorial», que Figma quitó)
          video={videoHistoria('G-059')}
          titulo="¡Aprendamos a escribir!"
          parrafo={
            <>
              Ya casi encontramos nuestro {cual} animal. Veamos cómo <b>escribir su nombre en español</b>
            </>
          }
          cierre="¡Miremos juntos el tutorial!"
          zorros={
            selva ? (
              <>
                <ZorroSelva nombre="adultoNeutroAlto" x={427} y={617} />
                <Imagen src={SELVA.ninoExplorador} caja={[856, 683, 373, 624]} z={3} />
              </>
            ) : (
              <Zorros adulto="adultoNeutro" nino="ninoNeutro" />
            )
          }
        />
      );

    // ───── ¡Vamos a intentarlo! (niño, antes de las cartas) ─────
    case 'vamosIntentarlo':
      return (
        <PantallaTexto
          {...comun}
          video={videoPuente('G-009-intentarlo', animal)}
          titulo="¡Vamos a intentarlo!"
          parrafo={
            <>
              Ya sabemos cómo se escribe <b>{a?.palabra}</b>
            </>
          }
          cierre="¡Es turno del niño!"
          detalle="Forma el nombre del animal con las tarjetas"
          zorros={<Zorros adulto="adultoNeutro" nino="ninoPuno" destello="nino" />}
        />
      );

    // ───── G-009-2 ¡Usa tus pistas! (adulto o niño) ─────
    case 'botonAzul':
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={animal && animal !== 'vaca' ? [`/videos/historia/G-009-2-${animal}.mp4`, '/videos/historia/G-009-2.mp4'] : videoHistoria('G-009-2')}>
            <Texto caja={[56, 94, 473, 48]} tamano={48} peso={700} alto={1} alinear="center">
              ¡Usa tus pistas!
            </Texto>
            <Texto caja={[56, 158, 473, 64]} tamano={32} alto={1} alinear="center">
              Si no sabes qué hacer, presiona el botón azul
            </Texto>
            <GifPista />
            {/* La mano sale con todos los animales: es la instrucción del botón */}
            {MANO(297, 383)}
          </Marco>
          <Pestana animal={animal} x={1325} y={186} />
          {/* El resplandor azul va en el zorro de quien tiene el turno: la pista es suya */}
          {turno === 'adulto' ? (
            <Zorros adulto="adultoNeutro" nino="ninoNeutro" destello="adulto" />
          ) : selva ? (
            // Selva, pista del niño (S-006 del niño): adulto neutro y el niño explorador
            <>
              <ZorroSelva nombre="adultoNeutroAlto" x={471} />
              <Imagen src={SELVA.ninoExplorador} caja={[877, 670, 364, 609]} z={3} />
            </>
          ) : (
            <Zorros adulto="adultoNeutro" nino="ninoPuno" destello="nino" />
          )}
          {volver}
          {continuar()}
        </Pantalla>
      );

    // ───── G-010 / G-058: ¡Ahora tú calificarás! ─────
    case 'calificarPadre':
    case 'sigueCalificando':
    case 'calificarNino': {
      const texto =
        id === 'calificarNino'
          ? 'Mira al niño y dinos si escribe bien el animal'
          : id === 'sigueCalificando'
            ? 'Mira al adulto y dinos si hace bien la seña'
            : 'Mira al adulto y dinos si hace bien el deletreo';
      // La seña usa el mismo video que el deletreo (G-010)
      const video = id === 'calificarNino' ? videoAnimal(58, animal, true) : videoAnimal(10, animal, true);
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={video}>
            <Texto caja={[28, 88, 529, 48]} tamano={48} peso={700} alto={1} alinear="center">
              ¡Ahora tú calificarás!
            </Texto>
            <Texto caja={[65, 153, 456, 64]} tamano={32} alto={1} alinear="center">
              {texto}
            </Texto>
            {/* La mano (de un botón al otro) sale con todos los animales */}
            <GifCalificar guia style={{ position: 'absolute', left: 65, top: 248 }} />
          </Marco>
          <Pestana animal={animal} x={1307} y={186} />
          {/* Se resalta (con lupa y destello) a quien califica */}
          {id === 'calificarNino' ? <Zorros adulto="adultoLupa" nino="ninoNeutro" /> : <Zorros adulto="adultoNeutro" nino="ninoLupa" />}
          {volver}
          {continuar(1265)}
        </Pantalla>
      );
    }

    // ───── G-177 / G-192: instrucciones de los minirretos ─────
    case 'uneInstruccion':
    case 'completaInstruccion': {
      const une = id === 'uneInstruccion';
      return (
        <Pantalla>
          <FondoGranja escena={une ? 'campo' : 'establo'} />
          <Marco x0={221} y0={236} video={videoMinirreto(une ? 177 : 192, ronda)}>
            <Texto caja={[56, une ? 147 : 131, 473, 96]} tamano={48} peso={700} alto={1}>
              {une ? '¡Une cada animal con su seña!' : '¡Completa la palabra!'}
            </Texto>
            <Texto caja={[56, une ? 275 : 259, 473, 170]} tamano={32} alto={1}>
              {une ? 'Haz clic en el animal y luego en su seña para unirlos' : 'Encuentren la letra que falta y pasen su tarjeta por el lector'}
              {'\n\n'}
              <b style={{ fontSize: 40 }}>{une ? '¡Trabajen en equipo!' : '¿Listos para el reto?'}</b>
            </Texto>
          </Marco>
          {selva ? (
            // Selva: los dos con su resplandor (¡Trabajen en equipo!)
            <>
              <ZorroSelva nombre="adultoPunoBrilloB" x={une ? 430 : 411} y={une ? 633 : 647} />
              <ZorroSelva nombre="ninoBrillo" x={une ? 939 : 920} y={une ? 732 : 746} />
            </>
          ) : (
            <Zorros adulto="adultoNeutro" nino="ninoNeutro" />
          )}
          {une ? volver : <BotonVolver x={100} y={857} onClick={retroceder} circular />}
          {continuar()}
        </Pantalla>
      );
    }
  }
}
