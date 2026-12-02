// ─────────────────────────────────────────────────────────────
// Catalogo.tsx — Todos los componentes con sus estados, ordenados como el
// "Tablero de componentes" de Figma, para compararlos lado a lado.
// Página interna: http://localhost:5173/#/componentes
// ─────────────────────────────────────────────────────────────
import { useState, type ReactNode } from 'react';
import {
  Animal, BarraProgreso, Boton, BotonAccion, BotonCircular, BotonReproducir, BotonValidacion, BurbujaDialogo,
  CamaraJugador, Candado, CasillaLetra, CasillaPalabra, Confeti, Destellos, Dialogo, EncabezadoPanel,
  EstadoGrabacion, EtiquetaAnimal, EtiquetaGif, EtiquetaInstruccion, EtiquetaTurno,
  FondoGranja, Gallinero, GifCalificar, Icono, IlustracionLector, IlustracionZorros, IndicadorJugador,
  InsigniaEstado, InsigniaTocar, LetreroTitulo, LineaUnion, ManoGuia, MarcoCaptura, ModalBilingue,
  PanelCompleto, PestanaPanel, RayosDeLuz, ResaltadoTarjeta, Sello, TarjetaAnimal,
  TarjetaLetraSena, TarjetaSena, TarjetaVideoSena, VideoInterpreteGrande, VideoInterpreteLSC, Zorro,
  rutaAnimal, type NombreIcono, type PoseZorro,
} from '../../componentes';
import { fotoLetra } from '../../data/letras';
import './catalogo.css';

const ICONOS: NombreIcono[] = [
  'play', 'flecha-derecha', 'check', 'repetir', 'bombillo', 'camara', 'video', 'cerrar', 'oido', 'oido-tachado',
  'mano', 'ojo', 'estrella', 'apreton', 'granero', 'deletreo', 'sena', 'zap', 'escudo', 'tarjeta', 'lector',
  'equipo', 'hoja',
];

const POSES: PoseZorro[] = [
  'adulto-de-pie-activo', 'adulto-lupa', 'adulto-pensando', 'adulto-preocupado', 'adulto-saludo-activo',
  'adulto-senalando-activo', 'adulto-sorprendido-activo', 'nino-feliz-activo', 'nino-lupa', 'nino-lupa-activo',
  'nino-pensando-activo', 'nino-saludo-activo', 'nino-pensando',
];

function Seccion({ titulo, descripcion, children }: { titulo: string; descripcion: string; children: ReactNode }) {
  return (
    <section className="catalogo__seccion">
      <h2>{titulo}</h2>
      <p>{descripcion}</p>
      <div className="catalogo__componentes">{children}</div>
    </section>
  );
}

/** Caja punteada como las de Figma (agrupa las variantes de un componente). */
function Grupo({ children, columna = false }: { children: ReactNode; columna?: boolean }) {
  return <div className={`catalogo__grupo ${columna ? 'catalogo__grupo--columna' : ''}`}>{children}</div>;
}

