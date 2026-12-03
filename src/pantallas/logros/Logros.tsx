// ─────────────────────────────────────────────────────────────
// Logros.tsx — Recompensas.
//   Modales:      excelenteDeletreo G-037 · senaPerfecta G-055 · excelenteCartas G-088 ·
//                 unionPerfecta G-190 · palabrasPerfectas G-203 · sinSena (danta)
//   Celebración:  loHicimos G-038 · selloCooperacion G-056 («Recompensa · Sello»:
//                 el sello de cada animal; «Guardar» → «¡Sello guardado!») · loLograron G-089 ·
//                 loHicieronBienUnir G-191 «¡Unión perfecta!» ·
//                 loHicieronBienCompletar G-204 «¡Palabras perfectas!»
// Los premios (sello, animal rescatado, minirreto) se entregan UNA vez.
// Ya no hay monedas: el único premio son los sellos del álbum.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import {
  BotonAccion,
  CasillaLetra,
  Confeti,
  Destellos,
  FondoGranja,
  IconoAlbum,
  InsigniaEstado,
  LetreroTitulo,
  ModalBilingue,
  RayosDeLuz,
  SelloVolador,
  type FuenteVideo,
} from '../../componentes';
import { ANIMALES, fotoLetra } from '../../data/animales';
import { selloPorId } from '../../data/sellos';
import { capturas } from '../../juego/capturas';
import { juego, premiar } from '../../juego/estado';
import type { IdCelebracion, IdLogro } from '../../juego/flujo';
import { BARRA, BotonVolver, filaCasillas, videoAnimal, videoMinirreto } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
import { ZorroSelva } from '../base/Vectores';
import { useMundo } from '../../juego/mundo';
import { Imagen, Pantalla } from '../base/Escena';
import type { PropsPantalla } from '../tipos';

const MX = 321; // esquina del modal bilingüe
const MY = 205;

/** Zorros debajo de los modales (Selva: S-033 «¡Excelente deletreo!») */
function ZorrosModal({ cartas = false }: { cartas?: boolean }) {
  if (useMundo() === 'selva' && cartas)
    // «¡Excelente!» de las cartas (S-084)
    return (
      <>
        <ZorroSelva nombre="modalAdulto" x={498} />
        <ZorroSelva nombre="modalNino" x={885} />
      </>
    );
  if (useMundo() === 'selva')
    return (
      <>
        <ZorroSelva nombre="adultoNeutroBrillo" x={473} y={711} />
        <Imagen src={SELVA.ninoNeutro} caja={[920, 801, 314, 472]} />
      </>
    );
  return (
    <>
      <Imagen src={DECOR.adultoA} caja={[487, 694, 447, 650]} />
      <Imagen src={DECOR.ninoA} caja={[920, 790, 337, 475]} />
    </>
  );
}

/** Modal bilingüe en su lugar (321, 205) */
function Modal(props: { titulo: string; subtitulo?: string; textoBoton: string; video: FuenteVideo; alContinuar: () => void }) {
  return (
    <div style={{ position: 'absolute', left: MX, top: MY }}>
      <ModalBilingue {...props} />
    </div>
  );
}

