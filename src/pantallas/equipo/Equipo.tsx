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
import { BotonAccion, Destellos, EtiquetaTurno, FondoGranja, IndicadorJugador, LetreroTitulo, Zorro, type PoseZorro } from '../../componentes';
import { useMundo } from '../../juego/mundo';
import { nombreDe, useEstadoJuego } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { DECOR, SELVA } from '../base/decor';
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
  const selva = useMundo() === 'selva';
  // Poses de cada mundo (Selva: componente «Zorro» de "Screens 3 SELVA", S-007 / S-053)
  const adultoActivo: PoseZorro = selva ? 'selva/adulto-celebrando-activo' : 'adulto-saludo-activo';
  const ninoActivo: PoseZorro = selva ? 'selva/nino-saludo-activo' : 'nino-saludo-activo';
  const anchoAdulto = selva ? 425 : 557;
  const anchoNino = selva ? 360 : 381;
  // Los pies de los dos zorros van en la misma línea (y = 995), justo debajo de las etiquetas
  // con el nombre: antes las piernas del papá quedaban tapadas por su etiqueta. Cuánto se baja
  // (o sube) cada zorro respecto a Figma, medido donde terminan las botas en cada dibujo.
  const dy = selva
    ? { adulto: { papa: 30, nino: 19 }, nino: { papa: 26, nino: 24 }, juntos: { papa: 30, nino: 16 } }[turno]
    : { adulto: { papa: 37, nino: 34 }, nino: { papa: 36, nino: 0 }, juntos: { papa: 37, nino: -7 } }[turno];

  return (
    <Pantalla>
      {selva ? <FondoGranja /> : <Imagen src="/assets/fondos/mapa.jpg" caja={[0, 0, 1920, 1080]} />}
      <LetreroTitulo texto="¡Somos un equipo!" style={{ position: 'absolute', left: 556, top: 52, width: 807, height: 157 }} />

      {turno === 'adulto' && (
        <>
          <Destellos style={{ position: 'absolute', left: 428, top: 279 + dy.papa, width: 526, height: 180 }} />
          <div className={salto} style={{ position: 'absolute', left: selva ? 500 : 473, top: 254 + dy.papa }}>
            <Zorro pose={adultoActivo} ancho={anchoAdulto} />
          </div>
          <IndicadorJugador tipo="oyente" style={{ position: 'absolute', left: 480, top: 380 + dy.papa }} />
          {selva ? <Imagen src={SELVA.ninoDePie} caja={[1054, 448 + dy.nino, 306, 529]} /> : <Imagen src={DECOR.ninoB} caja={[1060, 449 + dy.nino, 325, 513]} />}
          <Etiqueta nombre={adulto} activo centro={758.5} />
          <Etiqueta nombre={nino} activo={false} centro={1182} />
        </>
      )}

      {turno === 'nino' && (
        <>
          {selva ? (
            <div style={{ position: 'absolute', left: 490, top: 267 + dy.papa }}>
              <Zorro pose="selva/adulto-de-pie" ancho={455} />
            </div>
          ) : (
            <Imagen src={DECOR.adultoA} caja={[470, 267 + dy.papa, 484, 703]} />
          )}
          <Destellos style={{ position: 'absolute', left: 918, top: 381 + dy.nino, width: 464, height: 159 }} />
          <div className={salto} style={{ position: 'absolute', left: 954, top: 449 + dy.nino }}>
            <Zorro pose={ninoActivo} ancho={anchoNino} />
          </div>
          <IndicadorJugador tipo="sordo" style={{ position: 'absolute', left: 1307, top: 569 + dy.nino }} />
          <Etiqueta nombre={adulto} activo={false} centro={738.5} />
          <Etiqueta nombre={nino} activo centro={1143} />
        </>
      )}

      {turno === 'juntos' && (
        <>
          <Destellos style={{ position: 'absolute', left: 428, top: 279 + dy.papa, width: 526, height: 180 }} />
          <div className={salto} style={{ position: 'absolute', left: selva ? 490 : 453, top: 254 + dy.papa }}>
            <Zorro pose={adultoActivo} ancho={anchoAdulto} />
          </div>
          <IndicadorJugador tipo="oyente" style={{ position: 'absolute', left: 470, top: 369 + dy.papa }} />
          <div className={salto} style={{ position: 'absolute', left: 960, top: 457 + dy.nino }}>
            <Zorro pose={ninoActivo} ancho={anchoNino} />
          </div>
          <IndicadorJugador tipo="sordo" style={{ position: 'absolute', left: 1300, top: 549 + dy.nino }} />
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
