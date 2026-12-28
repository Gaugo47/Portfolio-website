export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));

/** Appelle `run` une seule fois, quand l’élément approche de l’écran. */
export function whenNear(element: Element | null, margin: string, signal: AbortSignal, run: () => void) {
  if (!element) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      run();
    },
    { rootMargin: margin },
  );
  observer.observe(element);
  signal.addEventListener("abort", () => observer.disconnect());
}

/** Regroupe les événements de défilement : un seul calcul par image affichée. */
export function onScroll(run: () => void, signal: AbortSignal) {
  let frame = 0;
  const queue = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!signal.aborted) run();
    });
  };
  window.addEventListener("scroll", queue, { passive: true, signal });
  window.addEventListener("resize", queue, { signal });
  run();
}

/** Groupe de boutons dont un seul est actif. */
export function choice(buttons: HTMLButtonElement[], signal: AbortSignal, pick: (button: HTMLButtonElement) => void) {
  for (const button of buttons) {
    button.addEventListener(
      "click",
      () => {
        for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
        pick(button);
      },
      { signal },
    );
  }
}
