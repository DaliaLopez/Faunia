# Prompt para Claude Code — Página web de FAUNIA

> Copia todo lo que está debajo de la línea y pégalo en Claude Code, dentro de una carpeta vacía para el proyecto.

---

## 1. Contexto del proyecto

Estamos haciendo **FAUNIA**, un juego educativo bilingüe en **Lengua de Señas Colombiana (LSC)** y **español escrito** para que lo jueguen juntos un **niño sordo** (que aún no sabe leer bien) y su **acompañante oyente** (papá/mamá, que no sabe LSC).

- Los avatares son **dos zorros**: el **acompañante (adulto)** siempre va a la **izquierda** y el **niño** a la **derecha**. El zorro al que le toca jugar se resalta (resplandor) y el otro se ve apagado.
- **Nivel 1 – Granja** (LO ÚNICO QUE HAY QUE CONSTRUIR AHORA): hay que rescatar **4 animales en este orden: VACA, PATO, PAVO y GATO**.
- **Nivel 2 – Selva** (NO construirlo todavía, pero dejar la estructura de datos lista para agregarlo después): **MONO, TUCÁN, PUMA, TIGRE, SAPO y DANTA**. (En Figma la silueta del sapo aparece como "Rana".)
- **Tutorial**: solo la **VACA** (el primer animal del juego) tiene tutorial. **Todos los demás animales, en ambos niveles, siguen el flujo del PATO** (sin tutorial).
- **Animales sin seña**: la **DANTA** no tiene seña en LSC. Para ella solo se hace el **deletreo** y, en lugar del paso de la seña, aparece un **modal** que diga que esta palabra no tiene seña propia (por ejemplo: «La palabra DANTA no tiene una seña propia en LSC. ¡Por eso la deletreamos!»). Ese modal debe seguir **la misma estética de los demás modales del prototipo** (Modal bilingüe: video de la intérprete a la izquierda, texto y botón a la derecha). Esto debe manejarse con un dato del animal (`tieneSena: false`), no con una pantalla especial.
- Por cada animal hay dos turnos:
  1. **Turno del acompañante**: aprende y hace el **deletreo** de la palabra en LSC letra por letra frente a la cámara, y después la **seña completa** de la palabra. La IA (MediaPipe) intenta reconocerlo; el **niño valida** con botones físicos.
  2. **Turno del niño**: **construye la palabra** pasando **cartas físicas de letras** por un **lector NFC/RFID conectado a un Arduino**. El **acompañante valida** con los botones físicos.
- **Minirretos de repaso** (une cada animal con su seña + completa la palabra con la letra que falta). Son **acumulativos** y su frecuencia depende del mundo:
  - **Granja: cada 2 animales** → Minireto 1 después del PATO (repasa vaca y pato) y Minireto 2 después del GATO (repasa los 4 animales). Después del Minireto 2 termina el nivel.
  - **Selva (después): cada 3 animales** → Minireto 1 con 3 animales y Minireto 2 con los 6.
  - En el minijuego "une animal con su seña", los animales sin seña (danta) no se incluyen.
  - La frecuencia debe ser un dato del mundo (`minirretoCada: 2` / `3`).
- Recompensas: sellos (Sello de cooperación), monedas/puntos (+100, +200, +600) y el mapa se actualiza (la silueta del animal pasa a color).

Reglas de diseño que vienen de la retroalimentación del profesor (respétalas):
- **Muy poco texto**. El niño no lee: prioriza **GIFs/animaciones cortas** y el video de la intérprete LSC. El texto es para el acompañante y debe ser corto.
- Validación con **solo 2 botones**: ✓ Correcto (verde) y ↻ Repetir (amarillo). La **pista** (azul) es **solo para el acompañante** y muestra **solo la letra pendiente**.
- Los botones de validación están **bloqueados** hasta que se completa la acción y luego el verde se **sugiere** con un brillo.
- Las letras del alfabeto manual son **fotos** (no videos). En las tarjetas de letras: al **tocar** una tarjeta, esa foto se **amplía/resalta** para verla mejor. No usar barras de Play. Las **señas de los animales** (seña completa de la palabra: VACA, PATO, PAVO, GATO) sí están en **video** y se muestran en las pantallas de «conocer el animal», en la seña y en la pista de la seña.
- La cámara tiene estados: **en espera** (botón «Comenzar»), **activa**, **en pausa**.

## 2. Diseño (Figma)

Archivo de Figma: https://www.figma.com/design/3qZTzejSNRcR1QfKjN9rbQ/FAUNIA-2

