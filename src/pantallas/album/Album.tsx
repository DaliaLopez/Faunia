// ─────────────────────────────────────────────────────────────
// Album.tsx — G-004 · Intro · Álbum (#/album): el libro abierto con las
// 10 siluetas de los sellos. Los ganados se ven a todo color dentro de su
// silueta; los demás, la silueta vacía con «?».
// Se llega desde la navbar de los mundos y desde el ícono del álbum del mapa;
// «atrás» vuelve al juego donde iban.
// ─────────────────────────────────────────────────────────────
import { SELLOS } from '../../data/sellos';
import { useEstadoJuego } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { Imagen, Pantalla, ubicar } from '../base/Escena';
import './album.css';

const I = '/assets/intro';

export default function Album() {
  const { sellosGanados } = useEstadoJuego();
  return (
    <Pantalla>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, -137, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/pradera.png`} caja={[0, 511, 1920, 569]} />
      <div className="avatar-intro" style={{ position: 'absolute', left: 1656, top: 42 }}>
        <img src={`${I}/avatar-adulto.png`} alt="" style={{ position: 'absolute', left: -19, top: 9, width: 125 }} />
        <img src={`${I}/avatar-nino.png`} alt="" style={{ position: 'absolute', left: 79, top: 47, width: 100 }} />
      </div>

      <Imagen src="/assets/album/libro.webp" caja={[240, 195, 1440, 810]} />
      {SELLOS.map((sello) =>
        sellosGanados.includes(sello.id) ? (
          <img key={sello.id} className="album__sello" src={sello.imagen} alt={sello.nombre} title={sello.nombre} style={ubicar(sello.caja)} />
        ) : (
          <span key={sello.id} className="album__vacio" style={ubicar(sello.caja)} aria-label="Sello por descubrir">
            ?
          </span>
        ),
      )}

      <BotonVolver x={72} y={66} onClick={() => (location.hash = '#/')} />
    </Pantalla>
  );
}
