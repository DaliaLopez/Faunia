import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { guardarSenas } from './scripts/plugin-guardar-senas';
import { servirDataset } from './scripts/plugin-dataset';

// Configuración de Vite.
// El juego debe abrirse en http://localhost (no en una IP de la red),
// porque Chrome solo permite la cámara y Web Serial en "localhost" o https.
export default defineConfig({
  plugins: [
    react(),
    guardarSenas(), // botón «Guardar en el proyecto» de grabar.html (solo con npm run dev)
    servirDataset(), // carpeta «Abecedario Faunia» procesada, para grabar.html (solo con npm run dev)
  ],
  server: {
    port: 5173,
    open: true,
    watch: {
      // Que guardar las señas no recargue la página (se apagaría la cámara).
      ignored: ['**/public/senas.json', '**/respaldos/**', '**/Abecedario Faunia/**'],
    },
  },
  build: {
    // Dos páginas: el juego (index.html) y la herramienta para grabar señas (grabar.html).
    rolldownOptions: {
      input: {
        juego: resolve(import.meta.dirname, 'index.html'),
        grabar: resolve(import.meta.dirname, 'grabar.html'),
      },
    },
  },
});
