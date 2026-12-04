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
| `npm run dataset` | Prepara la carpeta `Abecedario Faunia` para entrenar las señas (ver más abajo) |

## Estado del proyecto (diciembre de 2026)

Resumen corto: **el nivel de la Granja se puede jugar completo** de principio a fin.
Lo que falta es sobre todo **material** (videos y fotos que hay que convertir o
elegir) y **probar con el Arduino real**.

### ✅ Lo que ya está hecho

**Pantallas (iguales al prototipo de Figma "Screens 2 GRANJA")**
- Inicio: portada, bienvenida, participantes (nombres), elegir mundo (los mundos
  «Pronto…» muestran su ilustración: polar y bosque). Navbar: Álbum · Ajustes.
- Mapa de la granja (es el "home"): animales perdidos (con botón «Continuar»), buscar
  el siguiente animal, mapa actualizado (barra de progreso + ícono del álbum),
  anuncios de los minirretos y final del nivel.
  - El botón atrás del mapa lleva a la pantalla anterior; «Salir» lleva a los mundos.
  - Los animales ya rescatados se pueden tocar para volver a jugarlos.
- Por cada animal (vaca, pato, pavo y gato), en dos bloques (ver «Flujo de cada animal»):
  deletreo (pantalla puente, conocer el deletreo, cámara) y seña (pantalla puente,
  conocer la seña, cámara, **sello**), y luego el turno del niño con las cartas.
- **Sellos y álbum**: cada animal da un sello al terminar la seña del adulto
  (vaca → Cooperación, pato → Guardianes de la granja, pavo → Grandes aventureros,
  gato → Juntos lo logramos). Al pulsar «Guardar», una copia vuela al ícono del álbum,
  sale «¡Sello guardado!» y sube el número del ícono. El álbum se abre **encima** de la
  pantalla actual (y al cerrarlo se vuelve al mismo lugar); los no ganados son siluetas
  con «?». Los 6 sellos de la Selva también se ganan (ver «El juego (Selva)»).
- **Barra superior del nivel**: atrás (pantalla anterior) · barra de progreso · álbum ·
  **Salir de la partida** (vuelve a Elegir mundo; el progreso queda guardado).
- Elegir mundo: carrusel que se desliza (rueda, dedo o arrastrar con el mouse).
- **Ya no hay monedas ni tienda.**
- **Ajustes** (`#/ajustes`): nombres, alto contraste, menos animaciones, empezar de cero.
- Tutorial del lector de cartas (solo con el primer animal de cada mundo: vaca y mono).
- Minirretos: unir cada animal con su seña y completar la palabra.
- Al terminar la Granja se desbloquea la Selva (queda guardado).
- **Selva (nivel 2)** completa, según "Screens 3 SELVA": mono → rana → tucán → minirreto →
  puma → tigre → danta → minirreto final (ver «El juego (Selva)»).
- El progreso, los sellos, los nombres y los ajustes se guardan en el navegador.
- Barra de progreso: 25 % por animal rescatado (el número solo aparece al pasar el
  cursor). Va en los mapas del nivel y en las actividades (deletreo, seña, cartas, minirretos).
- Videos: se reproducen una vez y queda el botón ▶ (madera y durazno) para repetirlos.
  Las imágenes ampliables tienen una lupa (un solo clic), también las pistas.
- Animaciones: la mano guía toca 3 veces y se desvanece (el botón queda iluminado),
  los botones crecen al pasar el cursor y se achican al presionarlos, y el zorro al
  que le toca da dos saltitos cuando cambia el turno.
- IA: antes de «¡Seña registrada!» hay una pausa de 1,5 s con un círculo «Analizando…»
  (`PAUSA_RECONOCIMIENTO`). En el deletreo se avisa «Usa una sola mano…».
- Cursor con la mano del tutorial y onda naranja al presionar cualquier botón.
- Las manos guía y el brillo naranja de sugerencia solo salen con la vaca (es el tutorial).
- En el turno del niño **no se escribe el nombre del animal** ni las letras de las casillas
  (sería darle la respuesta). Su pista es la foto de la seña de la letra, no la letra.
- El video de la seña en el turno del niño se ve quieto y se reproduce una vez al tocarlo.

**Reconocimiento de señas con la cámara (MediaPipe)**
- Funciona sin internet, comparando contra señas grabadas (`public/senas.json`).
- Letras quietas: se reconocen en vivo; apenas el modelo reconoce la letra dice
  «¡Seña registrada!», la imagen se queda quieta y luego «¡Muy bien!» o
  «No reconocimos la seña». Probado: con la foto de la V la reconoce.
- Letras con movimiento (G, J, Ñ, S, X, Z) y señas de los animales: se graba un
  pedacito de video y se compara por secuencia.
