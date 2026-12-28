import { assetPath } from "@/lib/assetPath";
import { rigHome, type RigAxis, type RigPose, type RigView } from "@/lib/rigConfig";
import type { Place } from "@/lib/rigRoom";
import { all, choice, reducedMotion, whenNear } from "./dom";

const MARGIN = "900px";

/** Message affiché sur la scène : chargement, puis mode d’emploi, puis plus rien. */
function hint(box: HTMLElement, signal: AbortSignal) {
  const line = box.querySelector("p");
  const say = (text = "") => {
    if (!line) return;
    line.textContent = text;
    line.hidden = !text;
  };
  return {
    say,
    ready: () => {
      say(box.dataset.ready);
      box.addEventListener("pointerdown", () => line && (line.hidden = true), { signal });
    },
    failed: () => {
      say(box.dataset.failed);
    },
  };
}

export function crealab(signal: AbortSignal) {
  const box = document.getElementById("rig");
  whenNear(box, MARGIN, signal, async () => {
    if (!box) return;
    const message = hint(box, signal);
    const inputs = all<HTMLInputElement>("#ctl input");
    const pose: RigPose = { ...rigHome };
    const show = () => {
      for (const input of inputs) {
        const value = Math.round(pose[input.name as RigAxis]);
        input.value = String(value);
        const output = input.parentElement?.querySelector("output");
        if (output) output.textContent = `${value}${input.dataset.unit}`;
      }
    };
    show();
    const bar = document.getElementById("places");
    const places = all<HTMLButtonElement>("[data-p]");
    try {
      const { createRigViewer } = await import("@/lib/rigViewer");
      const viewer = await createRigViewer(box, assetPath("/models/crealab.glb"), (next) => {
        Object.assign(pose, next);
        show();
      });
      if (signal.aborted) return viewer.dispose();
      signal.addEventListener("abort", viewer.dispose);
      message.ready();
      if (!reducedMotion()) viewer.setDemo(true);
      for (const input of inputs) {
        input.disabled = false;
        input.addEventListener("input", () => {
          viewer.setDemo(false);
          pose[input.name as RigAxis] = Number(input.value);
          if (box.dataset.detail && box.dataset.view !== "room") viewer.setAxis(input.name as RigAxis);
          viewer.setPose(pose, input.name as RigAxis);
          show();
        }, { signal });
      }
      choice(all<HTMLButtonElement>("[data-v]"), signal, (button) => {
        viewer.setDemo(false);
        const view = button.dataset.v ?? "home";
        box.dataset.view = view;
        viewer.setAxis(null);
        if (view === "room") {
          viewer.setProjector(true);
          viewer.setView("home");
          message.say(box.dataset.loading);
          let told = "";
          const arrive = (place: string) => {
            if (box.dataset.view !== "room") return;
            for (const other of places) other.setAttribute("aria-pressed", String(other.dataset.p === place));
            // Le mode d’emploi du mur ne s’affiche qu’une fois ; sur la paillasse, l’image parle d’elle-même.
            const text = place === "wall" && !told ? box.dataset.room : "";
            told ||= text ?? "";
            message.say(text);
          };
          viewer.setRoom(true, reducedMotion(), arrive).then(() => bar && (bar.hidden = box.dataset.view !== "room"), message.failed);
          return;
        }
        message.say("");
        if (bar) bar.hidden = true;
        void viewer.setRoom(false);
        viewer.setProjector(view === "projector");
        viewer.setView(view === "projector" ? "home" : (view as RigView));
      });
      choice(places, signal, (button) => viewer.setPlace(button.dataset.p as Place));
    } catch {
      message.failed();
    }
  });
}

export function helicopter(signal: AbortSignal) {
  const box = document.getElementById("heli");
  whenNear(box, MARGIN, signal, async () => {
    if (!box) return;
    const message = hint(box, signal);
    try {
      const { createModelViewer } = await import("@/lib/modelViewer");
      const viewer = await createModelViewer(box, assetPath("/models/helicoptere.glb"));
      if (signal.aborted) return viewer.dispose();
      signal.addEventListener("abort", viewer.dispose);
      message.ready();
      const spin = !reducedMotion();
      viewer.setSpin(spin);
      choice(all<HTMLButtonElement>("[data-h]"), signal, (button) => {
        const mode = button.dataset.h;
        viewer.setHighlight(mode === "mine" || mode === "origins" ? mode : "none");
        viewer.setExplode(mode === "exploded" ? 1 : 0);
        viewer.setSpin(mode === "all" && spin);
      });
    } catch {
      message.failed();
    }
  });
}
