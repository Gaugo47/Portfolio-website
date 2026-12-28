import type { Interface } from "./interface";

type Step = { press: string } | { drag: string; to: number } | { wait: number } | { leave: true };

/** Ce que fait le personnage quand personne ne touche à l’interface. */
const steps: Step[] = [
  { wait: 1.2 },
  { press: "positionnement" },
  { wait: 0.7 },
  { drag: "rail", to: 172 },
  { wait: 3.6 },
  { drag: "rail", to: 40 },
  { wait: 4.4 },
  { drag: "rail", to: 100 },
  { wait: 2.6 },
  { press: "retour" },
  { wait: 0.8 },
  { leave: true },
  { wait: 0.8 },
  { press: "tutoriels" },
  { wait: 0.8 },
  { press: "cours-0" },
  { wait: 4 },
  { press: "retour" },
  { wait: 0.6 },
  { press: "questions" },
  { wait: 0.6 },
  { press: "parler" },
  { wait: 9 },
  { press: "retour" },
  { wait: 0.6 },
  { press: "patron" },
  { wait: 4 },
  { press: "retour" },
];
const IDLE = 7;

/** La main : elle suit l’histoire, ou le visiteur dès qu’il pointe l’image. */
export function createHand(ui: Interface, still: boolean, leave: () => void) {
  const want = { x: ui.cursor.x, y: ui.cursor.y, down: false };
  let index = 0;
  let clock = 0;
  let held = 0;
  let idle = IDLE;
  let taken = false;
  let from = { ...ui.cursor };
  let phase = 0;

  const next = () => {
    index = (index + 1) % steps.length;
    clock = 0;
    phase = 0;
    from = { ...ui.cursor };
  };
  const glide = (to: { x: number; y: number }, speed: number) => {
    const time = Math.max(Math.hypot(to.x - from.x, to.y - from.y) / speed, 0.35);
    const k = Math.min(clock / time, 1);
    const ease = k * k * (3 - 2 * k);
    // Un geste humain décrit un léger arc
    ui.move(from.x + (to.x - from.x) * ease, from.y + (to.y - from.y) * ease - (ui.pressing() ? 0 : Math.sin(Math.PI * ease) * 26));
    return k === 1;
  };
  const begin = () => {
    phase++;
    clock = 0;
    from = { ...ui.cursor };
  };

  const play = (delta: number) => {
    const step = steps[index];
    clock += delta;
    if ("wait" in step) {
      if (clock > step.wait) next();
      return;
    }
    if ("leave" in step) {
      next();
      return leave();
    }
    const spot = ui.find("press" in step ? step.press : step.drag);
    if (!spot) return next();
    if (phase === 0 && glide(spot, 620)) begin();
    else if (phase === 1 && clock > 0.18) {
      ui.press();
      begin();
    } else if (phase === 2) {
      const done = "press" in step ? clock > 0.22 : glide(ui.find(step.drag, step.to)!, 190);
      if (done) begin();
    } else if (phase === 3 && clock > 0.15) {
      ui.release();
      next();
    }
  };

  const follow = (delta: number) => {
    const k = 1 - Math.exp(-delta * 14);
    ui.move(ui.cursor.x + (want.x - ui.cursor.x) * k, ui.cursor.y + (want.y - ui.cursor.y) * k);
    const near = Math.hypot(want.x - ui.cursor.x, want.y - ui.cursor.y) < 9;
    held += delta;
    if (want.down && !ui.pressing() && near && held > 0) {
      ui.press();
      held = 0;
      // Rien sous la main : l’appui est terminé
      if (!ui.pressing()) want.down = false;
    }
    if (!want.down && ui.pressing() && held > 0.12 && near) ui.release();
  };

  let tapped = false;
  return {
    update: (delta: number) => {
      idle += delta;
      if (taken && idle > IDLE && !want.down) {
        if (ui.pressing()) ui.release();
        taken = false;
        ui.home();
        index = 0;
        clock = phase = 0;
        from = { ...ui.cursor };
      }
      if (taken) {
        follow(delta);
        if (tapped && ui.pressing()) {
          tapped = false;
          want.down = false;
        }
      } else if (!still) play(delta);
    },
    /** Le visiteur montre un point de l’interface. */
    point: (x: number, y: number) => {
      if (!taken && ui.pressing()) ui.release();
      taken = true;
      idle = 0;
      want.x = x;
      want.y = y;
    },
    down: () => {
      want.down = true;
      tapped = false;
    },
    up: () => {
      // Un appui très court est tenu jusqu’à ce que la main soit arrivée
      if (ui.pressing()) want.down = false;
      else tapped = want.down;
    },
    taken: () => taken,
  };
}
