// ─────────────────────────────────────────────────────────────
// Historia.tsx — Pantallas de instrucciones: video de la intérprete
// (829×560, madera 20) + panel de texto (585×560) a su derecha.
//   ohNo G-006 · empecemosDeletrear G-009 · ahoraSena G-009 ·
//   rescatemos G-009/G-093 · botonAzul G-009-2 (adulto o niño) ·
//   calificarPadre G-010 · sigueCalificando G-039 · calificarNino G-058 ·
//   verTutorial G-059 · uneInstruccion G-177 · completaInstruccion G-192
// ─────────────────────────────────────────────────────────────
import type { ReactNode } from 'react';
import { BotonAccion, BotonValidacion, Escalar, EtiquetaAnimal, EtiquetaGif, FondoGranja, GifCalificar, PanelCompleto, type FuenteVideo } from '../../componentes';
import { ANIMALES } from '../../data/animales';
import type { IdHistoria } from '../../juego/flujo';
import { BotonVolver, VideoMadera, videoAnimal, videoHistoria, videoMinirreto } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { Imagen, PanelMadera, Pantalla, Texto } from '../base/Escena';
import { Vector } from '../base/Vectores';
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

const MANO = (x: number, y: number) => <Imagen src={DECOR.manoGuia} caja={[x, y, 111, 122]} />;

/** Video de una pantalla puente: el propio del animal y, si no existe, el general */
const videoPuente = (nombre: string, animal?: string): FuenteVideo =>
  animal && animal !== 'vaca' ? [`/videos/historia/${nombre}-${animal}.mp4`, `/videos/historia/${nombre}.mp4`] : `/videos/historia/${nombre}.mp4`;

