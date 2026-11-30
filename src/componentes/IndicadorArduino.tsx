// ─────────────────────────────────────────────────────────────
// IndicadorArduino.tsx — Pastilla pequeña en la esquina superior izquierda
// que muestra si el Arduino está conectado o si estamos en modo simulado.
// Al tocarla (sin Arduino) abre la ventana de Chrome para conectarlo.
// ─────────────────────────────────────────────────────────────
import { arduino } from '../hardware/arduino';
import { useEstadoArduino } from '../hardware/useArduino';
import './IndicadorArduino.css';

const TEXTOS = {
  conectado: 'Arduino conectado',
  conectando: 'Conectando…',
  simulado: 'Simulado (teclado)',
};

export default function IndicadorArduino() {
  const { estado, luz } = useEstadoArduino();

  return (
    <button
      className={`indicador-arduino indicador-arduino--${estado}`}
      onClick={() => estado === 'simulado' && arduino.conectar()}
      title={
        estado === 'simulado'
          ? 'Clic para conectar el Arduino. Teclas: A–Z cartas · 1 Correcto · 2 Repetir · 3 Pista · 0 carta desconocida'
          : 'Arduino conectado'
      }
    >
      <span className="indicador-arduino__punto" />
      {TEXTOS[estado]}
      <span className={`indicador-arduino__luz luz--${luz}`} title={`Luz: ${luz}`} />
    </button>
  );
}
