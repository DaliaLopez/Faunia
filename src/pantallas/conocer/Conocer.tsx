// ─────────────────────────────────────────────────────────────
// Conocer.tsx — "Conocer el animal", en dos pantallas separadas:
//   modo 'deletreo'  G-008 · Conocer la vaca · Deletreo (una tarjeta por letra)
//   modo 'sena'      G-008 · Conocer la vaca · Seña (video de la seña completa)
// La tarjeta del animal (con su nombre) y la de Deletreo/Seña van juntas y
// centradas, más compactas que en el SVG de referencia.
// Las tarjetas con lupa se tocan UNA vez para verlas grandes.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { BotonAccion, EtiquetaAnimal, EtiquetaInstruccion, FondoGranja, InsigniaTocar, TarjetaAnimal, TarjetaLetraSena, VideoLSC, rutaAnimal } from '../../componentes';
import { ANIMALES, fotoLetra, videoLetra } from '../../data/animales';
import { esLetraConMovimiento } from '../../ia/comparar';
import { REPETICIONES_SENA_CONOCER } from '../../config';
import { BotonVolver } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
import { useMundo } from '../../juego/mundo';
import { Imagen, PanelMadera, Pantalla } from '../base/Escena';
import type { PropsPantalla } from '../tipos';
import './conocer.css';

type Ampliada = { tipo: 'letra'; letra: string } | { tipo: 'sena' } | null;

/** Medidas (px de Figma) */
const ANCHO_ANIMAL = 400;
const SEPARACION = 80;
const ANCHO_LETRA = 156;
const ESPACIO_LETRAS = 35;
const ANCHO_SENA = 760;
const ARRIBA = 234;
const ALTO = 561;

