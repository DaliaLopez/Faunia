// ─────────────────────────────────────────────────────────────
// Album.tsx — G-004 · Intro · Álbum: el libro abierto con las 10 siluetas
// de los sellos. Los ganados se ven a todo color dentro de su silueta; los
// demás, la silueta vacía con «?».
// Se abre ENCIMA de la pantalla actual (mundos, mapa del nivel, recompensa):
// detrás se sigue viendo el escenario, oscurecido y desenfocado, y al cerrarlo
// se vuelve exactamente al mismo lugar (ver juego/album.ts).
// ─────────────────────────────────────────────────────────────
import { useEffect } from 'react';
import { SELLOS } from '../../data/sellos';
import { cerrarAlbum } from '../../juego/album';
import { useEstadoJuego } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { Imagen, ubicar } from '../base/Escena';
import './album.css';

export default function Album() {
  const { sellosGanados } = useEstadoJuego();

  // Esc también lo cierra
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && cerrarAlbum();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, []);

  return (
    <div className="album" role="dialog" aria-modal="true" aria-label="Álbum de sellos">
      {/* El libro se abre (animación) con sus sellos */}
      <div className="album__libro">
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
      </div>

      <BotonVolver x={72} y={66} onClick={cerrarAlbum} />
      <h2 className="album__titulo">Álbum de sellos</h2>
    </div>
  );
}
