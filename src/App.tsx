// ─────────────────────────────────────────────────────────────
// App.tsx — Punto de entrada. Elige qué página mostrar según la dirección:
//   http://localhost:5173/#/                 → el juego (sigue donde iban)
//   http://localhost:5173/#/paso/25          → el juego, en el paso 25
//   http://localhost:5173/#/dev              → menú de desarrollo
//   http://localhost:5173/#/prueba-arduino   → prueba del Arduino
//   http://localhost:5173/#/prueba-mediapipe → prueba de cámara + MediaPipe
//   http://localhost:5173/#/ajustes          → ajustes (nombres y accesibilidad)
//   http://localhost:5173/#/componentes      → catálogo de componentes
//   http://localhost:5173/grabar.html        → grabar señas modelo (otra página)
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type ComponentType } from 'react';
import Lienzo from './componentes/Lienzo';
import IndicadorArduino from './componentes/IndicadorArduino';
import { arduino } from './hardware/arduino';
import MenuDesarrollo from './pantallas/dev/MenuDesarrollo';
import PruebaArduino from './pantallas/dev/PruebaArduino';
import PruebaMediapipe from './pantallas/dev/PruebaMediapipe';
import Catalogo from './pantallas/dev/Catalogo';
import MotorJuego from './juego/MotorJuego';
import { instalarOndaBotones } from './componentes/base/ondaBotones';
import { useEstadoJuego } from './juego/estado';
import Album from './pantallas/album/Album';
import { useAlbumAbierto } from './juego/album';
import Ajustes from './pantallas/ajustes/Ajustes';

const PAGINAS: Record<string, ComponentType> = {
  dev: MenuDesarrollo,
  'prueba-arduino': PruebaArduino,
  'prueba-mediapipe': PruebaMediapipe,
  ajustes: Ajustes,
};

/** Lee la parte de la dirección que va después de "#/". */
function leerRuta() {
  return window.location.hash.replace(/^#\/?/, '');
}

export default function App() {
  const [ruta, setRuta] = useState(leerRuta);
  const { ajustes } = useEstadoJuego();
  const albumAbierto = useAlbumAbierto();

  // Ajustes de accesibilidad: se aplican en <html> y los usa global.css
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.toggleAttribute('data-alto-contraste', ajustes.altoContraste);
    raiz.toggleAttribute('data-menos-animaciones', ajustes.menosAnimaciones);
  }, [ajustes.altoContraste, ajustes.menosAnimaciones]);

  useEffect(() => {
    const alCambiarRuta = () => setRuta(leerRuta());
    window.addEventListener('hashchange', alCambiarRuta);
    // Si Chrome ya tiene permiso para el Arduino, se conecta solo al abrir.
    arduino.reconectarAutomatico();
    // Onda naranja al presionar cualquier botón
    const quitarOnda = instalarOndaBotones();
    return () => {
      window.removeEventListener('hashchange', alCambiarRuta);
      quitarOnda();
    };
  }, []);

  // El catálogo de componentes es una página larga que se desplaza (no va en el lienzo 1920×1080)
  if (ruta === 'componentes') return <Catalogo />;

  const Pagina = PAGINAS[ruta];
  const paso = ruta.match(/^paso\/(\d+)$/);

  return (
    <Lienzo>
      {/* key: al cambiar de página se monta de cero (y se apaga la cámara anterior) */}
      {Pagina ? <Pagina key={ruta} /> : <MotorJuego key="juego" pasoInicial={paso ? Number(paso[1]) : undefined} />}
      {/* El álbum se abre encima de cualquier pantalla (juego/album.ts) */}
      {albumAbierto && <Album />}
      <IndicadorArduino />
    </Lienzo>
  );
}
