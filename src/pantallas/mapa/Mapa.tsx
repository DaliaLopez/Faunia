// ─────────────────────────────────────────────────────────────
// Mapa.tsx — Mapa de la granja en todas sus variantes:
//   perdidos      G-005  animales perdidos (zorros buscando) + «Continuar»
//   buscar        G-007 / G-091  "¿Cómo encontramos…?" (tocar la silueta verde)
//   actualizado   G-090 / G-174  animal recuperado (barra del nivel + álbum)
//   anuncioReto   G-175  "¡Un reto los espera…!"
//   anuncioUltimo G-206  "¡Solo falta un reto…!"
//   trasMinirreto G-205 / G-236  zorros chocando los cinco (barra + álbum)
//   consiguieron  G-238  "¡Consiguieron todos los animales!"
// ─────────────────────────────────────────────────────────────
import { BotonAccion, Gallinero, Zorro, rutaAnimal } from '../../componentes';
import { ANIMALES, MUNDOS, type Animal, type EnMapa, type IdMundo } from '../../data/animales';
import type { VarianteMapa } from '../../juego/flujo';
import { useEstadoJuego } from '../../juego/estado';
import { BARRA, BotonVolver, DialogoEn, ProgresoNivel, VideoMadera, videoHistoria } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { En, Imagen, Pantalla, type Caja } from '../base/Escena';
import type { PropsPantalla } from '../tipos';
import { RETRASO_VIDEO_ENCUENTRO } from '../../config';

const M = '/assets/mapa';

/**
 * Orden de las capas del mapa de la granja (como en Figma):
 * fondo, establo, estanque → vaca → casita → gato → arbustos → pato → «?» → gallinero → pavo
 */
const CAPA_ANIMAL: Record<string, number> = { vaca: 2, gato: 4, pato: 6, pavo: 9 };
const CAPA = { casita: 3, arbustos: 5, pregunta: 7, gallinero: 8, encima: 10, velo: 20, frente: 30 };

type Familia = 'actualizado' | 'buscar' | 'final';

/** Animal ya rescatado: se puede tocar para volver a jugarlo */
function AnimalRescatado({ en, z, nombre, alTocar }: { en: EnMapa; z: number; nombre: string; alTocar?: () => void }) {
  const [x, y, w, h] = en.caja;
  return (
    <button className="silueta-mapa" onClick={alTocar} disabled={!alTocar} style={{ left: x, top: y, width: w, height: h, zIndex: z }} aria-label={`Volver a jugar: ${nombre}`}>
      <img src={rutaAnimal(en.imagen)} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
    </button>
  );
}

/** El escenario: fondo, edificios y cada animal (silueta con «?» o recuperado). */
function Escenario({ mundo, rescatados, familia, resaltado, alTocar, alRepetir }: { mundo: IdMundo; rescatados: string[]; familia: Familia; resaltado?: string; alTocar?: () => void; alRepetir?: (animal: string) => void }) {
  const animales = MUNDOS[mundo].animales.map((id) => ANIMALES[id]).filter(Boolean);
  return (
    <>
      <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />
      <Imagen src={`${M}/establo.png`} caja={[129, 117, 713, 519]} z={1} />
      <Imagen src={`${M}/estanque.png`} caja={[1025, 297, 573, 304]} z={1} />
      <Imagen src={`${M}/casita.png`} caja={[111, 525, 528, 411]} z={CAPA.casita} />
      <Imagen src={`${M}/arbustos.png`} caja={[0, 912, 579, 168]} z={CAPA.arbustos} />
      <Imagen src={`${M}/arbustos.png`} caja={[1341, 912, 579, 168]} espejo z={CAPA.arbustos} />
      <div style={{ position: 'absolute', left: 1266, top: 479, zIndex: CAPA.gallinero, pointerEvents: 'none' }}>
        <Gallinero />
      </div>
      {animales.map((a) => {
        const z = CAPA_ANIMAL[a.id] ?? CAPA.encima;
        if (rescatados.includes(a.id)) {
          const en = familia === 'actualizado' ? a.mapa.recuperado : familia === 'final' ? a.mapa.recuperadoFinal : a.mapa.recuperadoBuscar;
          return <AnimalRescatado key={a.id} en={en} z={z} nombre={a.palabra} alTocar={alRepetir ? () => alRepetir(a.id) : undefined} />;
        }
        const buscar = resaltado === a.id;
        return (
          <div key={a.id}>
            {buscar ? (
              // La silueta que hay que tocar queda encima del velo, en verde
              <button className="silueta-mapa silueta-mapa--buscar" onClick={alTocar} style={{ left: a.mapa.caja[0], top: a.mapa.caja[1], width: a.mapa.caja[2], height: a.mapa.caja[3], zIndex: CAPA.velo + 1 }} aria-label={`Buscar ${a.palabra}`}>
                <img src={`/assets/animales/${a.mapa.silueta}-verde.svg`} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
              </button>
            ) : (
              <Imagen src={rutaAnimal(a.mapa.silueta)} caja={a.mapa.caja} z={z} />
            )}
            <span className="pregunta-mapa" style={{ left: a.mapa.pregunta[0], top: a.mapa.pregunta[1], zIndex: buscar ? CAPA.velo + 2 : CAPA.pregunta }}>
              ?
            </span>
          </div>
        );
      })}
    </>
  );
}