export default function Catalogo() {
  const [progreso, setProgreso] = useState(2);
  const foto = fotoLetra('V');

  return (
    <div className="catalogo" data-tema="granja">
      <header className="catalogo__cabeza">
        <a href="#/dev">← Menú</a>
        <h1>FAUNIA · Componentes</h1>
      </header>

      <Seccion titulo="Iconos" descripcion="Iconos de interfaz (48×48). Usar como instancia dentro de botones y etiquetas.">
        <div className="catalogo__iconos">
          {ICONOS.map((n) => (
            <Icono key={n} nombre={n} color="#fff" />
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Botones" descripcion="Acciones principales, validación y navegación.">
        <Grupo>
          <BotonAccion color="azul" texto="Continuar" />
          <BotonAccion color="verde" texto="¡Vamos!" />
        </Grupo>
        <Grupo>
          <Boton texto="Continuar" />
        </Grupo>
        <Grupo>
          <BotonValidacion tipo="correcto" estado="bloqueado" />
          <BotonValidacion tipo="pista" estado="activo" />
          <BotonValidacion tipo="repetir" estado="bloqueado" />
          <BotonValidacion tipo="vacio" estado="bloqueado" />
          <BotonValidacion tipo="pista" estado="seleccionado" />
          <BotonValidacion tipo="repetir" estado="activo" />
          <BotonValidacion tipo="correcto" estado="activo" />
          <BotonValidacion tipo="correcto" estado="seleccionado" />
        </Grupo>
        <Grupo>
          <BotonCircular tipo="atras" />
          <div data-tema="selva">
            <BotonCircular tipo="atras" />
          </div>
        </Grupo>
        <Grupo columna>
          <BotonCircular tipo="atras" variante="volver" />
          <BotonCircular tipo="adelante" />
          <BotonCircular tipo="cerrar" />
        </Grupo>
        <div style={{ position: 'relative', width: 34.5, height: 34.5 }}>
          <Candado />
        </div>
        <BotonReproducir />
      </Seccion>

      <Seccion titulo="Paneles y textos" descripcion="Instrucciones, encabezados y cuadros de diálogo.">
        <Grupo>
          <EtiquetaInstruccion icono="deletreo" texto="Haz el deletreo en LSC" />
          <EtiquetaInstruccion icono="mano" texto="Completa la palabra" />
          <EtiquetaInstruccion icono="sena" texto="Haz la seña en LSC" />
          <EtiquetaInstruccion icono="lector" texto="Lector" />
        </Grupo>
        <Grupo>
          <EncabezadoPanel icono="deletreo" titulo="Haz el deletreo en LSC" />
        </Grupo>
        <Grupo>
          <LetreroTitulo texto="¡Somos un equipo!" />
        </Grupo>
        <Grupo>
          <Dialogo tipo="subtitulo" style={{ width: 585 }}>Subtitulo</Dialogo>
          <Dialogo tipo="titulo">Titulo</Dialogo>
        </Grupo>
        <Grupo>
          <BurbujaDialogo texto="¡Muy bien! Ya registraste todas las letras." />
        </Grupo>
        <Grupo>
          <PanelCompleto titulo="Titulo" subtitulo="Subtitulo" parrafo="Parrafo" style={{ width: 585 }} />
        </Grupo>
        <Grupo>
          <ModalBilingue titulo="¡Seña perfecta!" subtitulo="¡Ganaron juntos un sello!" textoBoton="Reclamar" video="/videos/historia/G-055.mp4" />
        </Grupo>
        <Grupo>
          <PestanaPanel />
        </Grupo>
        <EtiquetaGif />
        <Grupo>
          <VideoInterpreteGrande video="/videos/historia/ejemplo.mp4" />
        </Grupo>
        <GifCalificar />
      </Seccion>

      <Seccion titulo="Juego" descripcion="Casillas, turnos, progreso e insignias del reto.">
        <Grupo>
          <CasillaLetra estado="vacia" letra="V" />
          <CasillaLetra estado="capturada" letra="V" foto={foto} />
          <CasillaLetra estado="correcta" letra="V" foto={foto} />
          <CasillaLetra estado="error" letra="V" foto={foto} />
          <CasillaLetra estado="oculta" letra="V" />
        </Grupo>
        <Grupo>
          <CasillaPalabra estado="fija" letra="P" />
          <CasillaPalabra estado="vacia" letra="P" />
          <CasillaPalabra estado="activa" letra="P" />
          <CasillaPalabra estado="correcta" letra="P" />
          <CasillaPalabra estado="incorrecta" letra="P" />
        </Grupo>
        <Grupo>
          <InsigniaEstado tipo="correcto" />
          <InsigniaEstado tipo="error" />
        </Grupo>
        <Grupo>
          <EtiquetaTurno nombre="ALEJO" rol="adulto" activo />
          <EtiquetaTurno nombre="ALEJO" rol="adulto" activo={false} />
        </Grupo>
        <Grupo>
          <IndicadorJugador tipo="oyente" />
          <IndicadorJugador tipo="sordo" />
        </Grupo>
        <Grupo columna>
          {[0, 1, 2, 3, 4].map((p) => (
            <BarraProgreso key={p} fraccion={p / 4} etiqueta="Progreso de la Granja" />
          ))}
          <label className="catalogo__control">
            Probar: <input type="range" min={0} max={4} value={progreso} onChange={(e) => setProgreso(+e.target.value)} />
          </label>
          <BarraProgreso fraccion={progreso / 4} etiqueta="Progreso de la Granja" />
        </Grupo>
        <InsigniaTocar />
        <Grupo>
          <EtiquetaAnimal imagen={rutaAnimal('vaca-1')} />
        </Grupo>
        <Grupo>
          <TarjetaAnimal palabra="PATO" imagen={rutaAnimal('pato-2')} textoArriba />
          <TarjetaAnimal palabra="VACA" imagen={rutaAnimal('vaca-1')} />
        </Grupo>
        <TarjetaLetraSena letra="P" foto={fotoLetra('P')} />
        <TarjetaSena video="/videos/senas/vaca.mp4" />
        <Grupo>
          <TarjetaVideoSena video="/videos/senas/vaca.mp4" />
          <TarjetaVideoSena video="/videos/senas/pato.mp4" />
        </Grupo>
        <IlustracionLector />
        <ManoGuia />
        <Grupo>
          {(['uniendo', 'correcta', 'incorrecta'] as const).map((e) => (
            <div key={e} style={{ position: 'relative', width: 420, height: 64 }}>
              <LineaUnion estado={e} />
            </div>
          ))}
        </Grupo>
        <Grupo>
          <ResaltadoTarjeta estado="seleccionada" />
          <ResaltadoTarjeta estado="correcta" />
          <ResaltadoTarjeta estado="incorrecta" />
        </Grupo>
      </Seccion>

      <Seccion titulo="Cámara y video" descripcion="Captura del jugador y video del intérprete LSC.">
        <Grupo>
          <div className="catalogo__marco" style={{ width: 355, height: 408 }}>
            <MarcoCaptura formato="vertical" estado="grabacion" />
          </div>
          <div className="catalogo__marco" style={{ width: 700, height: 310 }}>
            <MarcoCaptura formato="horizontal" estado="validado" />
          </div>
          <div className="catalogo__marco" style={{ width: 700, height: 310 }}>
            <MarcoCaptura formato="horizontal" estado="grabacion" camaraActiva />
          </div>
          <div className="catalogo__marco" style={{ width: 700, height: 310 }}>
            <MarcoCaptura formato="horizontal" estado="inactiva" />
          </div>
          <div className="catalogo__marco" style={{ width: 355, height: 408 }}>
            <MarcoCaptura formato="vertical" estado="inactiva" />
          </div>
        </Grupo>
        <Grupo>
          <EstadoGrabacion activa={false} />
          <EstadoGrabacion activa />
        </Grupo>
        <VideoInterpreteLSC video="/videos/historia/ejemplo.mp4" />
        <Grupo>
          <CamaraJugador formato="vertical" estado="pausa" />
          <CamaraJugador formato="horizontal" estado="validado" />
        </Grupo>
      </Seccion>

      <Seccion titulo="Recompensas" descripcion="Sellos, ícono del álbum y efectos de celebración.">
        <Grupo>
          <Sello id="cooperacion" style={{ width: 280, height: 280 }} />
          <Sello id="guardianes-granja" style={{ width: 280, height: 280 }} />
          <Sello id="grandes-aventureros" style={{ width: 280, height: 280 }} />
          <Sello id="juntos-logramos" style={{ width: 280, height: 280 }} />
        </Grupo>
        <Destellos />
        <Grupo>
          <Confeti tamano="mediano" />
          <Confeti tamano="grande" />
        </Grupo>
        <RayosDeLuz />
      </Seccion>

      <Seccion titulo="Personajes" descripcion="Zorros de la granja (adulto oyente / niño sordo) y escenas ilustradas.">
        <Grupo>
          {POSES.map((p) => (
            <Zorro key={p} pose={p} />
          ))}
        </Grupo>
        <Grupo>
          <IlustracionZorros escena="zorros-preocupados" />
          <IlustracionZorros escena="zorros-choca-cinco" />
          <IlustracionZorros escena="zorros-colas-unidas" />
        </Grupo>
      </Seccion>

      <Seccion titulo="Animales de granja" descripcion="Animales del nivel 1: normal, silueta (mapa y retos) y celebrando.">
        <Grupo>
          <Animal imagen="vaca-1" />
          <Animal imagen="vaca-2" />
          <Animal imagen="vaca-silueta" />
        </Grupo>
        <Grupo>
          <Animal imagen="pato-1" />
          <Animal imagen="pato-2" />
          <Animal imagen="pato-silueta" />
        </Grupo>
        <Grupo columna>
          <Animal imagen="gato-1" />
          <Animal imagen="gato-silueta" />
        </Grupo>
        <Grupo columna>
          <Animal imagen="pavo-1" />
          <Animal imagen="pavo-silueta" />
        </Grupo>
        <Grupo>
          <Animal imagen="vaca-celebrando" />
          <Animal imagen="pato-celebrando" />
        </Grupo>
      </Seccion>

      <Seccion titulo="Escenarios" descripcion="Fondos, texturas y elementos de escenario de la granja.">
        <Grupo>
          <div className="catalogo__fondo">
            <FondoGranja escena="establo" />
          </div>
          <div className="catalogo__fondo">
            <FondoGranja escena="campo" />
          </div>
        </Grupo>
        <Gallinero />
      </Seccion>
    </div>
  );
}
