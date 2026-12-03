// ─────────────────────────────────────────────────────────────
// Ajustes.tsx — #/ajustes (desde la navbar de los mundos).
// No hay diseño en Figma: se arma con las piezas del juego (letrero, paneles
// de madera con encabezado, avatares de los zorros, botones grandes).
//   · Jugadores: nombre del adulto y del niño
//   · Accesibilidad: alto contraste <html data-alto-contraste> y menos
//     animaciones <html data-menos-animaciones> (global.css)
//   · Empezar de cero (botón rojo): borra el progreso, con confirmación dentro
//     del juego (conserva los ajustes)
// Todo se guarda solo, en el navegador.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { BotonAccion, EncabezadoPanel, LetreroTitulo } from '../../componentes';
import { juego, useEstadoJuego, type Ajustes as OpcionesAjustes } from '../../juego/estado';
import { BotonVolver } from '../base/Comunes';
import { Imagen, PanelMadera, Pantalla } from '../base/Escena';
import './ajustes.css';

const I = '/assets/intro';

function Interruptor({ titulo, detalle, activo, alCambiar }: { titulo: string; detalle: string; activo: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <button className={`ajuste ${activo ? 'ajuste--activo' : ''}`} role="switch" aria-checked={activo} onClick={() => alCambiar(!activo)}>
      <span className="ajuste__textos">
        <span className="ajuste__titulo">{titulo}</span>
        <span className="ajuste__detalle">{detalle}</span>
      </span>
      <span className="ajuste__interruptor" aria-hidden>
        <span className="ajuste__bolita" />
      </span>
    </button>
  );
}

/** Fila de un jugador: avatar del zorro, rol y el campo del nombre */
function Jugador({ rol, avatar, valor, alCambiar }: { rol: 'adulto' | 'nino'; avatar: string; valor: string; alCambiar: (v: string) => void }) {
  const adulto = rol === 'adulto';
  return (
    <label className="jugador">
      <span className="jugador__avatar">
        <img src={avatar} alt="" />
      </span>
      <span className="jugador__datos">
        <span className="jugador__rol">{adulto ? 'Adulto' : 'Niño o niña'}</span>
        <input value={valor} maxLength={12} placeholder="Escribe un nombre" onChange={(e) => alCambiar(e.target.value)} />
      </span>
    </label>
  );
}

export default function Ajustes() {
  const { nombres, ajustes } = useEstadoJuego();
  const [confirmando, setConfirmando] = useState(false);
  const cambiarNombre = (rol: 'adulto' | 'nino', valor: string) => juego.actualizar((e) => ({ nombres: { ...e.nombres, [rol]: valor } }));
  const cambiar = (clave: keyof OpcionesAjustes) => (valor: boolean) => juego.actualizar((e) => ({ ajustes: { ...e.ajustes, [clave]: valor } }));
  const volver = () => {
    // Sin espacios de más al guardar los nombres
    juego.actualizar((e) => ({ nombres: { adulto: e.nombres.adulto.trim(), nino: e.nombres.nino.trim() } }));
    location.hash = '#/';
  };
  const empezarDeCero = () => {
    juego.reiniciar();
    location.hash = '#/';
  };

  return (
    <Pantalla>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, -137, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/pradera.png`} caja={[0, 511, 1920, 569]} />
      <LetreroTitulo texto="Ajustes" style={{ position: 'absolute', left: 960, top: 52, transform: 'translateX(-50%)' }} />

      {/* ── Jugadores ── */}
      <PanelMadera caja={[150, 300, 780, 500]} grosor={20}>
        <div className="ajustes__columna">
          <Jugador rol="adulto" avatar={`${I}/avatar-adulto.png`} valor={nombres.adulto} alCambiar={(v) => cambiarNombre('adulto', v)} />
          <Jugador rol="nino" avatar={`${I}/avatar-nino.png`} valor={nombres.nino} alCambiar={(v) => cambiarNombre('nino', v)} />
        </div>
      </PanelMadera>
      <EncabezadoPanel icono="equipo" titulo="Jugadores" style={{ position: 'absolute', left: 540 - 195, top: 300 - 51, width: 390, height: 100 }} />

      {/* ── Accesibilidad ── */}
      <PanelMadera caja={[990, 300, 780, 500]} grosor={20}>
        <div className="ajustes__columna">
          <Interruptor titulo="Alto contraste" detalle="Colores más fuertes y fáciles de distinguir" activo={ajustes.altoContraste} alCambiar={cambiar('altoContraste')} />
          <Interruptor titulo="Menos animaciones" detalle="Sin saltos, destellos ni movimientos" activo={ajustes.menosAnimaciones} alCambiar={cambiar('menosAnimaciones')} />
        </div>
      </PanelMadera>
      <EncabezadoPanel icono="ojo" titulo="Accesibilidad" style={{ position: 'absolute', left: 1380 - 240, top: 300 - 51, width: 480, height: 100 }} />

      {/* ── Abajo: volver · empezar de cero (rojo, advierte) · listo ── */}
      <BotonVolver x={100} y={868} onClick={volver} circular />
      <BotonAccion color="rojo" texto="Empezar de cero" onClick={() => setConfirmando(true)} style={{ left: 960 - 270, top: 862, width: 540 }} />
      <BotonAccion color="azul" texto="Listo" onClick={volver} style={{ left: 1415, top: 862, width: 403 }} />

      {/* Confirmación dentro del juego (antes era la ventanita del navegador) */}
      {confirmando && (
        <div className="ajustes__velo" role="dialog" aria-label="Confirmar empezar de cero">
          <PanelMadera caja={[560, 300, 800, 420]} grosor={20}>
            <div className="ajustes__confirmar">
              <p className="ajustes__confirmar-titulo">¿Empezar de cero?</p>
              <p>Se borran los animales rescatados, los sellos del álbum y en qué pantalla iban. Los ajustes se conservan.</p>
            </div>
          </PanelMadera>
          <BotonAccion color="azul" texto="Cancelar" onClick={() => setConfirmando(false)} style={{ left: 570, top: 780, width: 380 }} />
          <BotonAccion color="rojo" texto="Sí, borrar" onClick={empezarDeCero} style={{ left: 970, top: 780, width: 380 }} />
        </div>
      )}
    </Pantalla>
  );
}