/** Velo azul (#0a4882 al 20 %) de las pantallas con diálogo */
function Velo() {
  // Deja pasar los clics (se pueden tocar los animales rescatados)
  return <div style={{ position: 'absolute', inset: 0, background: 'rgba(10, 72, 130, 0.2)', zIndex: CAPA.velo, pointerEvents: 'none' }} />;
}

/** Contenido que va por encima de todo */
/**
 * Contenido que va por encima de todo. La capa cubre toda la pantalla, así que
 * deja pasar los clics (para poder tocar la silueta verde); solo sus botones
 * los reciben.
 */
function Frente({ children }: { children: React.ReactNode }) {
  return (
    <div className="mapa-frente" style={{ position: 'absolute', inset: 0, zIndex: CAPA.frente, pointerEvents: 'none' }}>
      {children}
    </div>
  );
}

function Mano({ caja, espejo }: { caja: Caja; espejo?: boolean }) {
  return (
    <En caja={caja} espejo={espejo} style={{ pointerEvents: 'none' }}>
      <img className="mano-guia-animada" src={DECOR.manoGuia} alt="" style={{ width: '100%', height: '100%' }} />
    </En>
  );
}

/**
 * El mapa es el "home" de la granja: el botón atrás lleva a los mundos y los
 * animales ya rescatados se pueden tocar para volver a jugarlos (alRepetir).
 */
export function Mapa({ avanzar, retroceder, variante, mundo, animal, alRepetir }: PropsPantalla & { variante: VarianteMapa; mundo: IdMundo; animal?: string; ronda?: number; alRepetir?: (animal: string) => void }) {
  const { rescatados } = useEstadoJuego();
  const datos: Animal | undefined = animal ? ANIMALES[animal] : undefined;
  // Barra de progreso con el álbum a su derecha: en todos los mapas del nivel
  // (home, búsqueda del animal, anuncios del reto, final), menos el inicial G-005
  const conBarra = variante !== 'perdidos';

  const familia: Familia = variante === 'actualizado' || variante === 'trasMinirreto' ? 'actualizado' : variante === 'consiguieron' || variante === 'anuncioUltimo' ? 'final' : 'buscar';

  return (
    <Pantalla>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Escenario mundo={mundo} rescatados={rescatados} familia={familia} resaltado={variante === 'buscar' ? animal : undefined} alTocar={avanzar} alRepetir={alRepetir} />

        {variante === 'perdidos' && (
          <>
            <Velo />
            <Frente>
              <Imagen src={`${M}/zorros-buscando-1.png`} caja={[609, 377, 438, 586]} />
              <Imagen src={`${M}/zorros-buscando-2.png`} caja={[932, 540, 323, 420]} />
              {/* G-005: ya no avanza solo ni tocando el fondo, solo con este botón (es el inicio: lo señala la mano) */}
              <BotonAccion color="azul" texto="Continuar" onClick={avanzar} guiado style={{ left: 743, top: 850, width: 434 }} />
              <Mano caja={[1095, 912, 111, 122]} />
            </Frente>
          </>
        )}

        {variante === 'buscar' && datos?.mapa.busqueda && <Busqueda animal={datos} />}

        {variante === 'actualizado' && datos && (
          <>
            {(['adulto', 'nino'] as const).map((rol) => {
              const c = datos.mapa.celebran[rol];
              return <Imagen key={rol} src={DECOR[c.decor]} caja={c.caja} espejo={c.espejo} z={c.detras ? CAPA.casita - 1 : CAPA.encima} />;
            })}
            <Frente>
              <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 743, top: 862, width: 434 }} />
            </Frente>
          </>
        )}

        {(variante === 'anuncioReto' || variante === 'anuncioUltimo') && <AnuncioReto ultimo={variante === 'anuncioUltimo'} avanzar={avanzar} />}

        {variante === 'trasMinirreto' && (
          <Frente>
            <Imagen src={DECOR.zorrosChocaCinco} caja={[586, 297, 680, 638]} />
            <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 743, top: 862, width: 434 }} />
          </Frente>
        )}

        {variante === 'consiguieron' && (
          <Frente>
            <Imagen src={DECOR.zorrosChocaCinco} caja={[311, 219, 680, 638]} />
            <VideoMadera caja={[1183, 416, 559, 355]} video={videoHistoria('G-238')} />
            <DialogoEn caja={[218, 769, 895, 208]}>¡Consiguieron todos los animales! Pueden avanzar al siguiente nivel</DialogoEn>
            <BotonAccion color="verde" texto="Explorar" onClick={avanzar} style={{ left: 1251, top: 843, width: 424 }} />
          </Frente>
        )}

        <div style={{ position: 'absolute', zIndex: CAPA.frente + 1 }}>
          <BotonVolver x={BARRA.atrasX} y={BARRA.botonY} onClick={retroceder} />
        </div>
        {conBarra && (
          <div style={{ position: 'absolute', zIndex: CAPA.frente + 1 }}>
            <ProgresoNivel mundo={mundo} conAlbum />
          </div>
        )}
      </div>
    </Pantalla>
  );
}