export function Logro({ avanzar, retroceder, id, animal, ronda = 1 }: PropsPantalla & { id: IdLogro; animal?: string; ronda?: number }) {
  const a = animal ? ANIMALES[animal] : undefined;
  const letras = a ? a.palabra.split('') : [];
  // Con 5 letras (TUCÁN, TIGRE, DANTA) las casillas se achican para caber en el modal
  const filaAdulto = filaCasillas(letras.length, 130, 146, 222);
  const filaNino = filaCasillas(letras.length, 128, 147, 218);
  // Los modales de los minirretos van en el establo (antes traían monedas)
  const minirreto = id === 'unionPerfecta' || id === 'palabrasPerfectas';

  const titulo = { excelenteDeletreo: '¡Excelente deletreo!', senaPerfecta: '¡Seña perfecta!', excelenteCartas: '¡Excelente!', unionPerfecta: '¡Unión perfecta!', palabrasPerfectas: '¡Palabras perfectas!' }[id];
  const video =
    id === 'unionPerfecta' ? videoMinirreto(190, ronda) : id === 'palabrasPerfectas' ? videoMinirreto(203, ronda) : videoAnimal({ excelenteDeletreo: 37, senaPerfecta: 55, excelenteCartas: 88 }[id], animal, true);
  const textoBoton = id === 'senaPerfecta' ? 'Reclamar' : 'Continuar';

  return (
    <Pantalla>
      <FondoGranja escena={minirreto ? 'establo' : 'campo'} />
      <Modal titulo={titulo} subtitulo={id === 'senaPerfecta' ? ' ¡Ganaron juntos un sello!' : undefined} textoBoton={textoBoton} video={video} alContinuar={avanzar} />

      {/* Las letras que hizo el adulto (fotos de la cámara) */}
      {id === 'excelenteDeletreo' &&
        letras.map((letra, i) => (
          <CasillaLetra
            key={i}
            estado="correcta"
            letra={letra}
            foto={capturas.de(a!.id)[i] ?? fotoLetra(letra)}
            style={{ position: 'absolute', left: MX + 594 + filaAdulto.x(i), top: MY + 189 + filaAdulto.dy, transform: `scale(${filaAdulto.escala})`, transformOrigin: '0 0' }}
          />
        ))}

      {/* Las letras que puso el niño con las cartas */}
      {id === 'excelenteCartas' &&
        letras.map((letra, i) => (
          <div key={i} style={{ position: 'absolute', left: 915 + filaNino.x(i), top: 394 + filaNino.dy, width: 128, height: 218, transform: `scale(${filaNino.escala})`, transformOrigin: '0 0' }}>
            <CasillaLetra estado="vacia" letra={letra} letraGrande={letra} style={{ transform: `scale(${128 / 130}, ${218 / 222})`, transformOrigin: '0 0' }} />
            <InsigniaEstado tipo="correcto" tamano={30} style={{ position: 'absolute', left: 91, top: 6 }} />
          </div>
        ))}

      {/* Centrado bajo el título y el subtítulo (centro del texto: x = 321 + 586 + 583 / 2) */}
      {/* El sello que ganan con este animal (el de la vaca es el de cooperación) */}
      {id === 'senaPerfecta' && a && <Imagen src={selloPorId(a.sello)?.imagen ?? ''} caja={[MX + 586 + 583 / 2 - 110, 424, 220, 220]} ajuste="contain" />}

      {minirreto && (
        <p style={{ position: 'absolute', left: MX + 650, top: MY + 200, width: 456, color: 'var(--texto-tema)', fontSize: 32, fontWeight: 500, lineHeight: '40px', textAlign: 'center' }}>¡Lo lograron juntos!</p>
      )}

      {minirreto ? (
        <>
          <Imagen src={DECOR.adultoB} caja={[272, 764, 385, 588]} />
          <Imagen src={DECOR.ninoD} caja={[1257, 799, 341, 533]} />
          <BotonVolver x={100} y={857} onClick={retroceder} circular />
        </>
      ) : (
        <>
          <ZorrosModal cartas={id === 'excelenteCartas'} />
          <BotonVolver x={100} y={868} onClick={retroceder} circular />
        </>
      )}
    </Pantalla>
  );
}

/** Modal para un animal sin seña propia en LSC (la danta): solo se deletrea. */
export function SinSena({ avanzar, retroceder, animal }: PropsPantalla & { animal: string }) {
  const a = ANIMALES[animal];
  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <Modal titulo="¡Sin seña propia!" subtitulo={`En LSC la palabra ${a?.palabra ?? ''} se deletrea`} textoBoton="Continuar" video={`/videos/historia/sin-sena-${animal}.mp4`} alContinuar={avanzar} />
      <ZorrosModal />
      <BotonVolver x={68} y={68} onClick={retroceder} />
    </Pantalla>
  );
}

/** Caja del sello grande en «Recompensa · Sello» y del ícono del álbum (arriba, a la izquierda de «Salir») */
const CAJA_SELLO: [number, number, number, number] = [960 - 400, 150, 800, 800];
const CAJA_ALBUM: [number, number, number, number] = [BARRA.salirX - 32 - 124, BARRA.centroY - 62, 124, 124];
/** Tiempo que tarda el sello en llegar al álbum (sello-volador en recompensas.css) */
const MS_VUELO = 900;

