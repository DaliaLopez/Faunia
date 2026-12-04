// ─────────────────────────────────────────────────────────────
// PruebaArduino.tsx — Página para probar el Arduino antes de jugar:
//   · conectar / desconectar (Web Serial en el computador, WebUSB en Android)
//   · ver en vivo todo lo que manda el Arduino
//   · enviar los comandos BIEN, MAL, REPETIR, PISTA, APAGAR, PING
//   · probar que los botones físicos solo cuentan cuando están habilitados
// Sin Arduino funciona igual con el teclado (modo simulado).
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { arduino, COMANDOS, type Boton, type Comando, type EstadoConexion } from '../../hardware/arduino';
import { useEstadoArduino, useMensajesArduino } from '../../hardware/useArduino';
import './dev.css';

const ESTADOS: Record<EstadoConexion, string> = {
  conectado: 'Conectado',
  conectando: 'Conectando…',
  simulado: 'Sin Arduino · modo simulado con el teclado',
};

const BOTONES_FISICOS: { id: Boton; simbolo: string; clase: string; tecla: string }[] = [
  { id: 'CORRECTO', simbolo: '✓', clase: 'verde', tecla: '1' },
  { id: 'REPETIR', simbolo: '↻', clase: 'amarillo', tecla: '2' },
  { id: 'PISTA', simbolo: '💡', clase: 'azul', tecla: '3' },
];

/** Color del botón de cada comando. */
const CLASE_COMANDO: Record<Comando, string> = {
  BIEN: 'verde',
  MAL: 'rojo',
  ERROR: 'gris',
  REPETIR: 'amarillo',
  PISTA: 'azul',
  APAGAR: 'gris',
  PING: 'crema',
};

/** Hora corta para el registro: 14:05:09 */
function horaCorta(milisegundos: number) {
  return new Date(milisegundos).toLocaleTimeString('es-CO', { hour12: false });
}

interface BotonPulsado {
  id: Boton;
  aceptado: boolean;
  hora: number;
}

