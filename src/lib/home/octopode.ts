import { assetPath } from "@/lib/assetPath";
import { loadModel } from "@/lib/loadModel";
import { all, choice, onScroll, reducedMotion, whenNear } from "./dom";
import type { create } from "./octopodeViewer";

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (p: number, from: number, to: number) => {
  const x = clamp((p - from) / (to - from));
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// Repères dans la photo recadrée (1200 x 1408) : centre du robot, et décalage avec la photo d’origine.
const PHOTO_WIDTH = 1200;
const ROBOT = { x: 583, y: 948, width: 433, height: 460 };
const CROP = { x: 60, y: 137 };

/** De la publication Instagram au modèle 3D : le robot garde la même place à l’écran. */
export function octopode(signal: AbortSignal) {
  const section = document.getElementById("octopode");
  if (!section) return;
  const find = (selector: string) => section.querySelector<HTMLElement>(selector)!;
  const screen = find(".ms");
  const post = find(".post");
  const shot = find(".shot");
  const intro = find(".m1 .mt");
  const zoom = find(".mp");
  const photo = find(".mp img");
  const arrow = section.querySelector<SVGElement>(".moi")!;
  const stage = find("#octo");
  const panel = find(".m2");
  const text = find(".m2 .mt");
  const still = reducedMotion();
  let robot: ReturnType<typeof create> | null = null;

  const update = () => {
    const rect = section.getBoundingClientRect();
    if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;
    const W = screen.clientWidth;
    const H = screen.clientHeight;
    const origin = screen.getBoundingClientRect();
    const card = shot.getBoundingClientRect();
    let p = clamp(-rect.top / (rect.height - H));
    if (still) p = p < 0.4 ? 0 : 1;
    // Tant que le modèle charge, la séquence s’arrête sur la photo agrandie.
    if (!robot) p = Math.min(p, 0.36);

    const z = smooth(p, 0.08, 0.36);
    const wide = W > 800;
    const s0 = card.width / PHOTO_WIDTH;
    const x0 = card.left - origin.left;
    const y0 = card.top - origin.top;
    const s1 = Math.max((0.52 * W) / ROBOT.width, (H * 0.5) / ROBOT.height, W / 2 / ROBOT.x);
    const s = Math.exp(mix(Math.log(s0), Math.log(s1), z));
    const tx = mix(x0 + ROBOT.x * s0, W / 2, z) - ROBOT.x * s;
    const ty = mix(y0 + ROBOT.y * s0, H * 0.52, z) - ROBOT.y * s;
    const left = mix(x0, 0, z);
    const top = mix(y0, 0, z);
    const right = W - mix(x0 + card.width, W, z);
    const bottom = H - mix(y0 + card.height, H, z);
    zoom.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
    photo.style.transform = arrow.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;

    const leave = 1 - smooth(p, 0.1, 0.2);
    post.style.opacity = intro.style.opacity = arrow.style.opacity = String(leave);
    const model = smooth(p, 0.36, 0.45);
    stage.style.opacity = String(model);
    zoom.style.opacity = String(1 - smooth(p, 0.44, 0.55));
    screen.style.background = p > 0.36 ? "#ededed" : "#fff";
    const turn = smooth(p, 0.62, 0.86);
    const read = smooth(p, 0.84, 0.91);
    panel.style.opacity = String(read);
    text.classList.toggle("live", read > 0.6);
    text.inert = read < 0.6;
    stage.style.pointerEvents = turn >= 1 ? "auto" : "none";
    if (robot) {
      Object.assign(robot.st, {
        on: model > 0,
        s,
        tx: tx - CROP.x * s,
        ty: ty - CROP.y * s,
        e: p >= 0.86 ? 1 : turn,
        lift: p >= 0.76 ? 1 : Math.pow(smooth(p, 0.55, 0.76), 1.6),
        move: p > 0.7,
        cx: wide ? 0.65 : 0.5,
        cy: wide ? 0.52 : 0.34,
      });
    }
  };
  onScroll(update, signal);
  const observer = new ResizeObserver(update);
  observer.observe(shot);
  signal.addEventListener("abort", () => observer.disconnect());

  whenNear(section, "1800px", signal, async () => {
    try {
      const [viewer, data] = await Promise.all([
        import("./octopodeViewer"),
        loadModel(assetPath("/models/octopode.bin")),
      ]);
      if (signal.aborted) return;
      robot = viewer.create(stage, data, signal);
    } catch {
      // Sans 3D, il reste la publication et la photo.
      section.classList.add("flat");
      return;
    }
    update();
    const pause = find("#octo-run") as HTMLButtonElement;
    let running = !still;
    const run = (on: boolean) => {
      running = on;
      robot?.run(on);
      pause.textContent = (on ? pause.dataset.stop : pause.dataset.go) ?? "";
    };
    run(running);
    pause.addEventListener("click", () => run(!running), { signal });
    choice(all<HTMLButtonElement>("[data-o]", section), signal, (button) => robot?.chain(button.dataset.o === "one"));
  });
}
