// ─────────────────────────────────────────────────────────────
// Conocer.tsx — "Conocer el animal" (G-008 vaca / G-092 pato, pavo, gato):
// la palabra, su deletreo en LSC (una tarjeta por letra) y su seña.
// Las tarjetas con "×2" se tocan para verlas al doble de tamaño.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { BotonAccion, EtiquetaAnimal, EtiquetaInstruccion, TarjetaAnimal, TarjetaLetraSena, TarjetaSena, rutaAnimal } from '../../componentes';
import { ANIMALES, fotoLetra } from '../../data/animales';
import { BotonVolver } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { Imagen, PanelMadera, Pantalla } from '../base/Escena';
import { FondoGranja } from '../../componentes';
import type { PropsPantalla } from '../tipos';
import './conocer.css';

type Ampliada = { tipo: 'letra'; letra: string } | { tipo: 'sena' } | null;

export function Conocer({ avanzar, retroceder, animal }: PropsPantalla & { animal: string }) {
  const a = ANIMALES[animal];
  const [ampliada, setAmpliada] = useState<Ampliada>(null);
  const [tocoAlguna, setTocoAlguna] = useState(false);
  const [x, y, ancho, alto] = a.cajaTarjeta;

  const ampliar = (que: NonNullable<Ampliada>) => {
    setAmpliada(que);
    setTocoAlguna(true);
  };

  return (
    <Pantalla>
      <FondoGranja escena="campo" />
      <BotonVolver x={60} y={857} onClick={retroceder} />

      {/* Tarjeta del animal con su palabra */}
      <TarjetaAnimal
        palabra={a.palabra}
        imagen={rutaAnimal(a.imagen)}
        imagenCaja={{ x, y, ancho, alto }}
        style={{ position: 'absolute', left: 81, top: 234 }}
      />
      <EtiquetaAnimal imagen={a.icono} style={{ position: 'absolute', left: 190, top: 184 }} />

      {/* Deletreo: una tarjeta por letra */}
      <PanelMadera caja={[561, 234, 798, 561]}>
        {/* Resplandor verde en la primera tarjeta (invita a tocarla) */}
        {!tocoAlguna && <div style={{ position: 'absolute', left: 35, top: 107, width: 156, height: 348, borderRadius: 30, background: '#f8f8f8', boxShadow: '0 0 16px 8px rgba(140, 230, 40, 0.65)' }} />}
        {a.palabra.split('').map((letra, i) => (
          <TarjetaLetraSena
            key={i}
            letra={letra}
            foto={fotoLetra(letra)}
            onClick={() => ampliar({ tipo: 'letra', letra })}
            style={{ position: 'absolute', left: 35 + i * 190.67, top: i === 3 ? 105 : 107 }}
          />
        ))}
        {!tocoAlguna && a.tutorial && <img className="mano-guia-animada" src={DECOR.manoGuia} alt="" style={{ position: 'absolute', left: 59, top: 206, width: 156, height: 172, pointerEvents: 'none' }} />}
      </PanelMadera>
      <EtiquetaInstruccion icono="deletreo" texto="Deletreo" style={{ position: 'absolute', left: 806, top: 183, width: 307, height: 100 }} />

      {/* Seña de la palabra */}
      <PanelMadera caja={[1439, 234, 400, 561]}>
        <TarjetaSena video={a.videoSena} onClick={() => ampliar({ tipo: 'sena' })} style={{ position: 'absolute', left: 32, top: 94 }} />
      </PanelMadera>
      <EtiquetaInstruccion icono="lector" texto="Seña" style={{ position: 'absolute', left: 1527, top: 184, width: 244, height: 100 }} />

      <Imagen src={DECOR.adultoA} caja={[531, 689, 447, 650]} />
      <Imagen src={DECOR.ninoA} caja={[964, 776, 337, 475]} />
      <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1425, top: 850, width: 434 }} />

      {/* Tarjeta ampliada ×2 (se cierra al tocar) */}
      {ampliada && (
        <div className="ampliada" onClick={() => setAmpliada(null)}>
          {ampliada.tipo === 'letra' ? (
            // La foto completa (horizontal) para que se vea toda la seña
            <div className="ampliada-letra">
              <img src={fotoLetra(ampliada.letra)} alt={`Letra ${ampliada.letra} en LSC`} />
              <span>{ampliada.letra}</span>
            </div>
          ) : (
            <TarjetaSena video={a.videoSena} style={{ transform: 'scale(2)' }} />
          )}
        </div>
      )}
    </Pantalla>
  );
}
