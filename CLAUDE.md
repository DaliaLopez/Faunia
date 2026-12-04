# FAUNIA · indicaciones para Claude

Juego educativo en Lengua de Señas Colombiana (Vite + React + TypeScript). El equipo
escribe y comenta el código en **español**: responde y comenta en español.

**Antes de cambiar cualquier cosa, lee [`docs/notas-del-equipo.md`](docs/notas-del-equipo.md)**,
sobre todo la sección «⚠️ Decisiones del equipo y arreglos». Ahí están las decisiones del
equipo, los arreglos que ya se hicieron y las trampas técnicas. No deshagas nada de esa lista
sin preguntar. El `README.md` es la presentación **pública** del proyecto: escríbelo para
visitantes, sin notas internas. Tiene versión en inglés (`README.en.md`): si cambias uno,
cambia también el otro.

Lo más importante:
- Figma manda ("Screens 2 GRANJA" y "Screens 3 SELVA"): orden de pantallas, textos y
  posiciones en píxeles de Figma sobre el lienzo de 1920×1080.
- La Selva usa las mismas pantallas que la Granja con su tema (`useMundo()`); sus decisiones
  están en la sección «El juego (Selva)» de `docs/notas-del-equipo.md`.
- No toques la lógica del Arduino (cartas NFC, botones físicos, luces) ni la de la cámara/IA
  sin que el equipo lo pida.
- No subas a git fotos o documentos con personas ni la carpeta `Abecedario Faunia/`.
- Commits **sin** `Co-Authored-By: Claude…` y PRs **sin** el pie "Generated with Claude Code".
- Haz commit o push solo cuando te lo pidan. Antes, `npm run tipos` sin errores.
