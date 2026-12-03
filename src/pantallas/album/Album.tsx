// ─────────────────────────────────────────────────────────────
// Album.tsx — G-004 · Intro · Álbum: el libro abierto con las 10 siluetas
// de los sellos. Los ganados se ven a todo color dentro de su silueta; los
// demás, la silueta vacía con «?».
// Se abre ENCIMA de la pantalla actual (mundos, mapa del nivel, recompensa):
// detrás se sigue viendo el escenario, oscurecido y desenfocado, y al cerrarlo
// se vuelve exactamente al mismo lugar (ver juego/album.ts).
//
// Al abrirse, el libro aparece desde el lomo. Al cerrarse, la página derecha
// se dobla sobre la izquierda (se ve la tapa) y el libro se aleja.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { SELLOS } from '../../data/sellos';
import { cerrarAlbum } from '../../juego/album';
import { juego, useEstadoJuego } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { Imagen, ubicar } from '../base/Escena';
import './album.css';

/** Lo que dura la animación de cerrar el libro (album.css) */
const MS_CERRAR = 750;

export default function Album() {
  const { sellosGanados } = useEstadoJuego();
  const [cerrando, setCerrando] = useState(false);

  const cerrar = useCallback(() => {
    // Con «Menos animaciones» se cierra de una vez
    if (juego.obtener().ajustes.menosAnimaciones) return cerrarAlbum();
    setCerrando(true);
  }, []);

  useEffect(() => {
    if (!cerrando) return;
    const t = setTimeout(cerrarAlbum, MS_CERRAR);
    return () => clearTimeout(t);
  }, [cerrando]);

  // Esc también lo cierra
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [cerrar]);

  // El libro va en dos mitades (izquierda y derecha del lomo) para poder doblar la derecha al cerrar
  const contenido = (
    <>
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
    </>
  );

  return (
    <div className={`album ${cerrando ? 'album--cerrando' : ''}`} role="dialog" aria-modal="true" aria-label="Álbum de sellos">
      <div className="album__libro">
        <div className="album__mitad album__mitad--izquierda">{contenido}</div>
        <div className="album__mitad album__mitad--derecha">
          <div className="album__pagina">{contenido}</div>
          {/* Lado de atrás de la página derecha: la tapa de cuero (se ve al doblarla) */}
          <div className="album__tapa" aria-hidden>
            <span className="album__tapa-estrella">★</span>
          </div>
        </div>
      </div>

      <BotonVolver x={72} y={66} onClick={cerrar} />
    </div>
  );
}
