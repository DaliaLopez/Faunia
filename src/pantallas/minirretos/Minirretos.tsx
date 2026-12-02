// ─────────────────────────────────────────────────────────────
// Minirretos.tsx — Repaso en equipo cada N animales.
//   Unir      G-178…G-189  une cada animal con el video de su seña
//   Completar G-193…G-202  encuentra la letra que falta (carta en el lector)
// Con 2 animales las tarjetas miden 380×280; con 4 (segundo minirreto)
// se achican a 297×219 y se ponen en dos columnas por lado.
// En los minirretos no hay mano guía (solo en el tutorial de la vaca).
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BotonAccion, CasillaPalabra, FondoGranja, InsigniaEstado, TarjetaVideoSena, Zorro, rutaAnimal, type EstadoCasillaPalabra } from '../../componentes';
import { ANIMALES, type Animal } from '../../data/animales';
import { arduino } from '../../hardware/arduino';
import { useMensajesArduino } from '../../hardware/useArduino';
import { BotonVolver, DialogoAbajo, ProgresoNivel } from '../base/Comunes';
import { DECOR } from '../base/decor';
import { Imagen, PanelMadera, Pantalla, type Caja } from '../base/Escena';
import type { PropsPantalla } from '../tipos';
import './minirretos.css';

function ZorroEn({ x, y, ancho }: { x: number; y: number; ancho: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 3, pointerEvents: 'none' }}>
      <Zorro pose="adulto-pensando" ancho={ancho} />
    </div>
  );
}

/** Tarjeta del animal (crema con madera de 20 px) */
function TarjetaMini({ animal, caja, escala }: { animal: Animal; caja: Caja; escala: number }) {
  const [x, y, w, h] = animal.mini.caja;
  return (
    <PanelMadera caja={caja} grosor={20 * escala}>
      <img src={rutaAnimal(animal.mini.imagen)} alt="" style={{ position: 'absolute', left: x * escala, top: y * escala, width: w * escala, height: h * escala }} />
    </PanelMadera>
  );
}

function Base({ children, retroceder }: { children: ReactNode; retroceder: () => void }) {
  return (
    <Pantalla>
      <FondoGranja escena="establo" />
      <BotonVolver x={100} y={857} onClick={retroceder} circular />
      <ProgresoNivel />
      {children}
    </Pantalla>
  );
}

// ───────────── Unir ─────────────

type FaseUnir = 'inicio' | 'eligiendo' | 'elegida' | 'correcta' | 'incorrecta';

/** Colores de la línea y los puntos (Figma) */
/** Pausa entre un video y el siguiente en la cola del minirreto «une» */
const MS_ENTRE_VIDEOS = 900;

const COLOR_LINEA = {
  uniendo: { linea: '#00e1ff', punto: '#02bbd4' },
  correcta: { linea: '#72ec00', punto: '#62c505' },
  hecha: { linea: '#62c505', punto: '#62c505' },
  incorrecta: { linea: '#fc5950', punto: '#f80d00' },
};

function Linea({ desde, hasta, tipo }: { desde: [number, number]; hasta: [number, number]; tipo: keyof typeof COLOR_LINEA }) {
  const c = COLOR_LINEA[tipo];
  return (
    <svg className="linea-mini" width={1920} height={1080}>
      <line x1={desde[0]} y1={desde[1]} x2={hasta[0]} y2={hasta[1]} stroke={c.linea} strokeWidth={30} />
      {[desde, hasta].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={30} fill="#fff" stroke={c.punto} strokeWidth={6} />
      ))}
    </svg>
  );
}

