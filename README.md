# Faunia · web

Juego educativo bilingüe en **Lengua de Señas Colombiana (LSC)** y español escrito,
para un niño sordo y su acompañante oyente. Hecho con **Vite + React + TypeScript**,
sin backend. Las indicaciones completas del proyecto están en
[`docs/indicaciones.md`](docs/indicaciones.md) (ahí dice JavaScript, pero se cambió a TypeScript).

## Cómo correrlo

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
```

Ábrelo en **Chrome o Edge de computador** (Web Serial y la cámara solo funcionan ahí,
y solo en `localhost`).

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run tipos` | Revisa los tipos de TypeScript |
| `npm run build` | Revisa tipos y genera la versión final en `dist/` |
| `npm run letras` | Regenera las fotos livianas del abecedario |
| `npm run mediapipe` | Vuelve a copiar/descargar los archivos de MediaPipe |

## Páginas

| Dirección | Qué es |
|---|---|
| `#/` | **El juego** (sigue donde iban; el progreso se guarda en el navegador) |
| `#/paso/25` | El juego, saltando directo al paso 25 |
| `#/dev` | Menú de desarrollo: pruebas, "Empezar de cero" y la lista de todos los pasos |
| `#/prueba-arduino` | Conectar el Arduino, ver mensajes en vivo, enviar comandos |
| `#/prueba-mediapipe` | Cámara con los puntos de las manos y reconocimiento en vivo |
| `/grabar.html` | **Grabar las señas modelo** y descargar `senas.json` |
| `#/componentes` | **Catálogo**: todos los componentes de Figma con sus estados |

## El juego (Granja)

El orden de las pantallas **no está escrito a mano**: `src/juego/flujo.ts` lo arma a partir
de los datos de `src/data/animales.ts` (vaca → pato → minirreto 1 → pavo → gato →
minirreto 2 → fin). Agregar un animal = agregar sus datos y sus archivos.

| Archivo | Qué hace |
|---|---|
| `src/data/animales.ts` | Mundos y animales: palabra, imágenes, video de la seña, si tiene tutorial o seña propia, letra que falta en el minirreto y sus posiciones en el mapa |
| `src/juego/flujo.ts` | Arma la lista de pasos (`G-001`…`G-238` de Figma) |
| `src/juego/estado.ts` | Progreso guardado en `localStorage` (`faunia-estado`): nombres, paso, rescatados, puntos, sellos, Selva desbloqueada |
| `src/juego/MotorJuego.tsx` | Muestra la pantalla de cada paso (avanzar / retroceder) |
| `src/pantallas/…` | `intro/`, `mapa/`, `historia/`, `conocer/`, `equipo/`, `actividades/` (deletreo, seña, cartas, tutorial), `minirretos/`, `logros/` |

Puntos: +100 por animal, +200 por cada parte del minirreto. Al terminar la Granja se
desbloquea la Selva (queda guardado) y al tocarla dice "Próximamente".

**Videos de la intérprete**: mientras no existan, cada recuadro dice qué archivo falta.
- Señas: `public/videos/senas/<palabra>.mp4` (vaca, pato, pavo, gato).
- Historia: `public/videos/historia/G-###.mp4` con el número del frame de Figma
  (vaca: `G-009.mp4`; pato: su frame, `G-093.mp4`). Pavo y gato usan las pantallas del
  pato, así que su video lleva el número del pato y el animal: `G-093-pavo.mp4`.
  El botón azul de pista: `G-009-2.mp4` (vaca) y `G-009-2-pato.mp4`…

- Letras (panel "¿Está bien?"): `public/videos/letras/<letra>.mp4` (v.mp4, a.mp4…).

**Home de la granja**: el mapa. Su botón atrás lleva a los mundos (la Selva sigue
bloqueada hasta terminar) y los animales ya rescatados se pueden tocar para volver a
jugarlos; al terminar se vuelve al último mapa al que habían llegado.

**IA en el deletreo**: MediaPipe mira la cámara en vivo. Cuando el modelo reconoce la
letra pedida (`CUADROS_SEGUIDOS_LETRA` cuadros seguidos) dice «¡Seña registrada!», la
imagen queda quieta y ~2 s después «¡Muy bien!». Si en `TIEMPO_MAXIMO_LETRA` (5 s) con las
manos a la vista no la reconoce, registra y dice «No reconocimos la seña». La seña
completa (VACA, PATO…) graba 3 s y compara con las plantillas de palabras: **hay que
grabarlas en `/grabar.html`** (todavía no hay ninguna, así que por ahora siempre dirá
«No reconocimos»).