export default function PruebaArduino() {
  const { estado, luz, vibrando, error, registro, soportado } = useEstadoArduino();

  // Prueba de "botones bloqueados": si no están habilitados, se ignoran.
  const [habilitados, setHabilitados] = useState(true);
  const [ultimoBoton, setUltimoBoton] = useState<BotonPulsado | null>(null);
  const [ultimaCarta, setUltimaCarta] = useState<string | null>(null);

  useMensajesArduino((mensaje) => {
    if (mensaje.tipo === 'BOTON') {
      setUltimoBoton({ id: mensaje.boton, aceptado: habilitados, hora: mensaje.hora });
    }
    if (mensaje.tipo === 'CARTA') setUltimaCarta(mensaje.letra);
    if (mensaje.tipo === 'DESCONOCIDA') setUltimaCarta('?');
  });

  return (
    <div className="dev-pagina">
      <div className="dev-titulo panel">
        <a className="dev-volver" href="#/dev">←</a>
        <h1>Prueba del Arduino</h1>
      </div>

      {/* ── Columna 1: conexión y luz ── */}
      <section className="dev-columna panel" style={{ left: 60 }}>
        <h2>Conexión</h2>
        <p className={`dev-estado dev-estado--${estado}`}>{ESTADOS[estado]}</p>

        {!soportado && (
          <p className="dev-error">Este navegador no puede conectarse al Arduino. Abre el juego en Chrome o Edge (computador) o en Chrome de Android. En iPhone y iPad no se puede.</p>
        )}

        {estado === 'conectado' ? (
          <button className="dev-boton dev-boton--gris" onClick={() => arduino.desconectar()}>
            Desconectar
          </button>
        ) : (
          <button
            className="dev-boton dev-boton--azul"
            disabled={!soportado || estado === 'conectando'}
            onClick={() => arduino.conectar()}
          >
            Conectar Arduino
          </button>
        )}

        {error && <p className="dev-error">{error}</p>}

        <h3>Luz y vibración</h3>
        <div className="dev-luz-caja">
          <div className={`dev-luz luz--${luz} ${vibrando ? 'dev-luz--vibrando' : ''}`} />
          <div>
            <p className="dev-luz-texto">Luz: <strong>{luz}</strong></p>
            <p className="dev-luz-texto">{vibrando ? '📳 Vibrando…' : 'Motor quieto'}</p>
          </div>
        </div>

        <h3>Última carta</h3>
        <div className="dev-carta">{ultimaCarta ?? '—'}</div>
      </section>

      {/* ── Columna 2: comandos y botones físicos ── */}
      <section className="dev-columna panel" style={{ left: 680 }}>
        <h2>Enviar al Arduino</h2>
        <div className="dev-comandos">
          {COMANDOS.map((comando) => (
            <button
              key={comando}
              className={`dev-boton dev-boton--${CLASE_COMANDO[comando]}`}
              onClick={() => arduino.enviar(comando)}
            >
              {comando}
            </button>
          ))}
        </div>

        <h2>Botones físicos</h2>
        <label className="dev-interruptor">
          <input type="checkbox" checked={habilitados} onChange={(e) => setHabilitados(e.target.checked)} />
          Botones habilitados en esta pantalla
        </label>

        <div className="dev-botones-fisicos">
          {BOTONES_FISICOS.map((boton) => {
            const pulsado = ultimoBoton?.id === boton.id;
            return (
              <button
                key={`${boton.id}-${pulsado ? ultimoBoton?.hora : ''}`}
                className={`dev-redondo dev-redondo--${boton.clase} ${pulsado ? 'dev-redondo--pulsado' : ''}`}
                onClick={() => arduino.simular(`BOTON:${boton.id}`)}
                title={`Simular BOTON:${boton.id} (tecla ${boton.tecla})`}
              >
                {boton.simbolo}
              </button>
            );
          })}
        </div>
        <p className="dev-nota">
          {ultimoBoton
            ? `${ultimoBoton.id}: ${ultimoBoton.aceptado ? 'aceptado ✔' : 'ignorado (bloqueado)'}`
            : 'Pulsa un botón del Arduino (o 1, 2, 3).'}
        </p>

        <h3>Simular cartas</h3>
        <div className="dev-comandos dev-comandos--cartas">
          {['V', 'A', 'C', 'P', 'T', 'O', 'G'].map((letra) => (
            <button key={letra} className="dev-boton dev-boton--crema" onClick={() => arduino.simular(`CARTA:${letra}`)}>
              {letra}
            </button>
          ))}
          <button className="dev-boton dev-boton--crema" onClick={() => arduino.simular('DESCONOCIDA:A1 B2 C3 D4')}>
            ?
          </button>
        </div>
      </section>

      {/* ── Columna 3: registro en vivo ── */}
      <section className="dev-columna panel" style={{ left: 1300 }}>
        <div className="dev-registro-cabeza">
          <h2>Mensajes en vivo</h2>
          <button className="dev-boton dev-boton--gris dev-boton--pequeno" onClick={() => arduino.limpiarRegistro()}>
            Limpiar
          </button>
        </div>
        <ol className="dev-registro">
          {registro.length === 0 && <li className="dev-nota">Todavía no hay mensajes.</li>}
          {registro.map((linea, i) => (
            <li key={`${linea.hora}-${i}`} className={`dev-registro__linea dev-registro__linea--${linea.origen}`}>
              <span className="dev-registro__hora">{horaCorta(linea.hora)}</span>
              <span className="dev-registro__flecha">{linea.origen === 'pagina' ? '→' : '←'}</span>
              <code>{linea.texto}</code>
              {linea.origen === 'simulado' && <em> (simulado)</em>}
            </li>
          ))}
        </ol>
      </section>

      <p className="dev-ayuda">
        Sin Arduino: <kbd>A</kbd>–<kbd>Z</kbd> carta · <kbd>1</kbd> Correcto · <kbd>2</kbd> Repetir · <kbd>3</kbd> Pista ·{' '}
        <kbd>0</kbd> carta desconocida
      </p>
    </div>
  );
}