export function Conocer({ avanzar, retroceder, animal, modo }: PropsPantalla & { animal: string; modo: 'deletreo' | 'sena' }) {
  const a = ANIMALES[animal];
  const letras = a.palabra.split('');
  const [ampliada, setAmpliada] = useState<Ampliada>(null);
  const [tocoAlguna, setTocoAlguna] = useState(false);
  // Tutorial: la mano y el resplandor recorren TODAS las letras, una tras otra, hasta que toquen alguna
  const [guiada, setGuiada] = useState(0);
  const conGuia = modo === 'deletreo' && a.tutorial && !tocoAlguna;
  useEffect(() => {
    if (!conGuia) return;
    const t = setInterval(() => setGuiada((i) => (i + 1) % letras.length), 1600);
    return () => clearInterval(t);
  }, [conGuia, letras.length]);
  const [x, y, ancho, alto] = a.cajaTarjeta;
  const selva = useMundo() === 'selva';

  // Ancho de la tarjeta derecha según el modo (y la cantidad de letras) → todo centrado
  const anchoDerecha = modo === 'deletreo' ? 2 * ESPACIO_LETRAS + letras.length * ANCHO_LETRA + (letras.length - 1) * ESPACIO_LETRAS : ANCHO_SENA;
  const izquierda = Math.round((1920 - (ANCHO_ANIMAL + SEPARACION + anchoDerecha)) / 2);
  const derecha = izquierda + ANCHO_ANIMAL + SEPARACION;

  const ampliar = (que: NonNullable<Ampliada>) => {
    setAmpliada(que);
    setTocoAlguna(true);
  };

  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <BotonVolver x={60} y={857} onClick={retroceder} />

      {/* Tarjeta del animal con su nombre (aquí sí se escribe) */}
      <TarjetaAnimal palabra={a.palabra} imagen={rutaAnimal(a.imagen)} imagenCaja={{ x, y, ancho, alto }} style={{ position: 'absolute', left: izquierda, top: ARRIBA }} />
      <EtiquetaAnimal imagen={a.icono} style={{ position: 'absolute', left: izquierda + 100, top: ARRIBA - 50 }} />

      {modo === 'deletreo' ? (
        <>
          <PanelMadera caja={[derecha, ARRIBA, anchoDerecha, ALTO]}>
            {/* Resplandor verde en la primera tarjeta (invita a tocarla) */}
            {!tocoAlguna && <div className="conocer__resplandor" style={{ left: ESPACIO_LETRAS + (conGuia ? guiada : 0) * (ANCHO_LETRA + ESPACIO_LETRAS), top: 107 }} />}
            {letras.map((letra, i) => (
              <TarjetaLetraSena
                key={i}
                letra={letra}
                foto={fotoLetra(letra)}
                video={esLetraConMovimiento(letra) ? videoLetra(letra) : undefined}
                onClick={() => ampliar({ tipo: 'letra', letra })}
                style={{ position: 'absolute', left: ESPACIO_LETRAS + i * (ANCHO_LETRA + ESPACIO_LETRAS), top: 107 }}
              />
            ))}
            {/* key: la animación de la mano vuelve a empezar en cada letra (si no, se desvanece a los 2,4 s) */}
            {conGuia && (
              <img
                key={guiada}
                className="mano-guia-animada"
                src={DECOR.manoGuia}
                alt=""
                style={{ position: 'absolute', left: 59 + guiada * (ANCHO_LETRA + ESPACIO_LETRAS), top: 206, width: 156, height: 172, pointerEvents: 'none' }}
              />
            )}
          </PanelMadera>
          <EtiquetaInstruccion icono="deletreo" texto="Deletreo" style={{ position: 'absolute', left: derecha + anchoDerecha / 2 - 153, top: ARRIBA - 51, width: 307, height: 100 }} />
        </>
      ) : (
        <>
          <PanelMadera caja={[derecha, ARRIBA, anchoDerecha, ALTO]}>
            {/* Video de la profesora: grande, centrado y sin deformarse (contain sobre su mismo azul) */}
            <button className="conocer__sena" onClick={() => ampliar({ tipo: 'sena' })} aria-label="Ver la seña más grande">
              <VideoLSC src={a.videoSena} repeticiones={REPETICIONES_SENA_CONOCER} className="conocer__sena-video" />
              <InsigniaTocar style={{ position: 'absolute', right: 14, bottom: 14 }} />
            </button>
          </PanelMadera>
          <EtiquetaInstruccion icono="sena" texto="Seña" style={{ position: 'absolute', left: derecha + anchoDerecha / 2 - 122, top: ARRIBA - 51, width: 244, height: 100 }} />
        </>
      )}

      {/* Los zorros van debajo de la tarjeta de la derecha para no tapar el nombre del animal */}
      {selva ? (
        // Selva (S-004): los exploradores con sombrero, en la misma proporción
        <>
          <Imagen src={SELVA.adultoNeutro} caja={[derecha - 70, 700, 345, 557]} />
          <Imagen src={SELVA.ninoNeutro} caja={[derecha + 250, 790, 262, 394]} />
        </>
      ) : (
        <>
          <Imagen src="/assets/zorros/adulto-neutral.png" caja={[derecha - 60, 700, 330, 497]} />
          <Imagen src="/assets/zorros/nino-neutral.png" caja={[derecha + 250, 790, 250, 394]} />
        </>
      )}
      <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1425, top: 850, width: 434 }} />

      {/* Tarjeta ampliada (se cierra al tocar fuera) */}
      {ampliada && (
        <div className="ampliada" onClick={() => setAmpliada(null)}>
          {ampliada.tipo === 'letra' ? (
            // La foto completa (horizontal) para que se vea toda la seña
            <div className="ampliada-letra" onClick={(e) => e.stopPropagation()}>
              {esLetraConMovimiento(ampliada.letra) ? (
                // Letra con movimiento: el video (o la foto mientras no exista)
                <VideoLSC src={videoLetra(ampliada.letra)} imagen={fotoLetra(ampliada.letra)} className="ampliada-letra__video" />
              ) : (
                <img src={fotoLetra(ampliada.letra)} alt={`Letra ${ampliada.letra} en LSC`} />
              )}
              <span>{ampliada.letra}</span>
            </div>
          ) : (
            <div className="ampliada-sena" onClick={(e) => e.stopPropagation()}>
              <VideoLSC src={a.videoSena} className="ampliada-sena__video" />
            </div>
          )}
        </div>
      )}
    </Pantalla>
  );
}
