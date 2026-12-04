<div align="center">

<img src="public/assets/intro/logo-faunia.svg" alt="FAUNIA" width="320" />

**Español** · [English](README.en.md)

### Un juego para aprender juntos **Lengua de Señas Colombiana** y **español escrito**

Un niño sordo y su acompañante oyente rescatan animales en equipo: uno hace las señas
frente a la cámara y el otro arma las palabras con cartas de verdad.

### [▶ Jugar ahora](https://faunia-rouge.vercel.app/)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-en%20el%20navegador-0097A7)
![Arduino](https://img.shields.io/badge/Arduino-NFC%20%2B%20botones%20%2B%20luces-00979D?logo=arduino&logoColor=white)

<img src="docs/capturas/mapa-granja.jpg" alt="El mapa de la Granja con los animales escondidos" width="820" />

</div>

---

## ✨ ¿Qué es FAUNIA?

En muchas familias, el niño sordo está aprendiendo **Lengua de Señas Colombiana (LSC)** y a
leer, mientras que su papá, mamá o acompañante **oyente no sabe LSC**. FAUNIA los pone a
jugar **en el mismo equipo**, así cada uno aprende lo que el otro ya sabe:

- 🧑 **El acompañante** aprende a **deletrear y hacer la seña** de cada animal en LSC, frente
  a la cámara. Una inteligencia artificial que corre en el navegador revisa la seña.
- 🧒 **El niño** aprende a **escribir el nombre** del animal en español, pasando **cartas
  físicas de letras** por un lector NFC.
- 🤝 Cada uno **califica al otro** con botones físicos de colores: ✅ bien o 🔁 repetir.

Todo con muy poco texto: una **intérprete de LSC** en video explica cada paso, y hay
animaciones y manos guía que muestran qué hacer.

## 🦊 Cómo se juega

Dos zorros exploradores acompañan a los jugadores: el **adulto** siempre a la izquierda y el
**niño** a la derecha. El que tiene el turno brilla.

1. **Buscan el animal** escondido en el mapa (su silueta brilla en verde).
2. **Turno del acompañante:** conoce cómo se deletrea la palabra en LSC (una foto por letra),
   la deletrea frente a la cámara y luego hace la seña completa. El niño lo califica.
3. **Sello:** cuando lo logran, ganan un sello para su **álbum**.
4. **Turno del niño:** arma la palabra pasando las cartas por el lector. El acompañante lo
   califica. Si se atascan, el botón azul da una **pista**.
5. **¡Lo lograron!** El animal vuelve al mapa.
6. Cada pocos animales hay un **minirreto** en equipo: **unir** cada animal con su seña y
   **completar** la palabra con la letra que falta.

## 🌍 Mundos

| Mundo | Animales | Estado |
|---|---|---|
| 🌾 **Granja** | vaca · pato · pavo · gato | ✅ Completo |
| 🌴 **Selva** | mono · rana · tucán · puma · tigre · danta | ✅ Completo |
| ❄️ **Polar** · 🍂 **Bosque** | — | 🔒 Próximamente |

Al terminar la Granja se desbloquea la Selva. La **danta** no tiene una seña propia en LSC, así
que con ella solo se deletrea.

## 📸 Capturas

<table>
  <tr>
    <td><img src="docs/capturas/mundos.jpg" alt="Elegir mundo" /></td>
    <td><img src="docs/capturas/equipo.jpg" alt="¡Somos un equipo!" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Elegir mundo</sub></td>
    <td align="center"><sub>¡Somos un equipo! (a quién le toca)</sub></td>
  </tr>
  <tr>
    <td><img src="docs/capturas/mapa-selva.jpg" alt="El mapa de la Selva" /></td>
    <td><img src="docs/capturas/lo-lograron.jpg" alt="¡Lo lograron!" /></td>
  </tr>
  <tr>
    <td align="center"><sub>El mapa de la Selva</sub></td>
    <td align="center"><sub>¡Lo lograron! (el mono vuelve a casa)</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/capturas/minirreto-selva.jpg" alt="Minirreto: completa la palabra" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Minirreto: completa la palabra con la carta que falta</sub></td>
  </tr>
</table>

## 🧩 Lo que tiene por dentro

- **Reconocimiento de señas sin internet.** Con [MediaPipe](https://ai.google.dev/edge/mediapipe)
  el navegador ve los puntos de las manos, la nariz y los hombros. Luego compara esos puntos
  con señas modelo grabadas por el equipo. No se envía ninguna imagen a ningún servidor.
- **Cartas físicas con NFC.** Cada carta lleva su letra grabada como texto. Un Arduino la lee y
  se la pasa a la página.
- **Botones, luces y vibración.** Verde ✅, amarillo 🔁 y azul 💡 (pista). Una tira LED y un
  motor de vibración avisan si algo salió bien o hay que repetir.
- **Hecho a partir del diseño en Figma**, píxel a píxel, sobre un lienzo de 1920×1080 que se
  adapta a cualquier pantalla.
- **Accesibilidad:** modo de alto contraste y modo con menos animaciones.
- **El progreso se guarda** en el navegador (animales rescatados, sellos y nombres).
- **Sin backend:** todo corre en el navegador.

## 🛠️ Tecnologías

| | |
|---|---|
| Interfaz | React 19 · TypeScript · Vite · CSS (sin frameworks) |
| Inteligencia artificial | MediaPipe Tasks Vision (manos y pose), comparación propia con DTW |
| Hardware | Arduino Uno · lector RC522 · cartas NTAG21x · botones arcade · tira WS2812B · motor de vibración |
| Conexión con el Arduino | Web Serial (computador) · WebUSB (Android) |
| Diseño | Figma |

## 🚀 Probarlo

La forma más fácil: abre **[faunia-rouge.vercel.app](https://faunia-rouge.vercel.app/)** en **Google Chrome** o
**Microsoft Edge** (en computador o en un celular o tablet Android).

Para correrlo en tu computador necesitas [Node.js](https://nodejs.org):

```bash
npm install     # solo la primera vez
npm run dev     # abre http://localhost:5173
```

> La cámara y la conexión con el Arduino solo funcionan en `localhost` o en una dirección `https`.

**¿No tienes el Arduino?** Puedes jugar igual con el teclado:

| Tecla | Hace de… |
|---|---|
| `A` – `Z`, `Ñ` | pasar la carta de esa letra |
| `1` · `2` · `3` | botón verde · amarillo · azul |
| `Enter` / `Shift + Enter` | (turno del adulto, sin cámara) la IA reconoció / no reconoció la seña |

**Páginas útiles:**

| Dirección | Qué hay |
|---|---|
| `#/` | El juego |
| `#/ajustes` | Nombres de los jugadores y accesibilidad |
| `#/dev` | Menú de pruebas y lista de todas las pantallas |
| `#/prueba-arduino` | Conectar el Arduino y ver sus mensajes en vivo |
| `#/prueba-mediapipe` | La cámara con los puntos de las manos |
| `/grabar.html` | Grabar nuevas señas modelo para la IA |

## 🔌 El Arduino

El código está en [`faunia_lector_cartas.ino`](faunia_lector_cartas.ino). Se sube desde el
Arduino IDE y necesita dos librerías: **MFRC522** y **Adafruit NeoPixel**.

La **página decide** (si la letra está bien o si la seña se reconoció); el Arduino solo avisa
lo que pasa y obedece.

| Pieza | Conexión |
|---|---|
| Lector RC522 | SDA 10 · SCK 13 · MOSI 11 · MISO 12 · RST 9 · **3.3 V** |
| Botón amarillo · verde · azul | pines 2 · 3 · 4 (el otro cable a tierra) |
| Tira LED WS2812B | pin 6 |
| Motor de vibración | pin 8 |

| La luz… | significa |
|---|---|
| 🟢 verde | ¡bien hecho! |
| 🟠 naranja (y vibra) | no se reconoció la seña o la carta |
| 🟡 amarilla (y vibra) | presionaron «repetir» |
| 🔵 azul | pidieron una pista |

En el computador se conecta con **Web Serial**. En celulares y tablets **Android** se conecta
con **WebUSB**, usando un adaptador tipo C. En iPhone y iPad no se puede, porque sus
navegadores no lo permiten.

## 🧠 Cómo reconoce las señas

1. MediaPipe encuentra en cada cuadro de la cámara los puntos de la mano, la nariz y los hombros.
2. Esos puntos se vuelven medidas que no dependen de la persona: la forma de la mano respecto
   a la muñeca y la posición de la mano respecto a la cara.
3. Las **letras quietas** se comparan en vivo con las fotos del abecedario. Las **letras con
   movimiento** (G, J, Ñ, S, X, Z) y las **señas de los animales** se graban unos segundos y
   se comparan como secuencias (DTW).
4. La seña cuenta como reconocida si se parece lo suficiente a la que se pidió y a ninguna otra
   más. También se compara en espejo, para las personas zurdas.

Con [`/grabar.html`](grabar.html) el equipo graba más ejemplos para que el juego reconozca
mejor a personas distintas.

## 📁 Estructura

```
faunia_lector_cartas.ino  código del Arduino
grabar.html               herramienta para grabar señas modelo
public/                   imágenes, videos de la intérprete, MediaPipe y señas modelo (senas.json)
src/
  data/                   los mundos, los animales y los sellos
  juego/                  el orden de las pantallas, el progreso guardado y el motor del juego
  pantallas/              cada pantalla del juego
  componentes/            piezas reutilizables (botones, paneles, zorros, cámara…)
  ia/                     reconocimiento de señas
  hardware/               conexión con el Arduino
docs/                     capturas y notas internas del equipo
```

## 🗺️ Próximos pasos

- Probar más a fondo con el Arduino y las cartas reales, también en tablets Android.
- Grabar más ejemplos de señas con personas y cámaras distintas, para que la IA se equivoque menos.
- Grabar los videos de la intérprete que todavía faltan, sobre todo los de la Selva.
- Nuevos mundos: Polar y Bosque.

## 💛 Créditos

FAUNIA es un proyecto académico realizado por estudiantes de la **Universidad Icesi** para las
materias **Investigación en Diseño** e **Interacción Hombre-Computador (HCI)**.

**Equipo FAUNIA**

- María José Castro Herrera
- María Alejandra Emperador Gutiérrez
- Ashley Valentina Barreiro Díaz
- Dalia López Córdoba

**Profesor:** Leandro Flórez Aristizábal

**Lengua de Señas Colombiana**

- **Karen Flórez**, intérprete de LSC: videos de las señas y de las instrucciones (los de fondo azul).
- **Mónica Carmona**: fotos del alfabeto manual (las de fondo verde).

**Herramientas:** reconocimiento de manos y pose con [MediaPipe](https://ai.google.dev/edge/mediapipe),
de Google. Pantallas e ilustraciones diseñadas por el equipo en Figma.

Para el equipo: las decisiones de diseño, los detalles técnicos y lo que falta están en
[`docs/notas-del-equipo.md`](docs/notas-del-equipo.md).