- `senas.json` tiene **496 ejemplos** (1 de diciembre): fotos del abecedario de Mónica
  Carmona, grabaciones de cámara, las **296 fotos** de "Abecedario Faunia" (incluidas
  las HEIC del iPhone), **30 videos** de G, J, Ñ, S, X, Z y **45 videos** de los 9 animales
  (4 por animal de dos personas + el de la profe).
- **Cuánto reconoce** (medido con ejemplos que el modelo no había visto):
  | | Antes | Ahora |
  |---|---|---|
  | Letras quietas, cámara | 78 de 84 | 78 de 84 |
  | G, J, Ñ, S, X, Z, cámara | 5 de 16 | 11 de 16 |
  | Señas de animales, persona nueva | 0 de 36 | 17 de 36 |
  | Fotos HEIC (sin cara visible) | 19 de 95 | 44 de 95 |
  Siguen fallando PAVO, MONO, SAPO, la Z y M con N (ver pendientes).
- Las plantillas de los animales de antes **estaban dañadas** (eran el primer cuadro del
  video repetido: el servidor no dejaba adelantar los videos). Ya está corregido.

**Videos de la intérprete**
- Señas de los 9 animales en `public/videos/senas/`.
- Diálogos puestos en sus pantallas (ver las tablas «Diálogos ya puestos» y «Videos de la historia»).
- Los videos cuadrados de fondo azul se ven completos, sin cortar las manos.
- Donde todavía no hay video, el recuadro dice qué archivo falta.

**Arduino (`faunia_lector_cartas.ino`)**
- Lee la **letra escrita en la carta** (texto NDEF) y la envía a la página.
  Antes solo leía el número de la carta y por eso ninguna funcionaba.
- Botones: amarillo (pin 2) repetir, verde (pin 3) correcto, azul (pin 4) pista.
  Cada uno enciende su color y la página lo recibe (el botón de la pantalla hace la onda).
- Luces: verde = bien · naranja = mal, no reconocida o carta mal leída (2 s) ·
  amarillo (255,255,0) = **solo el botón amarillo físico** · azul = pista.
  **Ya no hay luz blanca**: sin actividad o sin comunicación con la página, la tira se apaga.
- Vibra (pulsos de 900 ms) **solo** cuando el sistema no reconoce (seña o carta) y al
  presionar el botón amarillo físico.
- Ya no usa `delay()`, así que no se pierden botones ni mensajes.
- El sketch anterior quedó guardado en `respaldos/faunia_lector_cartas.original.ino`.

**Diálogos ya puestos**

| Pantalla | Video |
|---|---|
| ¡Oh, no! (los animales desaparecieron) | "¡Oh, no! Los animales…" |
| ¿Cómo encontramos al primer animal? | "¿Cómo encontramos al primer animal" |
| Encontremos al siguiente animal (pato, pavo, gato) | "¡Encontremos al siguiente animal!" |
| ¡Tienen una pista! (botón azul) | "Si no saben qué hacer…" |
| ¡Ahora tú calificarás! (al adulto) | "¡Tú serás el juez!…" |
| Calificar al niño | "¿La palabra que armó el niño…" |
| ¡Es tu turno! (tutorial) | "¡Ahora es tu turno!…" |
| Instrucción de unir | "Une cada animal con su seña…" |
| Instrucción de completar | "¡Completa la palabra! Escribe…" |
| Anuncio del reto | "Para encontrar a los demás animales…" |
| ¡Excelente deletreo! | "¡Muy bien! Deletreaste…" |
| ¡Seña perfecta! | "¡Muy bien! Hiciste correctamente…" |

### ⏳ Lo que falta

**1. Probar el Arduino de verdad** (no se ha probado con la placa)
- Subir `faunia_lector_cartas.ino` desde el Arduino IDE (necesita las librerías
  *MFRC522* y *Adafruit NeoPixel*).
- Cerrar el Monitor Serie (si está abierto, Chrome no puede usar el puerto).
- En el juego, tocar la pastilla de arriba a la izquierda y elegir el puerto: debe
  decir **"Conectado"** (no "Simulado").
- En `#/dev` → "Prueba del Arduino" se ve cada mensaje que llega. Al pasar la carta V
  debe aparecer `CARTA:V`. Si aparece `DESCONOCIDA:…`, la carta no tiene la letra
  guardada como texto: avisar con qué app se escribieron las cartas.
- Recordar: en el turno del niño **solo cuentan las cartas que se pasan después de
  presionar «Comenzar»**.

**2. Grabar más ejemplos con la cámara, en distintos computadores** (lo que más ayuda)
- Los archivos del iPhone ya están convertidos y en `senas.json` ✅.
- Faltan sobre todo: **PAVO, PATO, VACA, MONO, SAPO, Z, M y N**. 5 o más de cada una.
- Lo que importa no es el fondo (el modelo solo ve puntos de las manos, nariz y hombros)
  sino variar **personas, computadores, luz, distancia y ángulo**, siempre con **la cara
  y los hombros a la vista** (sin cara, el modelo no sabe dónde está la mano).