- Página **"Screens 2 GRANJA"**: 242 pantallas nombradas en orden de flujo con el formato `G-### · Flujo · Descripción` (ej. `G-013 · Vaca · Padre · Deletreo · Letra V · Haz la letra`). Incluye un **tablero de componentes** con botones, paneles, casillas, cámara, barra de progreso, sellos, monedas, zorros y animales (con variantes Tema=Granja / Tema=Selva).
- Página **"Screens 3 SELVA"**: 86 pantallas `S-### · …` y su propio **tablero de componentes · Selva**.
- Todas las pantallas son de **1920×1080**. Tipografía: **Parkinsans**.

Si tienes acceso al **MCP de Figma**, úsalo (`get_metadata`, `get_screenshot`, `get_design_context`) para leer las pantallas y replicar posiciones, tamaños, colores y textos. **Programa a partir de los frames tal como están** (no hace falta que en Figma todo sea componente). Si no tienes acceso, pídeme capturas o que exporte las pantallas.

**Importante:** NO programes 242 pantallas a mano. Muchas son la misma plantilla con distinto estado o distinto animal. Identifica los **tipos de pantalla** y conviértelos en **componentes/plantillas reutilizables alimentados por datos**.

## 3. Tecnología

- **Vite + React (JavaScript)**, sin backend. Todo corre en el navegador.
- El juego se ve en **Chrome o Edge de computador** (por Web Serial). Escala el lienzo de 1920×1080 para que quepa en cualquier pantalla manteniendo la proporción.
- Debe correr con `npm run dev` en `localhost` (necesario para cámara y Web Serial).
- Código claro y comentado **en español**; somos estudiantes de diseño y tenemos que entenderlo y mantenerlo.

## 4. Arquitectura sugerida

```
faunia-web/
  public/
    assets/        ← imágenes exportadas de Figma (fondos, zorros, animales, íconos)
    videos/        ← videos LSC (por ahora placeholders)
    gifs/          ← GIFs de instrucciones (placeholders)
    senas.json     ← plantillas de señas grabadas (ver sección 6)
  src/
    data/animales.js     ← datos de cada animal
    data/flujo.js        ← máquina de estados del flujo
    hardware/arduino.js  ← conexión Web Serial
    ia/manos.js          ← MediaPipe + reconocimiento
    componentes/         ← Boton, Panel, CasillaLetra, Camara, BarraProgreso, Zorro, Sello…
    pantallas/           ← plantillas: Historia, ConocerAnimal, Deletreo, Seña, Cartas, Recompensa, Mapa, MiniretoUnir, MiniretoCompletar…
  grabar.html            ← página interna para grabar las señas modelo
```

Datos de mundos y animales (ejemplo):
```js
const mundos = {
  granja: { minirretoCada: 2, animales: ["vaca", "pato", "pavo", "gato"] },
  selva:  { minirretoCada: 3, animales: ["mono", "tucan", "puma", "tigre", "sapo", "danta"] } // para después
};

{ id: "vaca", palabra: "VACA", mundo: "granja", tutorial: true, tieneSena: true,
  imagen: "/assets/vaca.png", silueta: "/assets/vaca-silueta.png", celebrando: "/assets/vaca-celebrando.png",
  videoSena: "/videos/sena-vaca.mp4" }

{ id: "danta", palabra: "DANTA", mundo: "selva", tutorial: false, tieneSena: false, ... }
```
Las **fotos de cada letra** del alfabeto manual son comunes a todas las palabras (`/assets/letras/A.png`, `B.png`, …), así PATO, PAVO y GATO reutilizan las letras que ya existen. Se exportan desde las tarjetas de letras de Figma.

Agregar un animal nuevo debe ser **solo agregar sus datos y sus archivos**, sin tocar las pantallas. En Figma solo están diseñados los flujos de VACA (con tutorial) y PATO (sin tutorial): **PAVO y GATO usan exactamente las plantillas del PATO** con sus propios datos.

## 5. Arduino (Web Serial)

Hay un Arduino Uno conectado por USB con: lector RC522 (cartas con stickers RFID), 3 botones arcade, un motor de vibración y una tira LED WS2812B. El Arduino **no decide nada del juego**: solo avisa y obedece.

- Conexión: `navigator.serial`, **9600 baudios**, mensajes de texto terminados en salto de línea. Debe haber una pantalla/botón **"Conectar Arduino"** (Chrome exige un clic del usuario) y manejo de desconexión/reconexión.

**Mensajes que ENVÍA el Arduino:**
| Mensaje | Significado |
|---|---|
| `LISTO` | arrancó bien |
| `CARTA:A` | pasaron la carta de la letra A |
| `DESCONOCIDA:A1 B2 C3 D4` | carta no registrada |
| `BOTON:CORRECTO` | botón verde |
| `BOTON:REPETIR` | botón amarillo |
| `BOTON:PISTA` | botón azul |
| `PALABRA_COMPLETA` | solo en modo prueba del Arduino (ignorar en el juego) |