export function Historia({ avanzar, retroceder, id, animal, ronda = 1, turno = 'adulto' }: PropsPantalla & { id: IdHistoria; animal?: string; ronda?: number; turno?: 'adulto' | 'nino' }) {
  const a = animal ? ANIMALES[animal] : undefined;
  const esVaca = !animal || animal === 'vaca';
  const continuar = (x = 1282) => <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: x, top: 850, width: 434, zIndex: 3 }} />;
  const volver = <BotonVolver x={202} y={857} onClick={retroceder} />;

  switch (id) {
    // ───── G-006 ¡Oh, no! ─────
    case 'ohNo':
      return (
        <Pantalla>
          <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />
          <Imagen src="/assets/mapa/arbustos.png" caja={[0, 912, 579, 168]} />
          <Imagen src="/assets/mapa/arbustos.png" caja={[1342, 912, 579, 168]} espejo />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(10, 72, 130, 0.2)' }} />
          <Marco x0={221} y0={206} video={videoHistoria('G-006')} completo={{ titulo: '¡Oh, no!', subtitulo: 'Los animales\nhan desaparecido', parrafo: '¿Nos ayudan a encontrarlos?' }} />
          <Imagen src={DECOR.zorrosPreocupados} caja={[24, 560, 561, 751]} z={3} />
          <Imagen src="/assets/mapa/zorros-buscando-2.png" caja={[1418, 673, 428, 556]} espejo z={3} />
          <BotonVolver x={657} y={828} onClick={retroceder} />
          <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} style={{ left: 912, top: 828, width: 403, zIndex: 3 }} />
        </Pantalla>
      );

    // ───── G-009 Pantallas puente: Empecemos a deletrear / Ahora hagamos la seña ─────
    case 'empecemosDeletrear':
    case 'ahoraSena': {
      const deletrear = id === 'empecemosDeletrear';
      const cual = esVaca ? 'primer' : 'siguiente';
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={videoPuente(deletrear ? 'G-009-deletrear' : 'G-009-sena', animal)}>
            <Texto caja={[56, 112, 473, 96]} tamano={48} peso={700} alto={1}>
              {deletrear ? '¡Empecemos por deletrear!' : '¡Ahora, hagamos la seña!'}
            </Texto>
            <Texto caja={[56, 236, 473, 200]} tamano={32} alto={1.1}>
              {deletrear ? (
                <>
                  Para encontrar nuestro {cual} animal, debemos <b>deletrear su nombre en LSC</b>
                </>
              ) : (
                <>
                  Estamos cerca de encontrar nuestro {cual} animal, ahora debemos aprender cómo es su <b>seña en LSC</b>
                </>
              )}
              <br />
              <br />
              <b style={{ fontSize: 40 }}>¡Vamos a aprender!</b>
            </Texto>
          </Marco>
          <Pestana animal={animal} x={1325} y={186} />
          <Imagen src={DECOR.adultoC} caja={[358, 563, 631, 813]} z={3} />
          <Imagen src={DECOR.ninoB} caja={[914, 745, 351, 553]} z={3} />
          {volver}
          {continuar()}
        </Pantalla>
      );
    }

    // ───── G-009 / G-093 ¡Rescatemos…! ─────
    case 'rescatemos':
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={videoAnimal(9, animal)}>
            <Texto caja={[56, 92, 473, 144]} tamano={48} peso={700} alto={1}>
              {esVaca ? '¡Rescatemos nuestro primer animal!' : '¡Rescatemos nuestro siguiente animal!'}
            </Texto>
            <Texto caja={[56, 268, 473, 200]} tamano={32} alto={1}>
              Ya conocemos la palabra <b>{a?.palabra}</b> en español y LSC
              {'\n\n'}
              <b style={{ fontSize: 40 }}>¡Es turno del adulto! {'\n'}</b>
              Deletrea el animal y luego haz su seña
            </Texto>
          </Marco>
          <Pestana animal={animal} x={1325} y={186} />
          <Imagen src={DECOR.adultoC} caja={[358, 563, 631, 813]} z={3} />
          <Imagen src={DECOR.ninoB} caja={[914, 745, 351, 553]} z={3} />
          {volver}
          {continuar()}
        </Pantalla>
      );

    // ───── G-009-2 ¡Tienen una pista! (antes de cada animal) ─────
    case 'botonAzul':
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={animal && animal !== 'vaca' ? [`/videos/historia/G-009-2-${animal}.mp4`, '/videos/historia/G-009-2.mp4'] : videoHistoria('G-009-2')}>
            {/* En singular: la pista es para quien tiene el turno */}
            <Texto caja={[56, 94, 473, 48]} tamano={48} peso={700} alto={1}>
              ¡Tienes una pista!
            </Texto>
            <Texto caja={[56, 158, 473, 64]} tamano={32} alto={1} alinear="center">
              Si no sabes cómo seguir, presiona el botón azul.
            </Texto>
            <GifPista />
            {esVaca && MANO(297, 383)}
          </Marco>
          <Pestana animal={animal} x={1325} y={186} />
          {/* Se resalta (con brillo) el zorro de quien tiene el turno: la pista es suya */}
          {turno === 'adulto' ? (
            <>
              <Vector nombre="adultoVector1" x={324} z={3} />
              <Imagen src={DECOR.ninoB} caja={[921, 739, 340, 536]} z={3} />
            </>
          ) : (
            <>
              <Imagen src={DECOR.adultoE} caja={[359, 565, 557, 810]} z={3} />
              <Vector nombre="ninoVector2" x={865} z={3} />
            </>
          )}
          {volver}
          {continuar()}
        </Pantalla>
      );

    // ───── G-010 / G-039 / G-058: calificar ─────
    case 'calificarPadre':
    case 'sigueCalificando':
    case 'calificarNino': {
      const titulo = id === 'sigueCalificando' ? '¡Sigue calificando!' : '¡Ahora tú calificarás!';
      const texto =
        id === 'calificarNino'
          ? 'Mira al niño y dinos si escribe bien el animal'
          : id === 'sigueCalificando'
            ? 'Mira al adulto y dinos si hace bien la seña'
            : 'Mira al adulto y dinos si hace bien las señas';
      const numero = { calificarPadre: 10, sigueCalificando: 39, calificarNino: 58 }[id];
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={221} y0={236} video={videoAnimal(numero, animal, id !== 'sigueCalificando')}>
            <Texto caja={[28, 88, 529, 48]} tamano={48} peso={700} alto={1} alinear={id === 'sigueCalificando' ? 'center' : 'left'}>
              {titulo}
            </Texto>
            <Texto caja={[65, 153, 456, 64]} tamano={32} alto={1} alinear="center">
              {texto}
            </Texto>
            <GifCalificar guia={esVaca} style={{ position: 'absolute', left: 65, top: 248 }} />
          </Marco>
          <Pestana animal={animal} x={1307} y={186} />
          {id === 'calificarNino' ? (
            <>
              <Vector nombre="adultoVector1" x={304} z={3} />
              <Imagen src={DECOR.ninoB} caja={[901, 739, 340, 536]} z={3} />
            </>
          ) : (
            <>
              <Imagen src={DECOR.adultoE} caja={[331, 565, 557, 810]} z={3} />
              <Vector nombre="ninoVector2" x={830} z={3} />
            </>
          )}
          {volver}
          {continuar(1265)}
        </Pantalla>
      );
    }

    // ───── G-059 ¡Es tu turno! (tutorial) ─────
    case 'verTutorial':
      return (
        <Pantalla>
          <FondoGranja escena="campo" />
          <Marco x0={200} y0={205} video={videoHistoria('G-059')} completo={{ titulo: '¡Es tu turno!', subtitulo: 'Escribe el nombre de nuestro animal', parrafo: <>Miremos juntos el <b>TUTORIAL</b></> }} />
          <Pestana animal={animal} x={1286} y={155} />
          <Imagen src={DECOR.zorrosPreocupados} caja={[75, 619, 561, 751]} z={3} />
          <Vector nombre="ninoVector3" x={1321} z={3} />
          <BotonVolver x={636} y={827} onClick={retroceder} />
          <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 887, top: 827, width: 434, zIndex: 3 }} />
        </Pantalla>
      );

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
          <Imagen src={DECOR.adultoC} caja={[358, 563, 631, 813]} z={3} />
          <Imagen src={DECOR.ninoB} caja={[914, 745, 351, 553]} z={3} />
          {une ? volver : <BotonVolver x={100} y={857} onClick={retroceder} circular />}
          {continuar()}
        </Pantalla>
      );
    }
  }
}