- Cómo juntar lo de varios computadores: en cada uno, `/grabar.html` → grabar →
  **⬇ Descargar**. En el computador del proyecto: **Cargar…** → *Cancelar* (= agregar).
  Los ejemplos repetidos se saltan solos. Luego **💾 Guardar en el proyecto**.
- Falta la carpeta de la **E** en "Abecedario Faunia" (la necesitará TIGRE).
- El video de la G que sale en "Conocer el animal" (`public/videos/letras/g.mp4`) es
  `G-10`, donde la mano se ve pequeña: se puede cambiar por G-7 o G-8.

**3. Videos de la historia** (en `public/videos/historia/`)

| Pantalla | Archivo | Diálogo |
|---|---|---|
| Bienvenida | `G-002.mp4` | «¡Juguemos!» |
| ¡Empecemos por deletrear! · ¡Sigamos deletreando! | `G-009-deletrear.mp4` | «¡Vamos a empezar!» |
| ¡Rescatemos nuestro primer / siguiente animal! | `G-009.mp4` | «Ya conocen cómo se escribe y se hace en lengua de señas…» |
| ¡Ahora, hagamos la seña! | `G-009-sena.mp4` | «¡Ya conocen cómo se dice…!» |
| ¡Hora de practicar! | `G-009-practicar.mp4` | «¡Somos un equipo! ¡Empecemos!» |
| ¡Vamos a intentarlo! | `G-009-intentarlo.mp4` | «Usa tus cartas físicas…» |
| Panel ¿Está bien? (turnos del adulto) | `esta-bien.mp4` | «El adulto ya terminó. Ahora, ¿cómo le fue?…» |
| Panel ¿Está bien? (turno del niño) | `G-058.mp4` | «¿La palabra que armó el niño corresponde al animal…?» |
| La intérprete hace «Bien» / «Repetir» | `bien.mp4` · `repetir.mp4` | «¡Muy bien!» / «¡Intentémoslo de nuevo! Recuerda el deletreo.» |
| ¡Excelente! (al terminar las cartas) | `G-088.mp4` | «¡Lo lograron!» |
| ¡Consiguieron todos los animales! | `G-238.mp4` | «Avanzar al siguiente nivel.» |
| Anuncio del último reto | `G-206.mp4` | **Vacío a propósito** (el marco de madera queda en blanco) |

Para pato, pavo y gato se usa el mismo video general; si algún día se graba uno propio
basta con copiarlo con el nombre del animal (`G-009-sena-pato.mp4`, `G-009-deletrear-gato.mp4`…).

**4. Otras cosas por decidir o mejorar**
- Videos de las letras para el panel "¿Está bien?" del deletreo
  (`public/videos/letras/v.mp4`, `a.mp4`…): mientras falten se ve la foto de la intérprete.
- Que el modelo ignore la posición de la mano cuando no se ve la cara: medido, las fotos
  HEIC pasarían de 44 a 77 de 95, pero las letras con movimiento con cámara empeoran
  (de 11 a 9 de 16). Decidirlo después de grabar más ejemplos.
- Si al hacer una letra de una mano se ve la otra mano en la cámara, el modelo puede
  no reconocerla. Se puede ajustar para que ignore la mano que sobra (falta decidirlo).
- Selva: no hay videos de la historia propios de la Selva: se usan los de la Granja (ver
  «El juego (Selva)»).
- Pantallas inventadas porque no estaban en Figma (revisar si gustan): "No pudimos leer la
  carta". "Próximamente" y el aviso «¡Sin seña propia!» ya no salen en el recorrido.
- La tarjeta del participante 2 dice "Rol oyente" como en Figma (¿debería decir otra cosa?).

## ⚠️ Para quien siga editando (personas o Claude)

Lo que sigue son **decisiones del equipo** y **arreglos que ya se hicieron**. Antes de
cambiar algo de esta lista, pregúntenle al equipo: casi todo se decidió revisando Figma
y las observaciones de las pruebas, y es fácil deshacerlo sin querer.

### Reglas del proyecto
- **Figma manda**: el prototipo "Screens 2 GRANJA" define el orden de las pantallas, los
  textos y las posiciones. Las medidas van en píxeles de Figma sobre el lienzo de 1920×1080.
- **No tocar sin probar con el equipo**: la lógica del Arduino (cartas NFC, botones físicos,
  luces) y la de la cámara/IA.
- **Practicar** se quitó de la navbar: esa sección no se hizo.
- La **Selva** sigue "Screens 3 SELVA" y las decisiones de abajo («El juego (Selva)»).
- **No subir a git** fotos o documentos con personas (p. ej. el documento de observaciones
  de la granja) ni la carpeta `Abecedario Faunia/`.
- Los commits van **sin** la línea `Co-Authored-By: Claude…` ni el pie "Generated with
  Claude Code": no queremos a Claude como colaborador del proyecto.
