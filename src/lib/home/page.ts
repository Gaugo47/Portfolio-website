import { all, choice, onScroll, reducedMotion } from "./dom";

/** Menu du téléphone : il se referme quand on choisit une section. */
export function menu(signal: AbortSignal) {
  const box = document.querySelector<HTMLDetailsElement>(".menu");
  box?.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) box.open = false;
  }, { signal });
  document.addEventListener("click", (event) => {
    if (box?.open && !box.contains(event.target as Node)) box.open = false;
  }, { signal });
}

export function filters(signal: AbortSignal) {
  const cards = all(".card");
  const box = document.querySelector(".cards");
  choice(all<HTMLButtonElement>(".fil button"), signal, (button) => {
    const kind = button.dataset.f ?? "";
    box?.classList.toggle("all", !kind);
    for (const card of cards) card.hidden = !card.dataset.k?.includes(kind);
  });
}

/** Les vidéos muettes ne tournent que lorsqu’on les voit. */
export function videos(signal: AbortSignal) {
  const list = all<HTMLVideoElement>("video.auto");
  if (reducedMotion()) {
    for (const video of list) video.controls = true;
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const video = target as HTMLVideoElement;
        if (isIntersecting) void video.play().catch(() => {});
        else video.pause();
      }
    },
    { threshold: 0.2 },
  );
  for (const video of list) observer.observe(video);
  signal.addEventListener("abort", () => observer.disconnect());
}

/** Séquences où l’image reste en place pendant que le texte avance. */
export function sequences(signal: AbortSignal, onLeg: (index: number) => void) {
  const calm = reducedMotion();
  const pins = all(".pin").map((box) => ({
    box,
    steps: all(".step", box),
    layers: all(".fr > *", box),
    at: -1,
    warm: false,
  }));

  onScroll(() => {
    const narrow = window.innerWidth <= 800;
    for (const pin of pins) {
      const rect = pin.box.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight * 1.5) continue;
      if (!pin.warm) {
        pin.warm = true;
        for (const video of all<HTMLVideoElement>("video", pin.box)) video.preload = "auto";
      }
      const line = window.innerHeight * (narrow ? 0.7 : 0.55);
      let nearest = 0;
      let best = Infinity;
      pin.steps.forEach((step, index) => {
        const r = step.getBoundingClientRect();
        const distance = Math.abs(r.top + r.height / 2 - line);
        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });
      if (nearest === pin.at) continue;
      pin.at = nearest;
      if (!pin.layers.length) {
        onLeg(nearest);
        continue;
      }
      pin.layers.forEach((layer, index) => {
        layer.classList.toggle("on", index === nearest);
        if (!(layer instanceof HTMLVideoElement)) return;
        if (index !== nearest) layer.pause();
        else if (!calm) void layer.play().catch(() => {});
      });
    }
  }, signal);

  const views = all<HTMLElement>(".fr [data-view]");
  choice(all<HTMLButtonElement>(".vues button"), signal, (button) => {
    for (const view of views) view.classList.toggle("on", view.dataset.view === button.dataset.i);
  });
}
