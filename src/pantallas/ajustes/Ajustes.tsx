// ─────────────────────────────────────────────────────────────
// Ajustes.tsx — #/ajustes (desde la navbar de los mundos).
// No hay diseño en Figma: usa las piezas del juego (letrero, panel de
// madera, botones). Opciones:
//   · Nombres de los jugadores (adulto y niño)
//   · Alto contraste        → <html data-alto-contraste> (global.css)
//   · Menos animaciones     → <html data-menos-animaciones> (global.css)
//   · Empezar de cero       → borra el progreso (conserva estos ajustes)
// Todo se guarda solo, en el navegador.
// ─────────────────────────────────────────────────────────────
import { BotonAccion, LetreroTitulo } from '../../componentes';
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

export default function Ajustes() {
  const { nombres, ajustes } = useEstadoJuego();
  const cambiarNombre = (rol: 'adulto' | 'nino', valor: string) => juego.actualizar((e) => ({ nombres: { ...e.nombres, [rol]: valor } }));
  const cambiar = (clave: keyof OpcionesAjustes) => (valor: boolean) => juego.actualizar((e) => ({ ajustes: { ...e.ajustes, [clave]: valor } }));
  const volver = () => {
    // Sin espacios de más al guardar los nombres
    juego.actualizar((e) => ({ nombres: { adulto: e.nombres.adulto.trim(), nino: e.nombres.nino.trim() } }));
    location.hash = '#/';
  };
  const empezarDeCero = () => {
    if (!confirm('¿Borrar el progreso (animales rescatados y sellos) y empezar de cero?')) return;
    juego.reiniciar();
    location.hash = '#/';
  };

  return (
    <Pantalla>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, -137, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/pradera.png`} caja={[0, 511, 1920, 569]} />
      <LetreroTitulo texto="Ajustes" style={{ position: 'absolute', left: 960, top: 52, transform: 'translateX(-50%)' }} />

      <PanelMadera caja={[360, 260, 1200, 640]} grosor={20}>
        <div className="ajustes">
          <section className="ajustes__nombres">
            <label>
              <span>Nombre del adulto</span>
              <input value={nombres.adulto} maxLength={12} placeholder="Escribe un nombre" onChange={(e) => cambiarNombre('adulto', e.target.value)} />
            </label>
            <label>
              <span>Nombre del niño</span>
              <input value={nombres.nino} maxLength={12} placeholder="Escribe un nombre" onChange={(e) => cambiarNombre('nino', e.target.value)} />
            </label>
          </section>
          <Interruptor titulo="Alto contraste" detalle="Colores más fuertes y fáciles de distinguir" activo={ajustes.altoContraste} alCambiar={cambiar('altoContraste')} />
          <Interruptor titulo="Menos animaciones" detalle="Sin saltos, destellos ni movimientos" activo={ajustes.menosAnimaciones} alCambiar={cambiar('menosAnimaciones')} />
          <button className="ajustes__borrar" onClick={empezarDeCero}>
            Empezar de cero
          </button>
        </div>
      </PanelMadera>

      <BotonVolver x={72} y={66} onClick={volver} />
      <BotonAccion color="azul" texto="Listo" onClick={volver} style={{ left: 1375, top: 940, width: 360 }} />
    </Pantalla>
  );
}
