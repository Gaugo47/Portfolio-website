import { reducedMotion } from "./dom";

const SCENE = "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode";

/**
 * Le robot de l’accueil s’affiche d’abord en image. La version 3D, plus lourde, la remplace
 * une fois la page prête ; si elle n’arrive pas, l’image reste.
 */
export function hero(signal: AbortSignal) {
  const box = document.querySelector<HTMLElement>(".bust");
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!box || reducedMotion() || saveData) return;

  const load = async () => {
    if (signal.aborted) return;
    try {
      const { Application } = await import("@splinetool/runtime");
      if (signal.aborted) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      const holder = document.createElement("div");
      holder.className = "robot3d";
      holder.append(canvas);
      box.append(holder);
      const app = new Application(canvas);
      signal.addEventListener("abort", () => {
        app.dispose();
        holder.remove();
      });
      await app.load(SCENE);
      if (signal.aborted) return;
      // Le robot suit le curseur sur toute la page, sans bloquer le défilement au doigt.
      app.setGlobalEvents(true);
      box.classList.add("ready");
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) app.play();
        else app.stop();
      });
      observer.observe(box);
      signal.addEventListener("abort", () => observer.disconnect());
    } catch {
      box.querySelector(".robot3d")?.remove();
    }
  };

  const idle = () =>
    "requestIdleCallback" in window ? window.requestIdleCallback(load, { timeout: 2500 }) : setTimeout(load, 600);
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true, signal });
}