**Comandos que la página le ENVÍA al Arduino:**
| Comando | Qué hace el Arduino |
|---|---|
| `BIEN` | luz verde |
| `MAL` | vibra 3 veces (aviso para el niño) + luz roja fija (aviso para los dos) |
| `REPETIR` | luz amarilla y apaga el rojo |
| `PISTA` | luz azul |
| `APAGAR` | apaga la luz |
| `PING` | responde `PONG` |

Lógica en el **turno del niño (cartas)**, igual que en el prototipo:
1. «¡Pon la letra!» → llega `CARTA:X` → **«¡Letra registrada!»** (solo significa que se leyó la carta).
2. La página compara con la letra que toca:
   - Si es la correcta → envía `BIEN` (luz verde) y muestra **«¡Muy bien! El adulto revisará tu letra»**.
   - Si es otra letra o `DESCONOCIDA` → envía `MAL` (vibración para el niño + luz roja) y muestra **«No reconocimos la letra. ¡El adulto la revisará!»** y luego «Pulsa «Bien» o «Repetir»».
3. **En los dos casos decide el acompañante** con los botones: `BOTON:CORRECTO` → **«¡Se aprobó tu letra!»** (envía `BIEN`, se llena la casilla) · `BOTON:REPETIR` → **«Repite la letra»** (envía `REPETIR`, el niño lo intenta otra vez).

En el **turno del acompañante**, los botones físicos los usa el **niño** para validar (✓ / ↻), y `BOTON:PISTA` la usa el acompañante.

Los botones físicos **solo cuentan cuando la pantalla los habilita** (si están bloqueados, ignorar el mensaje).

**Modo sin Arduino (para desarrollo):** teclas del teclado que simulan todo: letras A–Z = `CARTA:X`, `1` = CORRECTO, `2` = REPETIR, `3` = PISTA. Muestra un pequeño indicador de estado del Arduino (conectado / simulado).

## 6. Reconocimiento de señas (MediaPipe)

Usar **`@mediapipe/tasks-vision`** (gratis, código abierto, corre en el navegador):
- **HandLandmarker** (hasta 2 manos, 21 puntos por mano) y **PoseLandmarker** solo para nariz y hombros como referencia.
- **No entrenar ningún modelo en la nube.** El método es por **plantillas**:

**a) Letras del deletreo (estáticas):** comparar la forma de la mano contra ejemplos grabados (vecino más cercano / distancia promedio).
**b) Seña completa de la palabra (con movimiento):** grabar la secuencia de puntos (~2–3 s) y comparar con las plantillas usando **DTW (Dynamic Time Warping)**.

Normalización (para el margen de error):
- Posición relativa a la **muñeca** (forma de la mano) y a la **nariz** (dónde está la mano respecto a la cara).
- Escala relativa al **ancho de hombros** (no importa la distancia a la cámara).
- Comparar también contra la versión **en espejo** (personas zurdas).
- Usar solo los puntos necesarios (manos + nariz + hombros), no los de la cara completa.

**Secuencia exacta (como en el prototipo, no inventar mensajes nuevos):**
1. «Haz la letra señalada» / «Haz la seña» → la cámara capta.
2. **«¡Seña registrada!»** → significa solo que **se capturó**, NO que se aprobó.
3. La IA compara con las plantillas y calcula un **porcentaje de parecido (0–100 %)**. **Margen de error: el umbral es 60 %**:
   - **60 % o más** → **«¡Muy bien! El niño revisará tu seña»**.
   - **Menos de 60 %** → **«No reconocimos la seña. ¡El niño la revisará!»** (y luego «Pulsa «Bien» o «Repetir»»).
   - El 60 % debe estar en **una sola constante en un archivo de configuración** (`UMBRAL_PARECIDO = 0.60`) para poder ajustarlo después de probar con usuarios. En `grabar.html` muestra el porcentaje en vivo al probar una seña, para calibrarlo.
4. **En los dos casos el niño decide** con los botones: ✓ Correcto → **«¡Se aprobó tu seña!»** · ↻ Repetir → **«Repite la seña»** y se vuelve a intentar.

No existe un mensaje tipo «¡Casi! Intenta otra vez»: no está en el prototipo. **La IA solo orienta; la aprobación siempre la da el niño**, así que el juego nunca se bloquea por la IA.

**Página `grabar.html` (solo para nosotros):** cámara en vivo con los puntos dibujados, lista para elegir la etiqueta (letras de la granja: V, A, C, P, T, O, G; palabras: VACA, PATO, PAVO, GATO; se pueden agregar más después), botón **Grabar** (2 s para letras, 3 s para palabras), contador de ejemplos por etiqueta, borrar ejemplos y **Descargar `senas.json`**. Ese archivo se pone en `public/` y el juego lo usa.