export function Celebracion({ avanzar, retroceder, id, animal, ronda = 1, clave }: PropsPantalla & { id: IdCelebracion; animal?: string; ronda?: number; clave: string }) {
  const a = animal ? ANIMALES[animal] : undefined;
  const selva = useMundo() === 'selva';
  const sello = id === 'selloCooperacion' ? selloPorId(a?.sello ?? 'cooperacion') : undefined;
  // «Recompensa · Sello»: primero «Guardar» (el sello vuela al álbum), luego «Continuar».
  // Si el sello ya estaba guardado (p. ej. volvieron del álbum o repiten el animal), sale «Continuar».
  const [fase, setFase] = useState<'reclamar' | 'volando' | 'reclamado'>(() =>
    sello && juego.obtener().sellosGanados.includes(sello.id) ? 'reclamado' : 'reclamar',
  );

  // Entregar el premio al llegar (una sola vez). El sello se entrega al reclamarlo.
  useEffect(() => {
    if (id === 'loLograron' && animal) premiar(clave, (e) => ({ rescatados: e.rescatados.includes(animal) ? e.rescatados : [...e.rescatados, animal] }));
    if (id === 'loHicieronBienCompletar') premiar(clave, (e) => ({ minirretos: Math.max(e.minirretos, ronda) }));
  }, [id, animal, clave, ronda]);

  const guardar = () => {
    if (!sello || fase !== 'reclamar') return;
    setFase('volando');
  };
  // El sello llega al álbum → se guarda (sube el número del ícono), pulso, «¡Sello guardado!» y «Continuar»
  useEffect(() => {
    if (fase !== 'volando' || !sello) return;
    const t = setTimeout(() => {
      premiar(clave, (e) => ({ sellosGanados: e.sellosGanados.includes(sello.id) ? e.sellosGanados : [...e.sellosGanados, sello.id] }));
      setFase('reclamado');
    }, MS_VUELO);
    return () => clearTimeout(t);
  }, [fase, sello, clave]);

  const rayosGrandes = id === 'selloCooperacion' || id === 'loHicieronBienUnir' || id === 'loHicieronBienCompletar';
  const confeti: [number, number, number, number] =
    id === 'loHicimos' ? [319, 242, 1282, 591] : id === 'loLograron' ? [272, 219, 1355, 624] : [236, 166, 1447, 667];
  const rayos: [number, number, number, number] = rayosGrandes ? [-162, -434, 2033, 2110] : [428, 50, 1003, 1041];

  let boton = <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1384, top: 862, width: 434, zIndex: 2 }} />;
  if (id === 'loLograron') boton = <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} style={{ left: 1415, top: 862, width: 403, zIndex: 2 }} />;
  if (sello && fase !== 'reclamado') boton = <BotonAccion color="verde" texto="Guardar" onClick={guardar} desactivado={fase === 'volando'} style={{ left: 1384, top: 862, width: 434, zIndex: 2 }} />;

  return (
    <Pantalla>
      {selva ? <FondoGranja /> : <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />}
      <Destellos style={{ position: 'absolute', left: 428, top: 279, width: 526, height: 180 }} />
      <BotonVolver x={100} y={868} onClick={retroceder} circular />
      {boton}
      <Confeti style={{ position: 'absolute', left: confeti[0], top: confeti[1], width: confeti[2], height: confeti[3], pointerEvents: 'none' }} />
      <RayosDeLuz style={{ position: 'absolute', left: rayos[0], top: rayos[1], width: rayos[2], height: rayos[3], pointerEvents: 'none' }} />

      {id === 'loHicimos' && (
        <>
          <LetreroTitulo texto="¡Lo hicimos excelente!" style={{ position: 'absolute', left: 488, top: 52, width: 883, height: 157 }} />
          {selva ? <Imagen src={SELVA.zorrosChocan} caja={[533, 256, 774, 774]} /> : <Imagen src={DECOR.zorrosChocaCinco} caja={[507, 256, 826, 774]} />}
        </>
      )}

      {/* «Recompensa · Sello»: el sello grande se queda en el centro; una copia vuela al álbum */}
      {sello && (
        <>
          <Imagen src={sello.imagen} caja={CAJA_SELLO} ajuste="contain" />
          <IconoAlbum x={CAJA_ALBUM[0]} y={CAJA_ALBUM[1]} tamano={CAJA_ALBUM[2]} recibiendo={fase === 'reclamado'} />
          {fase === 'volando' && <SelloVolador id={sello.id} desde={CAJA_SELLO} hasta={CAJA_ALBUM} />}
          {fase === 'reclamado' && (
            // position va en línea: .borde-fuera la cambiaría a relative
            <span className="sello-guardado borde-fuera" style={{ position: 'absolute', right: 1920 - CAJA_ALBUM[0] + 28, top: BARRA.centroY - 36 }}>
              ¡Sello guardado!
            </span>
          )}
        </>
      )}

      {id === 'loLograron' && a && (
        <>
          <LetreroTitulo texto="¡Lo lograron!" style={{ position: 'absolute', left: 610, top: 104, width: 741, height: 157 }} />
          {a.festejo.zorros ? (
            // Selva: cada zorro con su dibujo y su caja de Figma (S-085)
            (['adulto', 'nino'] as const).map((rol) => {
              const z = a.festejo.zorros![rol];
              return <Imagen key={rol} src={DECOR[z.decor]} caja={z.caja} espejo={z.espejo} />;
            })
          ) : (
            <>
              <Imagen src={DECOR.adultoB} caja={[a.festejo.adultoX, 272, 429, 657]} />
              <Imagen src={DECOR.ninoD} caja={[a.festejo.ninoX, 402, 341, 533]} />
            </>
          )}
          <Imagen src={a.festejo.imagen} caja={a.festejo.caja} />
        </>
      )}

      {(id === 'loHicieronBienUnir' || id === 'loHicieronBienCompletar') && (
        <>
          {/* En Figma estas celebraciones reemplazaron a los modales de «¡Unión perfecta!» y «¡Palabras perfectas!» */}
          <LetreroTitulo texto={id === 'loHicieronBienUnir' ? '¡Unión perfecta!' : '¡Palabras perfectas!'} style={{ position: 'absolute', left: 960, top: 90, height: 157, transform: 'translateX(-50%)' }} />
          {selva ? (
            // Selva: los zorros chocan la mano (unir) o saltan juntos (completar)
            id === 'loHicieronBienUnir' ? <Imagen src={SELVA.zorrosUnion} caja={[387, 260, 961, 721]} /> : <Imagen src={SELVA.zorrosPalabras} caja={[382, 239, 1017, 763]} />
          ) : (
            <Imagen src="/assets/recompensas/zorros-saltando.png" caja={[555, 250, 811, 800]} />
          )}
        </>
      )}
    </Pantalla>
  );
}
