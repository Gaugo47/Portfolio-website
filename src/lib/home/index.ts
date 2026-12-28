import { whenNear } from "./dom";
import { hero } from "./hero";
import { crealab, helicopter } from "./models";
import { octopode } from "./octopode";
import { filters, menu, sequences, videos } from "./page";

/** Anime la page d’accueil. Les parties lourdes ne sont chargées qu’à leur approche. */
export function startHome(signal: AbortSignal) {
  menu(signal);
  filters(signal);
  videos(signal);
  hero(signal);
  octopode(signal);
  crealab(signal);
  helicopter(signal);

  let leg = 0;
  let goTo: ((index: number) => void) | null = null;
  sequences(signal, (index) => {
    leg = index;
    goTo?.(index);
  });
  const canvas = document.getElementById("globe") as HTMLCanvasElement | null;
  whenNear(canvas, "1200px", signal, async () => {
    const { createGlobe } = await import("./globe");
    if (signal.aborted || !canvas) return;
    goTo = createGlobe(canvas, signal);
    goTo(leg);
  });

  const hands = document.getElementById("mains");
  whenNear(hands, "1200px", signal, async () => {
    const { startHands } = await import("./hands");
    if (!signal.aborted && hands) startHands(hands, signal);
  });
}