Las manos guía y el brillo naranja de sugerencia solo salen con la vaca (tutorial).

**Atajos de desarrollo en las actividades del adulto** (sin cámara): `Enter` = la IA
reconoció la seña, `Shift+Enter` = no la reconoció. En el turno del niño, las teclas
`A`–`Z` simulan las cartas y `1`/`2`/`3` los botones físicos (ver abajo).

## Componentes (`src/componentes/`)

Replican el "Tablero de componentes" de Figma con sus medidas exactas. Se importan así:

```tsx
import { BotonAccion, BarraProgreso, EtiquetaTurno, Zorro } from '../componentes';

<BotonAccion color="azul" texto="Continuar" onClick={seguir} />
<BarraProgreso progreso={3} />
<EtiquetaTurno nombre="ALEJO" rol="adulto" activo />
<Zorro pose="adulto-de-pie-activo" />
```

| Carpeta | Componentes |
|---|---|
| `base/` | `Icono`, `Escalar`, `BordeTrazo`, `VideoLSC` (muestra "Falta el video" si no existe) |
| `botones/` | `BotonAccion`, `Boton`, `BotonValidacion`, `BotonCircular`, `Candado`, `BotonReproducir` |
| `paneles/` | `EtiquetaInstruccion`, `EncabezadoPanel`, `LetreroTitulo`, `Dialogo`, `BurbujaDialogo`, `PanelCompleto`, `ModalBilingue`, `PestanaPanel`, `EtiquetaGif`, `VideoInterpreteGrande`, `GifCalificar` |
| `juego/` | `CasillaLetra`, `CasillaPalabra`, `InsigniaEstado`, `EtiquetaTurno`, `IndicadorJugador`, `BarraProgreso`, `InsigniaTocar`, `EtiquetaAnimal`, `TarjetaAnimal`, `TarjetaLetraSena`, `TarjetaSena`, `TarjetaVideoSena`, `IlustracionLector`, `ManoGuia`, `LineaUnion`, `ResaltadoTarjeta` |
| `camara/` | `MarcoCaptura`, `EstadoGrabacion`, `CamaraJugador`, `VideoInterpreteLSC` |
| `recompensas/` | `Sello`, `Monedas`, `Destellos`, `Confeti`, `RayosDeLuz`, `EtiquetaPuntos` |
| `personajes/` | `Zorro`, `IlustracionZorros`, `Animal`, `FondoGranja`, `Gallinero` |

### Bordes de madera / piedra

Los bordes usan las **texturas** de Figma (`public/assets/texturas/`), no un color plano:
`estilos/bordes.css` define `.borde-fuera` (trazo por fuera, como OUTSIDE en Figma) y
`.borde-dentro` (por dentro). Cada componente fija `--grosor`, `--radio` y `--relleno`.
Con `data-tema="selva"` en un contenedor, todo cambia a la textura de piedra.

### Exportar imágenes nuevas de Figma

Las exportaciones de Figma traen pegado el fondo gris del tablero. Para obtener un PNG
transparente desde la exportación SVG:

```bash
node scripts/figma-a-png.ts <url-del-svg> "<inicio del nombre de la capa>" public/assets/…/archivo.png 2
node scripts/limpiar-svg.ts archivo.svg "<inicio del nombre de la capa>"   # si se quiere dejar en SVG
```

## Modo sin Arduino (teclado)

Mientras no haya Arduino conectado, el teclado simula sus mensajes:

| Tecla | Mensaje simulado |
|---|---|
| `A`–`Z`, `Ñ` | `CARTA:X` |
| `1` | `BOTON:CORRECTO` |
| `2` | `BOTON:REPETIR` |
| `3` | `BOTON:PISTA` |
| `0` | `DESCONOCIDA:A1 B2 C3 D4` |

La pastilla de la esquina superior izquierda dice si está **conectado** o **simulado**
(y al tocarla se conecta el Arduino).