export function MinirretoUnir({ avanzar, retroceder, animales }: PropsPantalla & { animales: string[] }) {
  const lista = animales.map((id) => ANIMALES[id]).filter(Boolean);
  const cuatro = lista.length > 2;
  const escala = cuatro ? 297 / 380 : 1;
  const [ancho, alto] = [380 * escala, 280 * escala];

  // Izquierda: animales (el más reciente arriba); derecha: videos en otro orden
  const izquierda = useMemo(() => [...lista].reverse(), [animales.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const derecha = lista;

  const cajaIzq = (i: number): Caja => (cuatro ? [i % 2 === 0 ? 132 : 548, i < 2 ? 218 : 520, ancho, alto] : [364, i === 0 ? 175 : 525, ancho, alto]);
  const cajaDer = (i: number): Caja => (cuatro ? [i % 2 === 0 ? 1074 : 1490, i < 2 ? 218 : 520, ancho, alto] : [1172, i === 0 ? 175 : 525, ancho, alto]);
  const puntoIzq = (i: number): [number, number] => {
    const [x, y] = cajaIzq(i);
    return [x + ancho + 10, y + 140 * escala];
  };
  const puntoDer = (i: number): [number, number] => {
    const [x, y] = cajaDer(i);
    return [x - 8, y + 140 * escala];
  };

  const [fase, setFase] = useState<FaseUnir>('inicio');
  const [selIzq, setSelIzq] = useState<number | null>(null);
  const [selDer, setSelDer] = useState<number | null>(null);
  const [hechas, setHechas] = useState<string[]>([]); // ids ya unidos

  // ── Cola de videos ──
  // Al empezar, los videos de la intérprete se ven UNO POR UNO (de arriba hacia
  // abajo), con una pausa corta entre cada uno, y la cola vuelve a empezar hasta
  // que unan todas las parejas. Un clic en una tarjeta reproduce ese video.
  const [senales, setSenales] = useState<number[]>(() => derecha.map(() => 0));
  const enCola = useRef(-1); // índice del video que está sonando por la cola
  const faseRef = useRef(fase);
  faseRef.current = fase;
  const hechasRef = useRef(hechas);
  hechasRef.current = hechas;
  const reproducirVideo = (i: number) => setSenales((s) => s.map((v, k) => (k === i ? v + 1 : v)));
  const siguienteEnCola = () => {
    const pendientes = derecha.map((d, i) => (hechasRef.current.includes(d.id) ? -1 : i)).filter((i) => i >= 0);
    if (pendientes.length === 0) return;
    const prox = pendientes.find((i) => i > enCola.current) ?? pendientes[0];
    enCola.current = prox;
    reproducirVideo(prox);
  };
  const alTerminarVideo = (i: number) => {
    if (i !== enCola.current) return; // lo reprodujo un clic: la cola sigue sola
    setTimeout(() => {
      if (faseRef.current === 'eligiendo') siguienteEnCola();
      else enCola.current = i; // retoma cuando vuelvan a elegir
    }, MS_ENTRE_VIDEOS);
  };
  // Arranca (o retoma) la cola cada vez que vuelven a elegir
  const colaActiva = useRef(false);
  useEffect(() => {
    if (fase !== 'eligiendo') {
      colaActiva.current = false;
      return;
    }
    if (colaActiva.current) return;
    colaActiva.current = true;
    const t = setTimeout(siguienteEnCola, MS_ENTRE_VIDEOS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  // Al elegir los dos lados: «¡Listo! Ya eligieron una pareja» → resultado
  useEffect(() => {
    if (fase === 'eligiendo' && selIzq !== null && selDer !== null) setFase('elegida');
  }, [fase, selIzq, selDer]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (fase === 'elegida')
      t = setTimeout(() => {
        const ok = izquierda[selIzq!].id === derecha[selDer!].id;
        arduino.enviar(ok ? 'BIEN' : 'MAL');
        setFase(ok ? 'correcta' : 'incorrecta');
      }, 1400);
    if (fase === 'correcta')
      t = setTimeout(() => {
        const nuevas = [...hechas, izquierda[selIzq!].id];
        setHechas(nuevas);
        setSelIzq(null);
        setSelDer(null);
        if (nuevas.length >= lista.length) {
          arduino.enviar('APAGAR');
          avanzar();
        } else setFase('eligiendo');
      }, 1800);
    if (fase === 'incorrecta')
      t = setTimeout(() => {
        setSelIzq(null);
        setSelDer(null);
        setFase('eligiendo');
      }, 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  const elegir = (lado: 'izq' | 'der', i: number) => {
    if (fase !== 'eligiendo') return;
    const id = (lado === 'izq' ? izquierda : derecha)[i].id;
    if (hechas.includes(id)) return;
    if (lado === 'izq') setSelIzq(i);
    else setSelDer(i);
  };

  const resaltado = (lado: 'izq' | 'der', i: number) => {
    const id = (lado === 'izq' ? izquierda : derecha)[i].id;
    if (hechas.includes(id)) return 'hecha';
    // Pareja equivocada: el resplandor pasa de azul a rojo
    if ((lado === 'izq' ? selIzq : selDer) === i) return fase === 'correcta' ? 'hecha' : fase === 'incorrecta' ? 'incorrecta' : 'elegida';
    return '';
  };

  let zorros: ReactNode;
  if (fase === 'elegida')
    zorros = (
      <>
        <Imagen src={DECOR.adultoC} caja={[233, 736, 498, 642]} z={3} />
        <Imagen src={DECOR.ninoB} caja={[1275, 789, 305, 480]} z={3} />
      </>
    );
  else if (fase === 'incorrecta')
    zorros = (
      <>
        <ZorroEn x={287} y={735} ancho={407} />
        <Imagen src={DECOR.ninoC} caja={[1251, 797, 267, 437]} z={3} />
      </>
    );
  else if (fase === 'correcta')
    zorros = (
      <>
        <Imagen src={DECOR.adultoD} caja={[204, 714, 514, 577]} z={3} />
        <Imagen src={DECOR.ninoE} caja={[1246, 780, 363, 529]} z={3} />
      </>
    );
  else
    zorros = (
      <>
        <Imagen src={DECOR.adultoD} caja={[203, 756, 477, 535]} z={3} />
        <Imagen src={DECOR.ninoE} caja={[1261, 822, 333, 487]} z={3} />
      </>
    );

  const dialogo =
    fase === 'eligiendo' ? '¡Une cada animal con su seña!' : fase === 'elegida' ? '¡Listo! Ya eligieron una pareja' : fase === 'correcta' ? '¡Muy bien!' : fase === 'incorrecta' ? '¡Vamos a intentarlo otra vez!' : null;

  return (
    <Base retroceder={retroceder}>
      {izquierda.map((a, i) => (
        <button key={a.id} className={`tarjeta-mini ${resaltado('izq', i)}`} onClick={() => elegir('izq', i)} style={{ left: cajaIzq(i)[0], top: cajaIzq(i)[1], width: ancho, height: alto }} aria-label={a.palabra}>
          <TarjetaMini animal={a} caja={[0, 0, ancho, alto]} escala={escala} />
        </button>
      ))}
      {derecha.map((a, i) => (
        // Un clic reproduce el video; doble clic elige la tarjeta (insignia «x2»)
        <button
          key={a.id}
          className={`tarjeta-mini ${resaltado('der', i)}`}
          onClick={() => reproducirVideo(i)}
          onDoubleClick={() => elegir('der', i)}
          style={{ left: cajaDer(i)[0], top: cajaDer(i)[1], width: ancho, height: alto }}
          aria-label={`Seña ${a.palabra}: un clic la reproduce, doble clic la elige`}
        >
          <div style={{ transform: `scale(${escala})`, transformOrigin: '0 0' }}>
            <TarjetaVideoSena video={a.videoSena} conFoto={i === 0} senal={senales[i]} alTerminar={() => alTerminarVideo(i)} dobleClic />
          </div>
        </button>
      ))}

      {/* Parejas ya unidas */}
      {hechas.map((id) => (
        <Linea key={id} desde={puntoIzq(izquierda.findIndex((a) => a.id === id))} hasta={puntoDer(derecha.findIndex((a) => a.id === id))} tipo="hecha" />
      ))}
      {/* Pareja actual */}
      {selIzq !== null && selDer !== null && (fase === 'elegida' || fase === 'correcta' || fase === 'incorrecta') && (
        <Linea desde={puntoIzq(selIzq)} hasta={puntoDer(selDer)} tipo={fase === 'elegida' ? 'uniendo' : fase} />
      )}
      {/* Insignias ✓ / ✗ en la esquina de las tarjetas */}
      {izquierda.map((a, i) => {
        const marcada = hechas.includes(a.id) || ((fase === 'correcta' || fase === 'incorrecta') && selIzq === i);
        if (!marcada) return null;
        const [x, y] = cajaIzq(i);
        return <InsigniaEstado key={a.id} tipo={fase === 'incorrecta' && selIzq === i ? 'error' : 'correcto'} style={{ position: 'absolute', left: x + ancho - 59 * escala, top: y + 6, zIndex: 4 }} />;
      })}
      {derecha.map((a, i) => {
        const marcada = hechas.includes(a.id) || ((fase === 'correcta' || fase === 'incorrecta') && selDer === i);
        if (!marcada) return null;
        const [x, y] = cajaDer(i);
        return <InsigniaEstado key={a.id} tipo={fase === 'incorrecta' && selDer === i ? 'error' : 'correcto'} style={{ position: 'absolute', left: x + ancho - 58 * escala, top: y + 6, zIndex: 4 }} />;
      })}

      {zorros}
      {dialogo && (
        <DialogoAbajo ancho={fase === 'correcta' ? undefined : 520}>
          {dialogo}
        </DialogoAbajo>
      )}
      {fase === 'inicio' && (
        <>
          <BotonAccion color="verde" texto="Comenzar" onClick={() => setFase('eligiendo')} style={{ left: 748, top: 855, width: 424, zIndex: 5 }} />
        </>
      )}
    </Base>
  );
}

// ───────────── Completar ─────────────

type FaseCompletar = 'inicio' | 'pasar' | 'registrada' | 'correcta' | 'incorrecta';

export function MinirretoCompletar({ avanzar, retroceder, animales }: PropsPantalla & { animales: string[] }) {
  // El animal más reciente va arriba (en Figma: PATO arriba, VACA abajo)
  const lista = useMemo(() => animales.map((id) => ANIMALES[id]).filter(Boolean).reverse(), [animales.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const [fase, setFase] = useState<FaseCompletar>('inicio');
  const [palabra, setPalabra] = useState(0); // índice de la palabra activa
  const [carta, setCarta] = useState('');
  const [completadas, setCompletadas] = useState<number[]>([]);
  const faseRef = useRef(fase);
  faseRef.current = fase;

  const actual = lista[palabra];
  const esperada = actual ? actual.palabra[actual.faltante] : '';

  const [avisoLectura, setAvisoLectura] = useState(false);
  useMensajesArduino((m) => {
    // Solo cuentan las cartas que se pasan después de pulsar «Comenzar»
    if (faseRef.current !== 'pasar') return;
    // Carta sin leer (luz blanca en el Arduino): no cuenta como error
    if (m.tipo === 'DESCONOCIDA' || m.tipo === 'ERROR') {
      setAvisoLectura(true);
      return;
    }
    if (m.tipo !== 'CARTA') return;
    setAvisoLectura(false);
    setCarta(m.letra.toUpperCase());
    setFase('registrada');
  });

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (fase === 'registrada')
      t = setTimeout(() => {
        const ok = carta === esperada;
        arduino.enviar(ok ? 'BIEN' : 'MAL');
        setFase(ok ? 'correcta' : 'incorrecta');
      }, 1300);
    if (fase === 'correcta')
      t = setTimeout(() => {
        const nuevas = [...completadas, palabra];
        setCompletadas(nuevas);
        setCarta('');
        if (palabra + 1 < lista.length) {
          setPalabra(palabra + 1);
          setFase('pasar');
        } else {
          arduino.enviar('APAGAR');
          avanzar();
        }
      }, 1800);
    if (fase === 'incorrecta')
      t = setTimeout(() => {
        setCarta('');
        setFase('pasar');
      }, 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  const estadoCasilla = (p: number, i: number): { estado: EstadoCasillaPalabra; letra: string } => {
    const a = lista[p];
    if (i !== a.faltante) return { estado: 'fija', letra: a.palabra[i] };
    if (completadas.includes(p)) return { estado: 'correcta', letra: a.palabra[i] };
    if (p !== palabra || fase === 'inicio') return { estado: 'vacia', letra: '' };
    if (fase === 'correcta') return { estado: 'correcta', letra: carta };
    if (fase === 'incorrecta') return { estado: 'incorrecta', letra: carta };
    return { estado: 'activa', letra: carta };
  };

  let zorros: ReactNode;
  if (fase === 'inicio')
    zorros = (
      <>
        <Imagen src={DECOR.adultoD} caja={[258, 726, 477, 535]} z={3} />
        <Imagen src={DECOR.ninoE} caja={[1261, 807, 333, 487]} z={3} />
      </>
    );
  else if (fase === 'registrada')
    zorros = (
      <>
        <Imagen src={DECOR.adultoVector2} caja={[260, 724, 509, 464]} z={3} />
        <Imagen src={DECOR.ninoLupa} caja={[1272, 836, 311, 459]} z={3} />
      </>
    );
  else if (fase === 'correcta')
    zorros = (
      <>
        <Imagen src={DECOR.adultoD} caja={[203, 756, 477, 535]} z={3} />
        <Imagen src={DECOR.ninoE} caja={[1261, 822, 333, 487]} z={3} />
      </>
    );
  else if (fase === 'incorrecta')
    zorros = (
      <>
        <ZorroEn x={255} y={752} ancho={373} />
        <Imagen src={DECOR.ninoC} caja={[1279, 822, 268, 439]} z={3} />
      </>
    );
  else
    zorros = (
      <>
        <Imagen src={DECOR.adultoC} caja={[233, 755, 458, 590]} z={3} />
        <Imagen src={DECOR.ninoB} caja={[1312, 807, 268, 421]} z={3} />
      </>
    );

  const dialogo = fase === 'pasar' ? '¡Completa la palabra!' : fase === 'registrada' ? '¡Letra registrada!' : fase === 'correcta' ? '¡Muy bien!' : fase === 'incorrecta' ? '¡Inténtenlo de nuevo!' : null;

  // Con más de 2 palabras se reparten en el mismo alto (filas de 280 → más juntas)
  const filaY = (p: number) => (lista.length <= 2 ? [176, 527][p] : 150 + p * (560 / lista.length) * 1.1);

  return (
    <Base retroceder={retroceder}>
      {lista.map((a, p) => {
        const y = filaY(p);
        return (
          <div key={a.id}>
            <TarjetaMini animal={a} caja={[282, y, 380, 280]} escala={1} />
            <PanelMadera caja={[738, y, 900, 280]} grosor={20}>
              {a.palabra.split('').map((_, i) => {
                const c = estadoCasilla(p, i);
                return <CasillaPalabra key={i} estado={c.estado} letra={c.letra} style={{ position: 'absolute', left: 102 + i * 182, top: 65, width: 150, height: 150 }} />;
              })}
            </PanelMadera>
          </div>
        );
      })}
      {zorros}
      {dialogo && <DialogoAbajo ancho={fase === 'pasar' ? 520 : undefined}>{fase === 'pasar' && avisoLectura ? 'No pudimos leer la carta. ¡Pásala otra vez!' : dialogo}</DialogoAbajo>}
      {fase === 'inicio' && (
        <>
          <BotonAccion color="verde" texto="Comenzar" onClick={() => setFase('pasar')} style={{ left: 748, top: 857, width: 424, zIndex: 5 }} />
        </>
      )}
    </Base>
  );
}