## 7. Flujo a implementar

Usa los nombres de los frames de Figma como guía exacta del orden. Resumen:

1. **Intro**: portada (Jugar) → bienvenida → elegir participantes (escribir nombres del acompañante y del niño; en Figma aparecen "ALEJO" y "SEBAS" como ejemplo) → **elegir mundo (G-004)**: la primera vez **solo la Granja está habilitada**; la Selva aparece **bloqueada**.
2. **Inicio de la granja**: mapa con siluetas → «¡Oh, no! Los animales han desaparecido» (video LSC) → buscar el primer animal → **conocer el animal** (imagen + palabra + tarjetas de letras tocables + video de la seña) → instrucciones.
3. **Turno acompañante – Deletreo**: «Somos un equipo» (turno) → antes de comenzar (cámara en espera) → por cada letra: haz la letra → **¡Seña registrada!** → «¡Muy bien! El niño revisará tu seña» **o** «No reconocimos la seña. ¡El niño la revisará!» → el niño decide (✓ / ↻) → «¡Se aprobó tu seña!» / «Repite la seña»; pista disponible (muestra la **foto** de la letra pendiente). → palabra completa → «¡Excelente deletreo!» → celebración.
4. **Turno acompañante – Seña**: mismo esquema con la seña completa → «¡Seña perfecta!» → Sello de cooperación.
5. **Turno niño – Cartas** (solo la primera vez hay **tutorial del lector**): por cada letra: «¡Pon la letra!» → **«¡Letra registrada!»** → «¡Muy bien! El adulto revisará tu letra» **o** «No reconocimos la letra. ¡El adulto la revisará!» → el acompañante decide → «¡Se aprobó tu letra!» / «Repite la letra»; pista. → palabra completa → «¡Lo lograron! +100» → mapa actualizado.
6. Repetir para el siguiente animal con el flujo del **pato** (sin tutorial). Orden: **vaca → pato → Minireto 1 → pavo → gato → Minireto 2**.
7. **Minireto**: une cada animal con su seña (tocar animal y luego video; línea de unión; correcta / incorrecta) → completa la palabra (casillas parciales, falta una letra, se pasa la carta) → recompensas → mapa. El Minireto 1 usa 2 animales y el Minireto 2 usa los 4.
8. **Fin de nivel**: «¡Consiguieron todos los animales!» → **elegir mundo (G-242)**: ahora la **Selva aparece desbloqueada**, tal como en el diseño. Como el nivel Selva todavía no se construye, al tocarla muestra por ahora una pantalla temporal «Próximamente» (con la estética del juego).
   - El desbloqueo se guarda en `localStorage`: si vuelven a abrir el juego después de terminar la granja, la Selva ya aparece habilitada en la pantalla de elegir mundo.

Guardar el progreso (animales rescatados, puntos, sellos) en `localStorage`.

## 8. Recursos

- Exporta de Figma las imágenes necesarias a `public/assets/` con nombres limpios (`vaca.png`, `fondo-granja.png`, `zorro-acompanante-feliz.png`…).
- **Videos de la intérprete LSC:** los voy a poner en `public/videos/` (te los paso en un ZIP o ya descomprimidos). Revisa los nombres de los archivos, organízalos en esta estructura y renómbralos si hace falta, mostrándome primero la lista de cambios:
  - `public/videos/senas/vaca.mp4`, `pato.mp4`, `pavo.mp4`, `gato.mp4`
  - `public/videos/historia/…` (videos de las pantallas de historia e instrucciones, nombrados según la pantalla de Figma, ej. `G-006.mp4`)
  Al final dime **qué videos faltan** según el flujo.
- Si un video o GIF no existe todavía, usa un **placeholder** visible (rectángulo con el nombre del archivo esperado) para que sepamos qué falta.
- Textos: cópialos de las pantallas de Figma.

## 9. Cómo quiero que trabajes

Hazlo **por etapas** y muéstrame cada una funcionando antes de seguir:
1. Proyecto base + escalado 1920×1080 + página de prueba del **Arduino** (conectar, ver mensajes en vivo, botones para enviar BIEN/MAL/etc.) + modo teclado.
2. Página de prueba de **MediaPipe** (cámara + puntos) y **`grabar.html`**.
3. Componentes base (botones con sus estados, paneles, casillas, cámara, zorros con turno, barra de progreso).
4. Flujo **Intro + Vaca (acompañante + niño)** completo.
5. Pato + Minireto 1 + recompensas + mapa.
6. Pavo + Gato + Minireto 2 + fin de nivel. (La Selva NO se construye por ahora; solo deja los datos preparados.)

Al final de cada etapa: dime qué hiciste, cómo probarlo y qué falta. Si algo del diseño no está claro, **pregúntame antes de inventar**.