/** G-007 / G-091: velo, intérprete, zorros buscando y la silueta verde para tocar */
function Busqueda({ animal }: { animal: Animal }) {
  const b = animal.mapa.busqueda!;
  return (
    <>
      <Velo />
      <Frente>
        {/* Pantalla de encuentro: el video espera 2,5 s para que se alcancen a ubicar */}
        <VideoMadera caja={b.video} video={videoHistoria({ vaca: 'G-007', pato: 'G-091' }, animal.id)} retraso={RETRASO_VIDEO_ENCUENTRO} />
        {b.adulto.pose ? (
          <div style={{ position: 'absolute', left: b.adulto.caja[0], top: b.adulto.caja[1] }}>
            <Zorro pose={b.adulto.pose} ancho={b.adulto.caja[2]} />
          </div>
        ) : (
          <Imagen src={`${M}/adulto-buscando.png`} caja={b.adulto.caja} espejo={b.adulto.espejo} />
        )}
        <Imagen src={`${M}/nino-buscando.png`} caja={b.nino.caja} espejo={b.nino.espejo} />
        <DialogoEn caja={b.dialogo}>{b.texto}</DialogoEn>
      </Frente>
      {/* La mano va encima de la silueta resaltada */}
      <div style={{ position: 'absolute', inset: 0, zIndex: CAPA.frente + 1, pointerEvents: 'none' }}>
        {/* La mano guía solo en el primer animal (tutorial) */}
        {animal.tutorial && <Mano caja={b.mano.caja} espejo={b.mano.espejo} />}
      </div>
    </>
  );
}

/** G-175 / G-206: anuncio del minirreto (el último está corrido 22 px a la izquierda) */
function AnuncioReto({ ultimo, avanzar }: { ultimo: boolean; avanzar: () => void }) {
  const dx = ultimo ? -22 : 0;
  return (
    <>
      <Velo />
      <Frente>
        {/* El anuncio del último reto (G-206) va sin video por decisión del equipo */}
        <VideoMadera caja={[1162 + dx, 423, 559, 355]} video={videoHistoria('G-175')} vacio={ultimo} />
        <div style={{ position: 'absolute', left: 243 + dx, top: 263 }}>
          <Zorro pose="adulto-pensando" ancho={456} />
        </div>
        <Imagen src={DECOR.ninoF} caja={[661 + dx, 428, 343, 521]} />
        <DialogoEn caja={[258 + dx, 773, 756, 192]}>{ultimo ? '¡Solo falta un reto para terminar el nivel!' : '¡Un reto los espera para seguir descubriendo animales!'}</DialogoEn>
        <BotonAccion color="verde" texto="Empezar reto" onClick={avanzar} style={{ left: 1162 + dx, top: 838, width: 559 }} />
      </Frente>
    </>
  );
}