## Reconocimiento de señas (MediaPipe)

Todo corre en el navegador, sin internet (los archivos están en `public/mediapipe/`).
No se entrena ningún modelo: se compara contra **plantillas** grabadas por nosotros.

`public/senas.json` ya trae **una plantilla por cada foto del abecedario** (27 letras + la
segunda foto de la P), para que el juego tenga IA desde el principio. Para mejorarla:

1. Abrir `/grabar.html` (carga solo el `senas.json` actual), prender la cámara y elegir una
   etiqueta (V, A, C… o VACA, PATO…).
2. **Grabar ejemplo** (cuenta 3-2-1 y graba 2 s las letras, 3 s las palabras).
   Mejor 5 o más ejemplos por etiqueta, con personas distintas.
3. **Plantillas desde archivos**:
   - 📷 *Desde las fotos del abecedario*: vuelve a crear las plantillas de `public/assets/letras/`.
   - 🎬 *Desde los videos de las señas*: busca `public/videos/senas/vaca.mp4`, `pato.mp4`,
     `pavo.mp4`, `gato.mp4` (nombre de la palabra en minúscula, sin tildes).
   - 🎬 *Usar un video* (con una palabra elegida): usa cualquier video del computador.
4. **Probar** para ver el % de parecido y lo que diría el juego (las letras lo muestran en vivo).
5. **💾 Guardar en el proyecto**: escribe `public/senas.json`, que es lo que usa el juego
   (solo con `npm run dev`; deja una copia del anterior en `respaldos/`, las últimas 10).
   La tarjeta "Archivo" avisa si hay cambios que el juego todavía no usa.
   *Descargar* sirve para pasarle el archivo a otra persona del equipo.

Lo que se graba también queda guardado solo en el navegador (respaldo por si se recarga
la página), pero **el juego no lo lee** hasta que se pulsa "Guardar en el proyecto".

Una seña se considera reconocida si:
1. se parece al menos `UMBRAL_PARECIDO` (60 %) a la seña pedida, **y**
2. ninguna otra se parece claramente más (`MARGEN_EMPATE`). Así una R no pasa por V
   aunque se parezcan 80 %.

Cómo compara (`src/ia/`):
- **Forma de la mano**: puntos relativos a la muñeca, en "tamaños de mano".
- **Posición**: muñeca relativa a la nariz, en "anchos de hombros".
- **Letras**: vecino más cercano · **Palabras**: DTW (secuencias con movimiento).
- Siempre se compara también **en espejo** (personas zurdas).

Valores para calibrar en [`src/config.ts`](src/config.ts):
- `UMBRAL_PARECIDO` (60 %): desde cuánto se considera reconocida.
- `DISTANCIA_CERO_LETRA` / `DISTANCIA_CERO_PALABRA`: si señas bien hechas salen con
  % bajo, **súbelos**; si señas distintas salen con % alto, **bájalos**.

`senas.json` guarda los puntos **sin normalizar**, así que si cambia la forma de comparar
no hay que volver a grabar.

## Estructura

```
grabar.html             herramienta para grabar señas (página aparte)
public/assets/letras/   fotos del alfabeto manual (A.jpg, B.jpg, …)
public/assets/fondos/   fondos de Figma
public/mediapipe/       motor y modelos de MediaPipe (sin internet)
scripts/                utilidades (optimizar fotos, preparar MediaPipe)
src/config.ts           valores ajustables (umbral de la IA, baudios…)
src/hardware/           conexión con el Arduino (Web Serial) y sus hooks
src/ia/                 MediaPipe, normalización, comparación, cámara, grabación
src/componentes/        piezas reutilizables (Lienzo, VistaCamara, …)
src/pantallas/          pantallas del juego y páginas de prueba (dev/)
src/grabar/             código de grabar.html
```

### Escalado 1920×1080

Todo se diseña a 1920×1080 como en Figma. El componente `Lienzo` lo escala para
que quepa en cualquier pantalla sin deformarse, así se pueden usar las medidas
de Figma tal cual (x, y, ancho, alto en píxeles).

### Fotos del abecedario

Las originales están en `../ABC Mónica Carmona/` (muy pesadas). Para regenerar las
versiones web: `npm run letras`. La foto `P-1.jpg` se guarda como `P-2.jpg`.
