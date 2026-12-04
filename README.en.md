<div align="center">

<img src="public/assets/intro/logo-faunia.svg" alt="FAUNIA" width="320" />

[Español](README.md) · **English**

### A game for learning **Colombian Sign Language** and **written Spanish** together

A deaf child and their hearing companion rescue animals as a team: one signs in front of the
camera, the other spells the words with real cards.

### [▶ Play now](https://faunia-rouge.vercel.app/)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-in%20the%20browser-0097A7)
![Arduino](https://img.shields.io/badge/Arduino-NFC%20%2B%20buttons%20%2B%20lights-00979D?logo=arduino&logoColor=white)

<img src="docs/capturas/mapa-granja.jpg" alt="The Farm map with the hidden animals" width="820" />

</div>

---

## ✨ What is FAUNIA?

In many families, a deaf child is learning **Colombian Sign Language (LSC)** and learning to
read, while their hearing parent or companion **doesn't know LSC**. FAUNIA puts them **on the
same team**, so each one learns what the other already knows:

- 🧑 **The companion** learns to **fingerspell and sign** each animal in LSC, in front of the
  camera. An artificial intelligence running in the browser checks the sign.
- 🧒 **The child** learns to **write the animal's name** in Spanish by tapping **physical letter
  cards** on an NFC reader.
- 🤝 Each one **grades the other** with colored physical buttons: ✅ correct or 🔁 try again.

There is very little text: an **LSC interpreter** explains every step on video, and animations
and guiding hands show what to do. The game itself is in Spanish.

## 🦊 How to play

Two explorer foxes play along: the **adult** is always on the left and the **child** on the
right. Whoever's turn it is glows.

1. **Find the animal** hidden on the map (its silhouette glows green).
2. **Companion's turn:** learn how the word is fingerspelled in LSC (one photo per letter),
   fingerspell it in front of the camera, and then make the full sign. The child grades it.
3. **Stamp:** when they get it right, they earn a stamp for their **album**.
4. **Child's turn:** spell the word by tapping the cards on the reader. The companion grades
   it. If they get stuck, the blue button gives a **hint**.
5. **You did it!** The animal goes back to the map.
6. Every few animals there is a team **mini-challenge**: **match** each animal with its sign
   and **complete** the word with the missing letter.

## 🌍 Worlds

| World | Animals | Status |
|---|---|---|
| 🌾 **Farm** | cow · duck · turkey · cat | ✅ Done |
| 🌴 **Jungle** | monkey · frog · toucan · puma · tiger · tapir | ✅ Done |
| ❄️ **Polar** · 🍂 **Forest** | — | 🔒 Coming soon |

Finishing the Farm unlocks the Jungle. The **tapir** (*danta*) has no sign of its own in LSC,
so it is only fingerspelled.

## 📸 Screenshots

<table>
  <tr>
    <td><img src="docs/capturas/mundos.jpg" alt="Choose a world" /></td>
    <td><img src="docs/capturas/equipo.jpg" alt="We are a team!" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Choose a world</sub></td>
    <td align="center"><sub>We are a team! (whose turn it is)</sub></td>
  </tr>
  <tr>
    <td><img src="docs/capturas/mapa-selva.jpg" alt="The Jungle map" /></td>
    <td><img src="docs/capturas/lo-lograron.jpg" alt="You did it!" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The Jungle map</sub></td>
    <td align="center"><sub>You did it! (the monkey comes home)</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/capturas/minirreto-selva.jpg" alt="Mini-challenge: complete the word" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Mini-challenge: complete the word with the missing card</sub></td>
  </tr>
</table>

## 🧩 Under the hood

- **Offline sign recognition.** With [MediaPipe](https://ai.google.dev/edge/mediapipe), the
  browser tracks points on the hands, nose and shoulders. It then compares them with model
  signs recorded by the team. No image is ever sent to a server.
- **Physical NFC cards.** Each card stores its letter as text. An Arduino reads it and passes
  it to the web page.
- **Buttons, lights and vibration.** Green ✅, yellow 🔁 and blue 💡 (hint). An LED strip and a
  vibration motor signal when something went right or needs another try.
- **Built from the Figma design**, pixel by pixel, on a 1920×1080 canvas that scales to any
  screen.
- **Accessibility:** high-contrast mode and reduced-motion mode.
- **Progress is saved** in the browser (rescued animals, stamps and names).
- **No backend:** everything runs in the browser.

## 🛠️ Tech stack

| | |
|---|---|
| Interface | React 19 · TypeScript · Vite · CSS (no frameworks) |
| Artificial intelligence | MediaPipe Tasks Vision (hands and pose), custom matching with DTW |
| Hardware | Arduino Uno · RC522 reader · NTAG21x cards · arcade buttons · WS2812B strip · vibration motor |
| Arduino connection | Web Serial (computer) · WebUSB (Android) |
| Design | Figma |

## 🚀 Try it

The easiest way: open **[faunia-rouge.vercel.app](https://faunia-rouge.vercel.app/)** in **Google Chrome** or
**Microsoft Edge** (on a computer, or on an Android phone or tablet).

To run it on your own computer you need [Node.js](https://nodejs.org):

```bash
npm install     # first time only
npm run dev     # opens http://localhost:5173
```

> The camera and the Arduino connection only work on `localhost` or over `https`.

**No Arduino?** You can still play with the keyboard:

| Key | Acts as… |
|---|---|
| `A` – `Z`, `Ñ` | tapping that letter's card |
| `1` · `2` · `3` | green · yellow · blue button |
| `Enter` / `Shift + Enter` | (companion's turn, no camera) the AI recognized / didn't recognize the sign |

**Useful pages:**

| Address | What's there |
|---|---|
| `#/` | The game |
| `#/ajustes` | Player names and accessibility settings |
| `#/dev` | Test menu and a list of every screen |
| `#/prueba-arduino` | Connect the Arduino and see its messages live |
| `#/prueba-mediapipe` | The camera with the hand points |
| `/grabar.html` | Record new model signs for the AI |

## 🔌 The Arduino

The code is in [`faunia_lector_cartas.ino`](faunia_lector_cartas.ino). Upload it from the
Arduino IDE; it needs two libraries: **MFRC522** and **Adafruit NeoPixel**.

The **web page decides** (whether the letter is right or the sign was recognized); the Arduino
only reports what happens and follows orders.

| Part | Wiring |
|---|---|
| RC522 reader | SDA 10 · SCK 13 · MOSI 11 · MISO 12 · RST 9 · **3.3 V** |
| Yellow · green · blue button | pins 2 · 3 · 4 (other wire to ground) |
| WS2812B LED strip | pin 6 |
| Vibration motor | pin 8 |

| The light… | means |
|---|---|
| 🟢 green | well done! |
| 🟠 orange (and it vibrates) | the sign or the card wasn't recognized |
| 🟡 yellow (and it vibrates) | someone pressed "try again" |
| 🔵 blue | someone asked for a hint |

On a computer it connects through **Web Serial**. On **Android** phones and tablets it connects
through **WebUSB**, using a USB-C adapter. It can't be used on iPhone or iPad, because their
browsers don't allow it.

## 🧠 How it recognizes signs

1. In every camera frame, MediaPipe finds the points of the hand, nose and shoulders.
2. Those points become measurements that don't depend on the person: the hand's shape
   relative to the wrist, and the hand's position relative to the face.
3. **Static letters** are compared live with the alphabet photos. **Letters with movement**
   (G, J, Ñ, S, X, Z) and **animal signs** are recorded for a few seconds and compared as
   sequences (DTW).
4. A sign counts as recognized if it's close enough to the requested one and not closer to any
   other. It's also compared mirrored, for left-handed people.

With [`/grabar.html`](grabar.html) the team records more examples so the game recognizes
different people better.

## 📁 Project structure

```
faunia_lector_cartas.ino  Arduino code
grabar.html               tool for recording model signs
public/                   images, interpreter videos, MediaPipe and model signs (senas.json)
src/
  data/                   worlds, animals and stamps
  juego/                  screen order, saved progress and the game engine
  pantallas/              every game screen
  componentes/            reusable pieces (buttons, panels, foxes, camera…)
  ia/                     sign recognition
  hardware/               Arduino connection
docs/                     screenshots and internal team notes
```

The code and its comments are written in Spanish.

## 🗺️ Next steps

- More testing with the real Arduino and cards, including on Android tablets.
- Record more sign examples with different people and cameras, so the AI makes fewer mistakes.
- Record the interpreter videos that are still missing, especially for the Jungle.
- New worlds: Polar and Forest.

## 💛 Credits

FAUNIA is an academic project made by students at **Universidad Icesi** (Colombia) for the
courses **Design Research** (*Investigación en Diseño*) and **Human-Computer Interaction (HCI)**.

**The FAUNIA team**

- María José Castro Herrera
- María Alejandra Emperador Gutiérrez
- Ashley Valentina Barreiro Díaz
- Dalia López Córdoba

**Professor:** Leandro Flórez Aristizábal

**Colombian Sign Language**

- **Karen Flórez**, LSC interpreter: the sign and instruction videos (the ones with a blue background).
- **Mónica Carmona**: the manual alphabet photos (the ones with a green background).

**Tools:** hand and pose tracking with [MediaPipe](https://ai.google.dev/edge/mediapipe), by
Google. Screens and illustrations designed by the team in Figma.

For the team: design decisions, technical details and pending work are in
[`docs/notas-del-equipo.md`](docs/notas-del-equipo.md) (in Spanish).
