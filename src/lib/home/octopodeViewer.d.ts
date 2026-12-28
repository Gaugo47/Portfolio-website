/** État de la caméra et du robot, piloté par le défilement de la page. */
export type OctopodeState = {
  /** 0 : cadrage de la photo ; 1 : vue libre autour du robot */
  e: number;
  /** Échelle et position de la photo à l’écran, pour superposer le modèle */
  s: number;
  tx: number;
  ty: number;
  /** 0 : coque en place ; 1 : coque levée */
  lift: number;
  move: boolean;
  cx: number;
  cy: number;
  on?: boolean;
};
export function create(
  box: HTMLElement,
  bin: ArrayBuffer,
  signal: AbortSignal,
): { st: OctopodeState; run(on: boolean): void; chain(on: boolean): void };