- Antes de subir: `npm run tipos` sin errores.

### Flujo (ya arreglado, no cambiar)
- El orden de cada animal es el de Figma (ver «Flujo de cada animal» más abajo). En
  particular: *Somos un equipo* (adulto) → *¡Usa tus pistas!* (botón azul) → *¡Ahora tú
  calificarás!* → deletreo con cámara.
- El **sello** se entrega **después de que el adulto termina la seña** del animal, no al final.
- El progreso es **25 % por animal rescatado** en la Granja.
- **Salir de la partida** (esquina superior derecha) sale en todas las pantallas del nivel,
  menos portada, bienvenida, participantes, elegir mundo y "Próximamente". Vuelve a Elegir
  mundo y el progreso queda guardado.
- Las manos guía y el brillo naranja de sugerencia **solo salen con la vaca y el mono**
  (tutorial: el primer animal de cada mundo, `tutorial: true`).
- En el turno del niño **no se escribe el nombre del animal** (sería darle la respuesta).
- Ya no hay monedas ni tienda.

### Videos de la intérprete
- Se reproducen **una vez** y queda el botón ▶ para repetirlos. En las pantallas de
  encuentro (buscar el animal) esperan **1,5 s** (`RETRASO_VIDEO_ENCUENTRO`). El video de
  *Conocer · Seña* se repite **3 veces** (`REPETICIONES_SENA_CONOCER`).
- Minirreto de unir: los videos suenan uno por uno en ciclo; **un clic reproduce, doble
  clic elige**.
- Panel **¿Está bien?**: mientras se califica suena «El adulto ya terminó…»
  (`esta-bien.mp4`); en el turno del niño, «¿La palabra que armó el niño…?» (`G-058.mp4`).
  Al elegir, la intérprete hace «Bien» o «Repetir». **No usar «¿Qué letra quedó mal?»**:
  pide señalar una letra y el panel no tiene cómo hacerlo. En el turno del niño el panel
  muestra siempre a la intérprete, también durante la pista (la foto de la letra ya sale en
  la casilla). La pregunta **suena cuando toca calificar** (al llegar a «revisa»), no al abrir
  la pantalla; antes queda quieta con el botón ▶ (`useSenalCalificar` en `Adulto.tsx`).
- **Videos que faltan**: se ve la foto de la intérprete de Figma (señora de pelo rizado y
  camiseta negra, `public/assets/ui/interprete-sin-video.jpg`, `FOTO_SIN_VIDEO`). Al pasar el
  mouse dice qué archivo falta.
- El **anuncio del último reto** (`G-206`) va **sin video a propósito**: se ve la foto de la
  intérprete (`vacio` en `Mapa.tsx`).
- El velo oscuro de un video en pausa queda **dentro** de los bordes del video y nunca encima
  de los zorros (`isolation` y `overflow` en `VideoLSC`).
- Pato, pavo y gato usan los videos generales; uno propio se agrega con el nombre del
  animal (`G-009-sena-pato.mp4`…) y el juego lo prefiere solo.
- El modal con la intérprete ya no lleva el iconito de video.

### Pantallas y detalles visuales
- **Álbum**: se abre **encima** de la pantalla actual y al cerrar vuelve al mismo lugar.
  No lleva título. Al cerrar, la página se dobla y el libro se aleja (con «Menos
  animaciones» se cierra de una). `Esc` también lo cierra.
- Los sellos no ganados son siluetas con «?». El ícono del álbum muestra cuántos hay.
- **«Usa una sola mano»** va dentro del recuadro azul de la cámara **antes** de prenderla,
  y **solo en el deletreo** (algunas señas de animales usan las dos manos).
- Antes de «¡Seña registrada!» hay una pausa de 1,5 s con el círculo «Analizando…».
- La onda naranja de los botones ✓ y ↻ del panel ¿Está bien? es **redonda** y **solo sale al
  presionarlos**: el botón «seleccionado» ya no trae las ondas fijas del SVG de Figma.
- **¡Ahora tú calificarás!**: la mano va del botón verde al amarillo (los dos se pueden usar).
- **¡Usa tus pistas!**: la mano aparece, toca dos veces el botón azul y desaparece, en bucle
  (`.mano-aparece` en `animaciones.css`).
- En las pantallas que explican los botones (¡Usa tus pistas! y ¡Ahora tú calificarás!) la
  mano sale con **todos los animales**, no solo en el tutorial.
- **Conocer · Deletreo** (tutorial): la mano y el resplandor recorren todas las letras, una
  tras otra, hasta que toquen alguna.
- **Salir de la partida** lleva el estilo de su mundo (madera / piedra) y va detrás de los
  animales que se asoman en esa esquina (`zIndex: 0` en `MotorJuego`); se probó que se puede
  tocar en todas las pantallas.
- Fondo de la Selva 4 px más grande por lado: con el tamaño exacto se veía una línea blanca a
  la derecha al escalar el lienzo.
