// Lo que recibe cada pantalla del juego.
export interface PropsPantalla {
  /** Ir a la siguiente pantalla del flujo */
  avanzar: () => void;
  /** Volver a la pantalla anterior */
  retroceder: () => void;
}
