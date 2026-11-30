// ─────────────────────────────────────────────────────────────
// Logros.tsx — Recompensas.
//   Modales:      excelenteDeletreo G-037 · senaPerfecta G-055 · excelenteCartas G-088 ·
//                 unionPerfecta G-190 · palabrasPerfectas G-203 · sinSena (danta)
//   Celebración:  loHicimos G-038 · selloCooperacion G-056 · loLograron G-089 ·
//                 loHicieronBienUnir G-191 · loHicieronBienCompletar G-204
// Los premios (puntos, sellos, animal rescatado) se entregan UNA vez.
// ─────────────────────────────────────────────────────────────
import { useEffect } from 'react';
import {
  BotonAccion,
  CasillaLetra,
  Confeti,
  Destellos,
  EtiquetaPuntos,
  FondoGranja,
  InsigniaEstado,
  LetreroTitulo,
  ModalBilingue,
  RayosDeLuz,
} from '../../componentes';
import { ANIMALES, fotoLetra } from '../../data/animales';
import { capturas } from '../../juego/capturas';
import { premiar } from '../../juego/estado';
import type { IdCelebracion, IdLogro } from '../../juego/flujo';
import { BotonVolver, videoAnimal, videoMinirreto } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { Imagen, Pantalla } from '../base/Escena';
import type { PropsPantalla } from '../tipos';

const R = '/assets/recompensas';
const MX = 321; // esquina del modal bilingüe
const MY = 205;

/** Modal bilingüe en su lugar (321, 205) */
function Modal(props: { titulo: string; subtitulo?: string; textoBoton: string; video: string; alContinuar: () => void }) {
  return (
    <div style={{ position: 'absolute', left: MX, top: MY }}>
      <ModalBilingue {...props} />
    </div>
  );
}