- La silueta verde del mapa se voltea en el **botón**, no en la imagen: la animación de
  «latido» pisaba el volteo y el tucán y el puma parecían girar.
- Cartas de la danta: sobre la foto de la intérprete sale «Danta no tiene seña propia en LSC:
  se deletrea».
- Tarjetas de las letras del niño (cartas y tutorial, Granja y Selva): **limpias**, sin el
  rectángulo claro de abajo; la zona de la letra ocupa toda la tarjeta (`ocultarLetra` en
  `CasillaLetra`). En el modal «¡Excelente!» sí se ve la letra escrita abajo.
- **Ajustes**: paneles de madera (Jugadores, Accesibilidad) con avatares, botón rojo relleno
  «Empezar de cero» y confirmación dentro del juego.
- En el turno del adulto, si la IA **no** reconoce la seña, la mano guía (tutorial) señala el
  botón amarillo, igual que señala el verde cuando sí la reconoce.
- **Tutorial del lector**: la mano señala todas las letras (su animación se reinicia en cada una).
- En la tarjeta de la intérprete de las cartas, el animal va al 85 % y 40 px más arriba
  para que no quede tapado.
- En las cartas, cuando el adulto revisa, el cartel («¡Muy bien!…») se corre al espacio libre
  entre los zorros (`centro` en `DialogoAbajo`); los zorros no se mueven.
- **¡Somos un equipo!**: los pies del papá y del niño van en la misma línea (y = 995), debajo
  de las etiquetas con el nombre, para que al papá se le vean las piernas (`dy` en `Equipo.tsx`).
- La **P** usa solo `P.jpg` (`P-2.jpg` sigue en la carpeta, pero no se usa).
- Los zorros de las pantallas con intérprete son la versión pequeña de Figma, para no tapar
  las manos de la intérprete.

### Trampas técnicas (ya nos pasaron)
- `.borde-fuera` (CSS global) **pisa el `position`** del componente: si algo con ese borde
  necesita `position: absolute`, ponerlo en `style`.
- No meter reglas globales de `stroke` para los íconos de `lucide-react`: deforman todos los
  íconos. Los atributos van en el propio `<svg>`/ícono.
- React corre en **StrictMode** (todo se monta dos veces en desarrollo): los inicializadores
  de `useState` deben ser puros y los efectos van en `useEffect`.
- `scripts/plugin-dataset.ts` responde con **HTTP Range**: sin eso Chrome no puede adelantar
  los videos y las plantillas de la IA salen dañadas (todas con el primer cuadro). No quitarlo.
- En Git Bash, las direcciones con `#/…` se dañan: usar `MSYS_NO_PATHCONV=1`.
- Nombres con tildes (`DIÁLOGOS`) pueden venir en otra forma Unicode (NFD) desde el
  iPhone/Mac: buscarlos con `find` o normalizando el texto.
- El progreso se guarda en `localStorage` (`faunia-estado`). Para probar desde cero:
  `#/dev` → "Empezar de cero", o `#/paso/N` para saltar a un paso.

## Páginas

| Dirección | Qué es |
|---|---|
| `#/` | **El juego** (sigue donde iban; el progreso se guarda en el navegador) |
| `#/paso/25` | El juego, saltando directo al paso 25 |
| `#/dev` | Menú de desarrollo: pruebas, "Empezar de cero" y la lista de todos los pasos |
| `#/prueba-arduino` | Conectar el Arduino, ver mensajes en vivo, enviar comandos |
| `#/prueba-mediapipe` | Cámara con los puntos de las manos y reconocimiento en vivo |
| `/grabar.html` | **Grabar las señas modelo** y descargar `senas.json` |
| `#/ajustes` | Ajustes: nombres y accesibilidad |
| `#/componentes` | **Catálogo**: todos los componentes de Figma con sus estados |

## El juego (Granja)

El orden de las pantallas **no está escrito a mano**: `src/juego/flujo.ts` lo arma a partir
de los datos de `src/data/animales.ts` (vaca → pato → minirreto 1 → pavo → gato →
minirreto 2 → fin). Agregar un animal = agregar sus datos y sus archivos.

| Archivo | Qué hace |
|---|---|
| `src/data/animales.ts` | Mundos y animales: palabra, imágenes, video de la seña, sello que entrega, si tiene tutorial o seña propia, letra que falta en el minirreto y sus posiciones en el mapa |
| `src/data/sellos.ts` | Los 10 sellos del álbum y la silueta de cada uno |
| `src/juego/flujo.ts` | Arma la lista de pasos (`G-001`…`G-238` de Figma) |
| `src/juego/estado.ts` | Progreso guardado en `localStorage` (`faunia-estado`): nombres, paso, rescatados, sellos ganados, Selva desbloqueada, ajustes |
| `src/juego/MotorJuego.tsx` | Muestra la pantalla de cada paso (avanzar / retroceder) |
| `src/pantallas/…` | `intro/`, `mapa/`, `historia/`, `conocer/`, `equipo/`, `actividades/` (deletreo, seña, cartas, tutorial), `minirretos/`, `logros/`, `album/`, `ajustes/` |

