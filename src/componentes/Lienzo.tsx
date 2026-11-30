// ─────────────────────────────────────────────────────────────
// Lienzo.tsx — Escenario de 1920×1080 que se escala para caber en cualquier
// pantalla sin deformarse (como el frame de Figma).
//
// Dentro del lienzo se puede posicionar todo en píxeles exactos de Figma:
// por ejemplo un botón en x=100, y=857 queda en el mismo lugar en cualquier
// monitor. Si la pantalla no es 16:9, aparecen franjas a los lados o arriba.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type ReactNode } from 'react';
import { ANCHO_LIENZO, ALTO_LIENZO } from '../config';
import './Lienzo.css';

function calcularEscala() {
  return Math.min(window.innerWidth / ANCHO_LIENZO, window.innerHeight / ALTO_LIENZO);
}

export default function Lienzo({ children }: { children: ReactNode }) {
  const [escala, setEscala] = useState(calcularEscala);

  useEffect(() => {
    const alCambiarTamano = () => setEscala(calcularEscala());
    window.addEventListener('resize', alCambiarTamano);
    return () => window.removeEventListener('resize', alCambiarTamano);
  }, []);

  return (
    <div className="lienzo-marco">
      {/* Esta caja ocupa el tamaño ya escalado, para que quede centrada */}
      <div style={{ width: ANCHO_LIENZO * escala, height: ALTO_LIENZO * escala }}>
        <div
          className="lienzo"
          style={{ width: ANCHO_LIENZO, height: ALTO_LIENZO, transform: `scale(${escala})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
