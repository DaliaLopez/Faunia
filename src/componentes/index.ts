// ─────────────────────────────────────────────────────────────
// index.ts — Todos los componentes del juego en un solo lugar:
//   import { BotonAccion, BarraProgreso, Zorro } from '../componentes';
// ─────────────────────────────────────────────────────────────
export { default as Icono } from './base/Icono';
export type { NombreIcono } from './base/Icono';
export { default as Escalar } from './base/Escalar';
export { default as BordeTrazo } from './base/BordeTrazo';
export { default as VideoLSC, AZUL_VIDEO_LSC, FOTO_SIN_VIDEO, type FuenteVideo } from './base/VideoLSC';
export * from './botones/Botones';
export * from './paneles/Paneles';
export * from './juego/Juego';
export * from './camara/Camara';
export * from './recompensas/Recompensas';
export * from './personajes/Personajes';