**Flujo de cada animal** (`flujo.ts`, orden de Figma; los demás animales igual que la vaca, sin tutorial):

1. Buscar el animal en el mapa (el video espera 1,5 s)
2. **Deletreo:** ¡Empecemos por deletrear! (¡Sigamos deletreando! desde el pato) →
   Conocer · Deletreo → ¡Rescatemos…! → ¡Usa tus pistas! → ¡Ahora tú calificarás! →
   Somos un equipo (adulto) → deletreo con cámara → ¡Excelente deletreo! → ¡Lo hicimos excelente!
3. **Seña:** ¡Ahora, hagamos la seña! → Conocer · Seña (el video se repite 3 veces) →
   ¡Hora de practicar! → ¡Usa tus pistas! → ¡Ahora tú calificarás! → Somos un equipo →
   seña con cámara → ¡Seña perfecta! → **Recompensa · Sello** (Guardar)
4. **Niño:** Somos un equipo (niño) → (¡Aprendamos a escribir! + tutorial, solo la vaca) →
   ¡Vamos a intentarlo! → ¡Usa tus pistas! → ¡Ahora tú calificarás! → cartas → ¡Excelente! →
   ¡Lo lograron! → mapa actualizado
5. Minirretos: une cada animal con su seña (los videos suenan uno por uno, en ciclo; un clic
   reproduce, doble clic elige) → ¡Unión perfecta! → completa la palabra → ¡Palabras perfectas!

Al terminar la Granja se desbloquea la Selva (queda guardado).

**Videos de la intérprete**: mientras no existan, cada recuadro dice qué archivo falta.
- Señas: `public/videos/senas/<palabra>.mp4` (vaca, pato, pavo, gato).
- Historia: `public/videos/historia/G-###.mp4` con el número del frame de Figma
  (vaca: `G-009.mp4`; pato: su frame, `G-093.mp4`). Pavo y gato usan las pantallas del
  pato, así que su video lleva el número del pato y el animal: `G-093-pavo.mp4`.
  El botón azul de pista: `G-009-2.mp4` (vaca) y `G-009-2-pato.mp4`…

- Letras (panel "¿Está bien?"): `public/videos/letras/<letra>.mp4` (v.mp4, a.mp4…).

**Home de cada mundo**: su mapa. Elegir un mundo lleva al último mapa de ese mundo al que
habían llegado; los animales ya rescatados se pueden tocar para volver a jugarlos y al
terminar se vuelve a ese mapa.

**IA en el deletreo**: MediaPipe mira la cámara en vivo. Cuando el modelo reconoce la
letra pedida (`CUADROS_SEGUIDOS_LETRA` cuadros seguidos) dice «¡Seña registrada!», la
imagen queda quieta y ~2 s después «¡Muy bien!». Si en `TIEMPO_MAXIMO_LETRA` (5 s) con las
manos a la vista no la reconoce, registra y dice «No reconocimos la seña». La seña
completa (VACA, PATO…) graba 3 s y compara con las plantillas de palabras (los 45
videos de los animales; hay que grabar más en `/grabar.html`).

Las manos guía y el brillo naranja de sugerencia solo salen con la vaca y el mono (tutorial).

**Atajos de desarrollo en las actividades del adulto** (sin cámara): `Enter` = la IA
reconoció la seña, `Shift+Enter` = no la reconoció. En el turno del niño, las teclas
`A`–`Z` simulan las cartas y `1`/`2`/`3` los botones físicos (ver abajo).

## El juego (Selva)

Figma: página **"Screens 3 SELVA"**. Usa las **mismas pantallas** que la Granja (con todos
sus arreglos) y cambia el tema: `flujo.ts` marca a qué mundo pertenece cada paso
(`MUNDO_DE_PASO`), `MotorJuego` lo pasa con `ContextoMundo` (`src/juego/mundo.ts`) y cada
pantalla lo lee con `useMundo()`. `<Pantalla>` pone `data-tema="selva"`: bordes de piedra,
paneles blancos y texto verde oscuro (`estilos/bordes.css`).

Es **un solo recorrido**: … Granja → «¡Consiguieron todos los animales!» → Elegir mundo
(Selva abierta) → Selva → Elegir mundo. Elegir Granja o Selva lleva al home de ese mundo.

**Decisiones del equipo (no cambiar sin preguntar):**
- Orden de Figma: **mono → rana → tucán → minirreto 1 → puma → tigre → danta → minirreto 2**.
- La palabra es **RANA** (como Figma) y usa la seña del **sapo** (`sapo.mp4` y la plantilla
  `SAPO` de la IA: `etiquetaSena`).
