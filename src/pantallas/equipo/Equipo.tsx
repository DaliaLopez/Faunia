// ─────────────────────────────────────────────────────────────
// Equipo.tsx — "¡Somos un equipo!": a quién le toca.
//   adulto G-011 · nino G-057 · juntos G-176 (minirretos)
// Las etiquetas de turno se centran donde están en Figma, para que
// cualquier nombre quede bien.
// Cuando CAMBIA el turno, el zorro al que le toca da dos saltitos (los dos,
// si es cooperativo). Si se repite el mismo turno (p. ej. el adulto pasa del
// deletreo a la seña) no saltan otra vez.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { BotonAccion, Destellos, EtiquetaTurno, IndicadorJugador, LetreroTitulo, Zorro } from '../../componentes';
import { nombreDe, useEstadoJuego } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { Imagen, Pantalla } from '../base/Escena';
import type { PropsPantalla } from '../tipos';

type Turno = 'adulto' | 'nino' | 'juntos';

/** Último turno anunciado (mientras la página esté abierta) */
let ultimoTurno: Turno | null = null;

/** Etiqueta centrada en `centro` (x) */
function Etiqueta({ nombre, activo, centro }: { nombre: string; activo: boolean; centro: number }) {
  return (
    <div style={{ position: 'absolute', left: centro, top: 800, transform: 'translateX(-50%)', zIndex: 3 }}>
      <EtiquetaTurno nombre={nombre} activo={activo} />
    </div>
  );
}

export function Equipo({ avanzar, retroceder, turno }: PropsPantalla & { turno: Turno }) {
  const estado = useEstadoJuego();
  const adulto = nombreDe('adulto', estado);
  const nino = nombreDe('nino', estado);
  // Se decide una sola vez al entrar: ¿cambió el turno? (se anota después, en el efecto,
  // porque en desarrollo React calcula el valor inicial dos veces)
  const [salta] = useState(() => ultimoTurno !== turno);
  useEffect(() => {
    ultimoTurno = turno;
  }, [turno]);
  const salto = salta ? 'salto-turno' : undefined;

  return (
    <Pantalla>
      <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />
      <LetreroTitulo texto="¡Somos un equipo!" style={{ position: 'absolute', left: 556, top: 52, width: 807, height: 157 }} />

      {turno === 'adulto' && (
        <>
          <Destellos style={{ position: 'absolute', left: 428, top: 279, width: 526, height: 180 }} />
          <div className={salto} style={{ position: 'absolute', left: 473, top: 254 }}>
            <Zorro pose="adulto-saludo-activo" ancho={557} />
          </div>
          <IndicadorJugador tipo="oyente" style={{ position: 'absolute', left: 480, top: 380 }} />
          <Imagen src={DECOR.ninoB} caja={[1060, 449, 325, 513]} />
          <Etiqueta nombre={adulto} activo centro={758.5} />
          <Etiqueta nombre={nino} activo={false} centro={1182} />
        </>
      )}

      {turno === 'nino' && (
        <>
          <Imagen src={DECOR.adultoA} caja={[470, 267, 484, 703]} />
          <Destellos style={{ position: 'absolute', left: 918, top: 381, width: 464, height: 159 }} />
          <div className={salto} style={{ position: 'absolute', left: 954, top: 449 }}>
            <Zorro pose="nino-saludo-activo" ancho={381} />
          </div>
          <IndicadorJugador tipo="sordo" style={{ position: 'absolute', left: 1307, top: 569 }} />
          <Etiqueta nombre={adulto} activo={false} centro={738.5} />
          <Etiqueta nombre={nino} activo centro={1143} />
        </>
      )}

      {turno === 'juntos' && (
        <>
          <Destellos style={{ position: 'absolute', left: 428, top: 279, width: 526, height: 180 }} />
          <div className={salto} style={{ position: 'absolute', left: 453, top: 254 }}>
            <Zorro pose="adulto-saludo-activo" ancho={557} />
          </div>
          <IndicadorJugador tipo="oyente" style={{ position: 'absolute', left: 470, top: 369 }} />
          <div className={salto} style={{ position: 'absolute', left: 960, top: 457 }}>
            <Zorro pose="nino-saludo-activo" ancho={381} />
          </div>
          <IndicadorJugador tipo="sordo" style={{ position: 'absolute', left: 1300, top: 549 }} />
          <Etiqueta nombre={adulto} activo centro={738.5} />
          <Etiqueta nombre={nino} activo centro={1143} />
        </>
      )}

      <BotonVolver x={100} y={868} onClick={retroceder} circular />
      {turno === 'juntos' ? (
        <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1375, top: 862, width: 434 }} />
      ) : (
        <BotonAccion color="verde" texto="¡Vamos!" onClick={avanzar} style={{ left: 1415, top: 862, width: 403 }} />
      )}
    </Pantalla>
  );
}
