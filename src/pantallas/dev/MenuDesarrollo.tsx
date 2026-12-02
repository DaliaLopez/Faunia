// ─────────────────────────────────────────────────────────────
// MenuDesarrollo.tsx — Menú interno con las páginas de prueba (#/dev).
// Solo es para el equipo; el jugador nunca lo ve.
// Incluye la lista de todos los pasos del juego para saltar a cualquiera.
// ─────────────────────────────────────────────────────────────
import { describirPaso, FLUJO } from '../../juego/MotorJuego';
import { juego, useEstadoJuego } from '../../juego/estado';
import './dev.css';

interface Enlace {
  ruta: string;
  titulo: string;
  detalle: string;
}

const ENLACES: Enlace[] = [
  { ruta: '#/', titulo: 'Juego', detalle: 'Granja completa (sigue donde iban)' },
  { ruta: '#/prueba-arduino', titulo: 'Prueba del Arduino', detalle: 'Conectar, ver mensajes en vivo y enviar comandos' },
  { ruta: '#/prueba-mediapipe', titulo: 'Prueba de MediaPipe', detalle: 'Cámara + puntos de las manos + reconocimiento' },
  { ruta: '/grabar.html', titulo: 'Grabar señas', detalle: 'Grabar las señas modelo y guardar senas.json' },
  { ruta: '#/componentes', titulo: 'Componentes', detalle: 'Todos los componentes de Figma con sus estados' },
];

export default function MenuDesarrollo() {
  const estado = useEstadoJuego();
  return (
    <div className="dev-pagina">
      <div className="dev-titulo panel">
        <h1>Faunia · Menú de desarrollo</h1>
      </div>

      <div className="dev-menu dev-menu--con-pasos">
        {ENLACES.map((enlace) => (
          <a key={enlace.titulo} className="dev-menu__item panel" href={enlace.ruta}>
            <strong>{enlace.titulo}</strong>
            <span>{enlace.detalle}</span>
          </a>
        ))}
        <button
          className="dev-menu__item panel"
          onClick={() => {
            juego.reiniciar();
            location.hash = '#/';
          }}
        >
          <strong>Empezar de cero</strong>
          <span>
            Borra el progreso guardado (sellos: {estado.sellosGanados.length}, rescatados: {estado.rescatados.join(', ') || 'ninguno'})
          </span>
        </button>
      </div>

      <div className="dev-pasos panel">
        <strong>Saltar a un paso ({FLUJO.length})</strong>
        <ol start={0}>
          {FLUJO.map((p, i) => (
            <li key={i} className={i === estado.paso ? 'actual' : ''}>
              <a href={`#/paso/${i}`}>
                {i}. {describirPaso(p)}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