- **Tutorial solo con el mono** (¡Aprendamos a escribir!, tutorial del lector y manos guía),
  aunque Figma ponga «¡Aprendamos a escribir!» en todos.
- **Danta** (no tiene seña en LSC): como en Figma, tras el deletreo sale «¡Seña perfecta!»
  (Reclamar) y el sello Héroes de la Selva.
- Minirretos con los animales y el orden de Figma (`MUNDOS.selva.unir` y `completar` en
  `animales.ts`):
  - **une**: mono (arriba), rana (abajo) y tucán (en medio); luego puma y tigre. La danta
    **no entra** (no tiene seña), aunque en Figma aparezca. Con 3 tarjetas, a la derecha el
    video del animal de arriba va en medio y los otros dos cruzados.
  - **completa**: MONO y RANA, luego DANTA y TIGRE.
- **Tutorial de la Selva** (S-056/S-057): la tarjeta del animal con su nombre va a la izquierda
  y el «Lector» a la derecha; las letras grandes van en verde oscuro.
- Sellos (confirmados en las pantallas S-052 de Figma): mono → Rastreadores de huellas,
  rana → Miradas salvajes, tucán → Detectives tropicales, puma → Exploradores curiosos,
  tigre → Buscadores imparables, danta → Héroes de la selva.
- La barra de progreso es por mundo (1/6 por animal en la Selva).

**Detalles técnicos:**
- Palabras de 5 letras (TUCÁN, TIGRE, DANTA): las casillas se achican para caber en el mismo
  espacio (`filaCasillas` en `Comunes.tsx`; en completar, 140 px).
- **TUCÁN** se escribe con tilde, pero las cartas del lector, las fotos del abecedario y la
  seña grabada («TUCAN») no la tienen: se compara con `quitarTilde` (`animales.ts`).
- Mapa de la Selva (`Mapa.tsx`, `DecoradoSelva`): cueva, rocas, letreros de piedra y el orden
  de capas de Figma (las rocas grises tapan parte del tigre y la danta). El tucán y el puma
  están volteados (`espejo`, `siluetaEspejo`).
- Los zorros de cada pantalla son los de Figma, en sus cajas: búsqueda de cada animal (los del
  puma, tigre y danta van girados: `giro`), deletreo y seña (`Adulto.tsx`), cartas y tutorial
  (`Nino.tsx`), instrucciones, minirretos (`MINI_SELVA` en `Minirretos.tsx`), anuncios del
  reto, mapa tras cada minirreto (tras el 1 celebran, tras el 2 chocan la mano) y celebraciones.
- Zorros de la Selva:
  - cuerpo entero en `public/assets/decor/selva/` (`SELVA` en `decor.ts`), en **WebP sin
    pérdida** (pesan 40 % menos y cada píxel es idéntico al PNG); los demás PNG de la Selva se
    recomprimieron sin pérdida;
  - los que se salen por abajo (grupos de vectores) con `ZorroSelva` (`Vectores.tsx`);
  - las poses del componente «Zorro» como `selva/…` en `Personajes.tsx`.
- Videos: el mono usa los de la vaca (`G-007-mono.mp4` si existe, si no `G-007.mp4`); los
  demás, los del pato, como pavo y gato (`G-091-rana.mp4` → `G-091.mp4`).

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
| `base/` | `Icono`, `Escalar`, `BordeTrazo`, `VideoLSC` (si el video no existe, la foto de la intérprete) |
| `botones/` | `BotonAccion`, `Boton`, `BotonValidacion`, `BotonCircular`, `Candado`, `BotonReproducir` |
| `paneles/` | `EtiquetaInstruccion`, `EncabezadoPanel`, `LetreroTitulo`, `Dialogo`, `BurbujaDialogo`, `PanelCompleto`, `ModalBilingue`, `PestanaPanel`, `EtiquetaGif`, `VideoInterpreteGrande`, `GifCalificar` |
| `juego/` | `CasillaLetra`, `CasillaPalabra`, `InsigniaEstado`, `EtiquetaTurno`, `IndicadorJugador`, `BarraProgreso`, `InsigniaTocar`, `EtiquetaAnimal`, `TarjetaAnimal`, `TarjetaLetraSena`, `TarjetaSena`, `TarjetaVideoSena`, `IlustracionLector`, `ManoGuia`, `LineaUnion`, `ResaltadoTarjeta` |
| `camara/` | `MarcoCaptura`, `EstadoGrabacion`, `CamaraJugador`, `VideoInterpreteLSC` |
| `recompensas/` | `Sello`, `IconoAlbum`, `SelloVolador`, `Destellos`, `Confeti`, `RayosDeLuz` |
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

## Arduino (`faunia_lector_cartas.ino`)

Arduino Uno + lector RC522 + 3 botones + motor de vibración + tira WS2812B.
La **página decide** (si la letra está bien, si la seña se reconoció); el Arduino
solo avisa y obedece. Nada usa `delay()`: no se pierden botones ni comandos.

