// ─────────────────────────────────────────────────────────────
// Intro.tsx — Pantallas de entrada:
//   G-001 Portada · G-002 Bienvenida · G-003 Participantes ·
//   G-004 Elegir mundo (Selva bloqueada / desbloqueada) · Próximamente
// ─────────────────────────────────────────────────────────────
import { useRef, useState, type PointerEvent as EventoPuntero, type ReactNode } from 'react';
import { BotonAccion, BotonCircular, Confeti, Dialogo, IndicadorJugador, PanelCompleto, VideoInterpreteGrande } from '../../componentes';
import { abrirAlbum } from '../../juego/album';
import { juego, useEstadoJuego } from '../../juego/estado';
import { En, Imagen, Pantalla, Texto } from '../base/Escena';
import type { PropsPantalla } from '../tipos';
import './intro.css';

const I = '/assets/intro';

/** Cielo + paisaje campestre de la intro */
function FondoIntro({ cieloArriba = -231 }: { cieloArriba?: number }) {
  return (
    <>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, cieloArriba, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/paisaje.png`} caja={[0, 0, 1920, 1081]} />
    </>
  );
}

// ───────────── G-001 Portada ─────────────

export function Portada({ avanzar }: PropsPantalla) {
  return (
    <Pantalla>
      <FondoIntro />
      <Confeti style={{ position: 'absolute', left: 221, top: 189, width: 1490, height: 687 }} />
      <Imagen src={`${I}/logo-faunia.svg`} caja={[541, 101, 825, 277]} />
      <Imagen src={`${I}/zorros-saludando.png`} caja={[477, 277, 953, 953]} />
      <BotonAccion color="verde" texto="JUGAR" onClick={avanzar} style={{ left: 713, top: 854, width: 482 }} />
    </Pantalla>
  );
}

// ───────────── G-002 Bienvenida ─────────────

export function Bienvenida({ avanzar, retroceder }: PropsPantalla) {
  return (
    <Pantalla>
      <FondoIntro />
      <VideoInterpreteGrande video="/videos/historia/G-002.mp4" style={{ position: 'absolute', left: 221, top: 216 }} />
      <PanelCompleto
        titulo="¡Bienvenidos!"
        subtitulo="Un mundo donde aprender, jugar y descubrir juntos es una aventura"
        parrafo="¡Aprendamos jugando en equipo!"
        style={{ position: 'absolute', left: 1114, top: 216, width: 585, height: 560 }}
      />
      <BotonAccion color="azul" texto="Continuar" onClick={avanzar} style={{ left: 1265, top: 849, width: 434 }} />
      <BotonCircular variante="volver" onClick={retroceder} style={{ position: 'absolute', left: 185, top: 856 }} />
      <Imagen src={`${I}/zorro-adulto-bienvenida.png`} caja={[375, 541, 492, 813]} />
      <Imagen src={`${I}/zorro-nino-bienvenida.png`} caja={[814, 705, 419, 661]} />
      <Imagen src={`${I}/logo-faunia.svg`} caja={[1141, 99, 531, 178]} />
    </Pantalla>
  );
}

// ───────────── G-003 Participantes ─────────────

function TarjetaParticipante({
  x,
  numero,
  rol,
  color,
  foto,
  cajaFoto,
  valor,
  alCambiar,
}: {
  x: number;
  numero: 1 | 2;
  rol: 'oyente' | 'sordo';
  color: string;
  foto: string;
  cajaFoto: [number, number, number, number];
  valor: string;
  alCambiar: (v: string) => void;
}) {
  return (
    <div className="participante" style={{ left: x, top: 98, '--color-participante': color } as React.CSSProperties}>
      <div className="participante__cabeza">
        <IndicadorJugador tipo={rol} style={{ position: 'absolute', left: 56, top: 36, background: color }} />
        <p className="participante__titulo">Participante {numero}</p>
        {/* En Figma ambas tarjetas dicen "Rol oyente" */}
        <p className="participante__rol">Rol oyente</p>
      </div>
      <img className="participante__foto" src={foto} alt="" style={{ left: 70 + cajaFoto[0], top: 184 + cajaFoto[1], width: cajaFoto[2], height: cajaFoto[3] }} />
      <input
        className="participante__nombre"
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        placeholder="Escribe tu nombre"
        maxLength={12}
        aria-label={`Nombre del participante ${numero}`}
      />
    </div>
  );
}

export function Participantes({ avanzar }: PropsPantalla) {
  const { nombres } = useEstadoJuego();
  const [adulto, setAdulto] = useState(nombres.adulto);
  const [nino, setNino] = useState(nombres.nino);

  const comenzar = () => {
    juego.actualizar({ nombres: { adulto: adulto.trim(), nino: nino.trim() } });
    avanzar();
  };

  return (
    <Pantalla>
      <FondoIntro />
      <TarjetaParticipante
        x={302}
        numero={1}
        rol="oyente"
        color="#047bcb"
        foto={`${I}/zorro-adulto-participante.png`}
        cajaFoto={[51, -28, 351, 407]}
        valor={adulto}
        alCambiar={setAdulto}
      />
      <TarjetaParticipante
        x={976}
        numero={2}
        rol="sordo"
        color="var(--azul)"
        foto={`${I}/zorro-nino-participante.png`}
        cajaFoto={[70, 42, 313, 337]}
        valor={nino}
        alCambiar={setNino}
      />
      <BotonAccion color="verde" texto="¡Comenzar!" onClick={comenzar} style={{ left: 720, top: 854, width: 482 }} />
    </Pantalla>
  );
}

// ───────────── G-004 Elegir mundo ─────────────

function TarjetaMundo({ x, imagen, nombre, bloqueado, destacado, alElegir }: { x: number; imagen: string; nombre: string; bloqueado: boolean; destacado: boolean; alElegir?: () => void }) {
  return (
    <button className={`mundo ${destacado ? 'mundo--destacado' : ''}`} style={{ left: x }} onClick={bloqueado ? undefined : alElegir} disabled={bloqueado}>
      <img className="mundo__imagen" src={imagen} alt="" />
      <span className="mundo__nombre">{nombre}</span>
      {bloqueado && (
        <>
          <span className="mundo__velo" />
          <span className="mundo__candado">
            <img src={`${I}/candado-grande.svg`} alt="" />
          </span>
        </>
      )}
    </button>
  );
}

/** Mundo que todavía no existe: su ilustración apagada, el candado y «Pronto...» */
/**
 * Carrusel horizontal de los mundos: se desliza con la rueda, con el dedo
 * (tableta) o arrastrando con el mouse. Así la última tarjeta no queda cortada.
 */
function CarruselMundos({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; scroll: number; movido: boolean } | null>(null);
  const alBajar = (e: EventoPuntero<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !caja.current) return; // en tableta desliza el navegador
    arrastre.current = { x: e.clientX, scroll: caja.current.scrollLeft, movido: false };
  };
  const alMover = (e: EventoPuntero<HTMLDivElement>) => {
    const a = arrastre.current;
    const el = caja.current;
    if (!a || !el) return;
    // El lienzo está escalado: se pasa el movimiento del mouse a px del lienzo
    const escala = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const dx = (e.clientX - a.x) / escala;
    if (Math.abs(dx) > 6) a.movido = true;
    el.scrollLeft = a.scroll - dx;
  };
  const alSoltar = () => {
    // Un arrastre no debe contar como clic en la tarjeta
    if (arrastre.current?.movido) {
      const evitarClic = (ev: MouseEvent) => ev.stopPropagation();
      window.addEventListener('click', evitarClic, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', evitarClic, { capture: true }), 0);
    }
    arrastre.current = null;
  };
  return (
    <div ref={caja} className="carrusel-mundos" onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerLeave={alSoltar}>
      <div className="carrusel-mundos__pista">{children}</div>
    </div>
  );
}

function TarjetaPronto({ x, imagen }: { x: number; imagen: string }) {
  return (
    <div className="mundo mundo--pronto" style={{ left: x }}>
      <img className="mundo__imagen" src={imagen} alt="" />
      <span className="mundo__velo" />
      <span className="mundo__candado">
        <img src={`${I}/candado-grande.svg`} alt="" />
      </span>
      <span className="mundo__pronto">Pronto...</span>
    </div>
  );
}

export function ElegirMundo({ avanzar, final = false, alElegirSelva, alElegirGranja }: PropsPantalla & { final?: boolean; alElegirSelva?: () => void; alElegirGranja?: () => void }) {
  const { selvaDesbloqueada } = useEstadoJuego();
  const selvaAbierta = final || selvaDesbloqueada;
  return (
    <Pantalla>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, -137, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/pradera.png`} caja={[0, 511, 1920, 569]} />
      <Imagen src={`${I}/logo-faunia.svg`} caja={[77, 64, 339, 114]} />
      <Texto caja={[77, 200, 772, 58]} tamano={48} peso={700} color="#fff" alinear="center" alto={1.2} style={{ textShadow: '0 5px 4px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
        ¡Explora los mundos de Faunia!
      </Texto>

      <div className="avatar-intro">
        <img src={`${I}/avatar-adulto.png`} alt="" style={{ left: -19, top: 9, width: 125 }} />
        <img src={`${I}/avatar-nino.png`} alt="" style={{ left: 79, top: 47, width: 100 }} />
      </div>

      <CarruselMundos>
        <TarjetaMundo x={99} imagen={`${I}/mundo-granja.png`} nombre="Granja" bloqueado={false} destacado={false} alElegir={alElegirGranja ?? avanzar} />
        <TarjetaMundo x={589} imagen={`${I}/mundo-selva.png`} nombre="Selva" bloqueado={!selvaAbierta} destacado={selvaAbierta} alElegir={alElegirSelva ?? avanzar} />
        <TarjetaPronto x={1079} imagen={`${I}/mundo-polar.webp`} />
        <TarjetaPronto x={1569} imagen={`${I}/mundo-bosque.webp`} />
      </CarruselMundos>

      {/* Practicar todavía no tiene flujo: se deja como está (sin acción) */}
      <nav className="navbar-mundos">
        <span className="navbar-mundos__item">
          <img src={`${I}/icono-practicar.svg`} alt="" style={{ width: 87, height: 82, marginTop: -2, marginBottom: -10 }} />
          Practicar
        </span>
        <span className="navbar-mundos__linea" />
        <button className="navbar-mundos__item navbar-mundos__item--enlace" onClick={abrirAlbum}>
          <img src={`${I}/icono-album.png`} alt="" style={{ width: 69, height: 72 }} />
          Álbum
        </button>
        <span className="navbar-mundos__linea" />
        <a className="navbar-mundos__item navbar-mundos__item--enlace" href="#/ajustes">
          <img src={`${I}/icono-ajustes.svg`} alt="" style={{ width: 71, height: 70 }} />
          Ajustes
        </a>
      </nav>
    </Pantalla>
  );
}

// ───────────── Próximamente (ya no sale en el recorrido; queda para mundos futuros) ─────────────

export function Proximamente({ retroceder }: PropsPantalla) {
  return (
    <Pantalla>
      <Imagen src={`${I}/cielo.jpg`} caja={[0, -137, 1920, 1080]} ajuste="cover" />
      <Imagen src={`${I}/pradera.png`} caja={[0, 511, 1920, 569]} />
      <En caja={[560, 330, 800, 240]} style={{ display: 'grid', placeItems: 'center' }}>
        <Dialogo tipo="subtitulo" style={{ width: 800 }}>
          <span style={{ fontWeight: 700, fontSize: 56 }}>¡Próximamente!</span>
          <span>El mundo de la Selva está en construcción</span>
        </Dialogo>
      </En>
      <BotonCircular tipo="atras" onClick={retroceder} style={{ position: 'absolute', left: 100, top: 857 }} />
    </Pantalla>
  );
}