export function Logro({ avanzar, retroceder, id, animal, ronda = 1 }: PropsPantalla & { id: IdLogro; animal?: string; ronda?: number }) {
  const a = animal ? ANIMALES[animal] : undefined;
  const letras = a ? a.palabra.split('') : [];
  const conMonedas = id === 'unionPerfecta' || id === 'palabrasPerfectas';

  const titulo = { excelenteDeletreo: '¡Excelente deletreo!', senaPerfecta: '¡Seña perfecta!', excelenteCartas: '¡Excelente!', unionPerfecta: '¡Unión perfecta!', palabrasPerfectas: '¡Palabras perfectas!' }[id];
  const video =
    id === 'unionPerfecta' ? videoMinirreto(190, ronda) : id === 'palabrasPerfectas' ? videoMinirreto(203, ronda) : videoAnimal({ excelenteDeletreo: 37, senaPerfecta: 55, excelenteCartas: 88 }[id], animal);
  const textoBoton = id === 'excelenteDeletreo' || id === 'excelenteCartas' ? 'Continuar' : 'Reclamar';

  return (
    <Pantalla>
      <FondoGranja escena={conMonedas ? 'establo' : 'campo'} />
      <Modal titulo={titulo} subtitulo={id === 'senaPerfecta' ? ' ¡Ganaron juntos un sello!' : undefined} textoBoton={textoBoton} video={video} alContinuar={avanzar} />

      {/* Las letras que hizo el adulto (fotos de la cámara) */}
      {id === 'excelenteDeletreo' &&
        letras.map((letra, i) => (
          <CasillaLetra key={i} estado="correcta" letra={letra} foto={capturas.de(a!.id)[i] ?? fotoLetra(letra)} style={{ position: 'absolute', left: MX + 594 + i * 146, top: MY + 189 }} />
        ))}

      {/* Las letras que puso el niño con las cartas */}
      {id === 'excelenteCartas' &&
        letras.map((letra, i) => (
          <div key={i} style={{ position: 'absolute', left: 915 + i * 147, top: 394, width: 128, height: 218 }}>
            <CasillaLetra estado="vacia" letra={letra} letraGrande={letra} style={{ transform: `scale(${128 / 130}, ${218 / 222})`, transformOrigin: '0 0' }} />
            <InsigniaEstado tipo="correcto" tamano={30} style={{ position: 'absolute', left: 91, top: 6 }} />
          </div>
        ))}

      {/* Centrado bajo el título y el subtítulo (centro del texto: x = 321 + 586 + 583 / 2) */}
      {id === 'senaPerfecta' && <Imagen src={`${R}/sello-cooperacion.png`} caja={[MX + 586 + 583 / 2 - 110, 424, 220, 220]} ajuste="contain" />}

      {conMonedas && (
        <>
          <p style={{ position: 'absolute', left: MX + 650, top: MY + 172, width: 456, color: 'var(--texto-tema)', fontSize: 32, fontWeight: 500, lineHeight: '40px', textAlign: 'center' }}>¡Ganaron monedas juntos!</p>
          <Imagen src={`${R}/monedas-texto.png`} caja={[MX + 692, MY + 212, 372, 152]} />
          <EtiquetaPuntos puntos={200} style={{ position: 'absolute', left: MX + 765, top: MY + 314, width: 225, height: 85 }} />
          <Imagen src={DECOR.moneda} caja={[MX + 777, MY + 317, 80, 80]} />
        </>
      )}

      {conMonedas ? (
        <>
          <Imagen src={DECOR.adultoB} caja={[272, 764, 385, 588]} />
          <Imagen src={DECOR.ninoD} caja={[1257, 799, 341, 533]} />
          <BotonVolver x={100} y={857} onClick={retroceder} circular />
        </>
      ) : (
        <>
          <Imagen src={DECOR.adultoA} caja={[487, 694, 447, 650]} />
          <Imagen src={DECOR.ninoA} caja={[920, 790, 337, 475]} />
          <BotonVolver x={68} y={68} onClick={retroceder} />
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
      <Modal titulo={`¡${a?.palabra ?? ''} no tiene seña propia!`} subtitulo="En LSC esta palabra se deletrea" textoBoton="Continuar" video={`/videos/historia/sin-sena-${animal}.mp4`} alContinuar={avanzar} />
      <Imagen src={DECOR.adultoA} caja={[487, 694, 447, 650]} />
      <Imagen src={DECOR.ninoA} caja={[920, 790, 337, 475]} />
      <BotonVolver x={68} y={68} onClick={retroceder} />
    </Pantalla>
  );
}

/** "+100" con moneda y borde de madera (351×132) */
function Puntos({ x, y, puntos, textoX }: { x: number; y: number; puntos: number; textoX: number }) {
  return (
    <>
      <div className="borde-fuera" style={{ position: 'absolute', left: x, top: y, width: 351, height: 132, '--grosor': '25.24px', '--radio': '40px', '--relleno': 'var(--crema)' } as React.CSSProperties}>
        <span style={{ position: 'absolute', left: textoX, top: 24, color: 'var(--cafe-texto)', fontSize: 60.58, fontWeight: 800, lineHeight: '85px' }}>+{puntos}</span>
      </div>
      <Imagen src={DECOR.moneda} caja={[x + 19, y + 4, 125, 125]} />
    </>
  );
}

export function Celebracion({ avanzar, retroceder, id, animal, ronda = 1, clave }: PropsPantalla & { id: IdCelebracion; animal?: string; ronda?: number; clave: string }) {
  const a = animal ? ANIMALES[animal] : undefined;

  // Entregar el premio al llegar (una sola vez)
  useEffect(() => {
    if (id === 'selloCooperacion') premiar(clave, (e) => ({ sellos: e.sellos + 1 }));
    if (id === 'loLograron' && animal) premiar(clave, (e) => ({ puntos: e.puntos + 100, rescatados: e.rescatados.includes(animal) ? e.rescatados : [...e.rescatados, animal] }));
    if (id === 'loHicieronBienUnir') premiar(clave, (e) => ({ puntos: e.puntos + 200 }));
    if (id === 'loHicieronBienCompletar') premiar(clave, (e) => ({ puntos: e.puntos + 200, minirretos: Math.max(e.minirretos, ronda) }));
  }, [id, animal, clave, ronda]);

  const rayosGrandes = id === 'selloCooperacion' || id === 'loHicieronBienUnir' || id === 'loHicieronBienCompletar';
  const confeti: [number, number, number, number] =
    id === 'loHicimos' ? [319, 242, 1282, 591] : id === 'loLograron' ? [272, 219, 1355, 624] : [236, 166, 1447, 667];
  const rayos: [number, number, number, number] = rayosGrandes ? [-162, -434, 2033, 2110] : [428, 50, 1003, 1041];

  return (
    <Pantalla>
      <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />
      <Destellos style={{ position: 'absolute', left: 428, top: 279, width: 526, height: 180 }} />
      <BotonVolver x={100} y={868} onClick={retroceder} circular />
      {id === 'loLograron' ? (
        <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} style={{ left: 1415, top: 862, width: 403, zIndex: 2 }} />
      ) : (
        <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1384, top: 862, width: 434 }} />
      )}
      <Confeti style={{ position: 'absolute', left: confeti[0], top: confeti[1], width: confeti[2], height: confeti[3], pointerEvents: 'none' }} />
      <RayosDeLuz style={{ position: 'absolute', left: rayos[0], top: rayos[1], width: rayos[2], height: rayos[3], pointerEvents: 'none' }} />

      {id === 'loHicimos' && (
        <>
          <LetreroTitulo texto="¡Lo hicimos excelente!" style={{ position: 'absolute', left: 488, top: 52, width: 883, height: 157 }} />
          <Imagen src={DECOR.zorrosChocaCinco} caja={[507, 256, 826, 774]} />
        </>
      )}

      {id === 'selloCooperacion' && <Imagen src={`${R}/sello-cooperacion.png`} caja={[960 - 468, 124, 936, 936]} ajuste="contain" />}

      {id === 'loLograron' && a && (
        <>
          <LetreroTitulo texto="¡Lo lograron!" style={{ position: 'absolute', left: 610, top: 104, width: 741, height: 157 }} />
          <Imagen src={DECOR.adultoB} caja={[a.festejo.adultoX, 272, 429, 657]} />
          <Imagen src={DECOR.ninoD} caja={[a.festejo.ninoX, 402, 341, 533]} />
          <Imagen src={a.festejo.imagen} caja={a.festejo.caja} />
          <Puntos x={805} y={732} puntos={100} textoX={156} />
        </>
      )}

      {(id === 'loHicieronBienUnir' || id === 'loHicieronBienCompletar') && (
        <>
          <LetreroTitulo texto="¡Lo hicieron bien!" style={{ position: 'absolute', left: 539, top: 104, width: 741, height: 157 }} />
          {id === 'loHicieronBienUnir' ? (
            <Imagen src={`${R}/premio-zorros-monedas.png`} caja={[491, 221, 792, 792]} />
          ) : (
            <Imagen src={DECOR.zorrosColasUnidas} caja={[477, 176, 845, 845]} />
          )}
          <Imagen src={`${R}/monedas-texto.png`} caja={[633, 590, 553, 227]} />
          <Puntos x={734} y={773} puntos={200} textoX={152} />
        </>
      )}
    </Pantalla>
  );
}