| Pin | Qué |
|---|---|
| 2 / 3 / 4 | botón amarillo (Repetir) / verde (Correcto) / azul (Pista) |
| 6 | tira LED (Din) · 8 motor (IN) · 9–13 lector RC522 |

| Arduino → página | Cuándo |
|---|---|
| `LISTO` | al encender |
| `CARTA:A` | leyó el **texto NDEF** de la carta (NTAG21x o MIFARE Classic con NDEF) |
| `DESCONOCIDA:<uid>` / `ERROR:LECTURA` | la carta no tiene texto / falló la lectura (naranja + vibración) |
| `BOTON:REPETIR` · `BOTON:CORRECTO` · `BOTON:PISTA` | botón presionado (enciende su color; Repetir también vibra) |
| `PONG` | respuesta al `PING` |

| Página → Arduino | Efecto |
|---|---|
| `BIEN` | verde (carta correcta, seña reconocida o aprobada) |
| `MAL` | **naranja** 2 s + vibración (carta incorrecta, seña mal hecha o no reconocida) |
| `REPETIR` | nada: el amarillo y su vibración salen solo con el botón físico |
| `PISTA` | azul |
| `ERROR` | naranja + vibración |
| `APAGAR` | apaga |
| `PING` | la página lo manda cada 2 s; **sin PING durante 5 s el Arduino apaga la tira** |

- Los botones verde y amarillo solo **califican**: la página los usa únicamente
  cuando hay algo que calificar (y el botón de la pantalla hace la onda naranja).
- Una carta que no se pudo leer no cuenta como error: la pantalla pide pasarla otra vez.
- **Celular o tablet Android** (Arduino con cable o adaptador tipo C): ahí Chrome no muestra el
  Arduino en el selector de Web Serial (sale vacío), así que la página se conecta por **WebUSB**
  (`src/hardware/puertoUsb.ts`). Sirve para el Arduino Uno original (chip ATmega16U2, CDC) y
  para los clones con chip CH340; la página detecta cuál es. **Sin probar todavía con una placa
  real.** Necesita que la página esté en `https` (o `localhost`), y la tira LED puede necesitar
  un cargador aparte porque el teléfono da poca corriente. En **iPhone/iPad no se puede**.
- En el computador no cambia nada: sigue con Web Serial.
- La copia del sketch anterior quedó en `respaldos/faunia_lector_cartas.original.ino`.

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
Si `senas.json` cambió desde la última vez (otro computador, otra persona…), al abrir
se usa `senas.json` y las grabaciones de cámara del navegador que no estén ahí se
ofrecen para **Recuperarlas** o **Descartarlas** (no se mezclan solas).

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
- `DISTANCIA_CERO_LETRA` (letras quietas, 0.9) / `DISTANCIA_CERO_LETRA_MOVIMIENTO`
  (G, J, Ñ, S, X, Z, 1.5) / `DISTANCIA_CERO_PALABRA` (animales, 2.3): la distancia a la que
  el parecido llega a 0 %. Si señas bien hechas salen con % bajo, **súbelos**; si señas
  distintas salen con % alto, **bájalos**. Los dos últimos se calibraron el 1 de diciembre
  (antes eran 1.1 y casi nada pasaba el 60 %).

`senas.json` guarda los puntos **sin normalizar**, así que si cambia la forma de comparar
no hay que volver a grabar.

### Dataset «Abecedario Faunia» (fotos y videos)

La carpeta `Abecedario Faunia/` (no se sube a git) trae fotos de las letras quietas,
videos de las letras con movimiento (**G, J, Ñ, S, X, Z**) y videos de los animales
(`GRANJA/`, `SELVA/` y `DIÁLOGOS 1/… PROFE`).

1. `npm run dataset` prepara todo en `Abecedario Faunia/.procesado/` y avisa qué quedó pendiente.
2. En `/grabar.html` → **📦 Procesar Abecedario Faunia** y luego **💾 Guardar en el proyecto**.
   - Las letras quietas **suman** las fotos nuevas a las que ya había.
   - Las grabaciones de cámara de G, J, Ñ, S, X y Z **se conservan** (con solo los
     videos del iPhone, esas letras hechas frente a la cámara no se reconocían).
   - Volver a procesar no duplica nada.

Las fotos **HEIC** y los videos **.MOV (HEVC)** del iPhone se convierten solos con
`npm run dataset` (usa `heic-decode` y `ffmpeg-static`, que se instalan con `npm install`).
Si en otro computador avisa que falta ffmpeg: `node node_modules/ffmpeg-static/install.js`.

Las letras con movimiento se graban ~2,5 s en el juego y se comparan por secuencia (DTW),
contra las otras letras con movimiento y contra las quietas (así la Ñ no pasa por N).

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
versiones web: `npm run letras`. La foto `P-1.jpg` se guarda como `P-2.jpg`, pero el juego
usa solo `P.jpg`.
