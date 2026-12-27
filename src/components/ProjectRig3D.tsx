"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Cog, Expand, Pause, Play, Projector, RotateCcw } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import { rigHome, rigLimits } from "@/lib/rigConfig";
import type { RigAxis, RigPose, RigView } from "@/lib/rigConfig";
import type { RigViewerHandle } from "@/lib/rigViewer";

type ProjectRig3DProps = {
  src: string;
  poster: string;
  alt: string;
  title: string;
  description: string;
};

// Mêmes axes, mêmes noms et mêmes unités que dans l'interface de positionnement du projet.
const axes: Array<{ id: RigAxis; label: string; unit: string; color: string; drive: string; how: string }> = [
  {
    id: "rail",
    label: "Axe Y",
    unit: " cm",
    color: "#7cc8ef",
    drive: "NEMA 23",
    how: "Le chariot roule sur le rail avec ses huit galets.",
  },
  {
    id: "principal",
    label: "Rotation principale",
    unit: "°",
    color: "#f08a4b",
    drive: "NEMA 23 et réducteur cycloïdal",
    how: "Le bras tourne autour du réducteur, qui multiplie le couple du moteur.",
  },
  {
    id: "profil",
    label: "Rotation profil",
    unit: "°",
    color: "#a3bd6a",
    drive: "Deux NEMA 17, dans le même sens",
    how: "Les deux engrenages coniques entraînent la platine ensemble : elle s’incline.",
  },
  {
    id: "face",
    label: "Rotation face",
    unit: "°",
    color: "#bfa2f0",
    drive: "Deux NEMA 17, en sens opposés",
    how: "Les deux engrenages coniques se croisent : la platine pivote sur elle-même.",
  },
];

export function ProjectRig3D({ src, poster, alt, title, description }: ProjectRig3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<RigViewerHandle | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [pose, setPose] = useState<RigPose>(rigHome);
  const [axis, setAxis] = useState<RigAxis | null>(null);
  const [view, setView] = useState<RigView>("home");
  const [demo, setDemo] = useState(false);
  const [projector, setProjector] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    let cancelled = false;

    void (async () => {
      try {
        const { createRigViewer } = await import("@/lib/rigViewer");
        if (cancelled || !stageRef.current) return;
        const viewer = await createRigViewer(stageRef.current, assetPath(src), setPose);
        if (cancelled) {
          viewer.dispose();
          return;
        }
        viewerRef.current = viewer;
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [src, status]);

  useEffect(
    () => () => {
      viewerRef.current?.dispose();
      viewerRef.current = null;
    },
    [],
  );

  const changeAxis = (next: RigAxis | null) => {
    setAxis(next);
    viewerRef.current?.setAxis(next);
  };
  const changeView = (next: RigView) => {
    setView(next);
    viewerRef.current?.setView(next);
  };
  const changeDemo = (on: boolean) => {
    setDemo(on);
    viewerRef.current?.setDemo(on);
  };
  const changeProjector = (on: boolean) => {
    setProjector(on);
    viewerRef.current?.setProjector(on);
  };

  const moveAxis = (id: RigAxis, value: number) => {
    if (demo) changeDemo(false);
    if (view === "reducer") changeView("home");
    if (axis !== id) changeAxis(id);
    const next = { ...pose, [id]: value };
    setPose(next);
    viewerRef.current?.setPose(next);
  };

  const reset = () => {
    changeDemo(false);
    changeAxis(null);
    changeProjector(false);
    setPose(rigHome);
    viewerRef.current?.setPose(rigHome);
    changeView("home");
  };

  const toggles = [
    {
      label: demo ? "Arrêter" : "Démonstration",
      icon: demo ? Pause : Play,
      active: demo,
      onClick: () => {
        if (!demo) {
          changeAxis(null);
          if (view === "reducer") changeView("home");
        }
        changeDemo(!demo);
      },
    },
    {
      label: "Vue éclatée",
      icon: Expand,
      active: view === "exploded",
      onClick: () => {
        if (projector) changeProjector(false);
        changeView(view === "exploded" ? "home" : "exploded");
      },
    },
    {
      label: "Réducteur",
      icon: Cog,
      active: view === "reducer",
      onClick: () => {
        if (demo) changeDemo(false);
        if (projector) changeProjector(false);
        changeAxis(null);
        changeView(view === "reducer" ? "home" : "reducer");
      },
    },
    {
      label: "Projecteur",
      icon: Projector,
      active: projector,
      onClick: () => {
        if (!projector) {
          changeAxis(null);
          if (view !== "home") changeView("home");
        }
        changeProjector(!projector);
      },
    },
  ];

  const current = axes.find((item) => item.id === axis);
  const caption =
    view === "reducer"
      ? "Le moteur fait tourner l’arbre excentrique (orange). Il pousse les deux disques (jaune), qui font avancer la couronne (bleu) d’un lobe à chaque tour : elle tourne lentement, avec plus de couple."
      : current
        ? `${current.drive}. ${current.how}`
        : projector
          ? "Le projecteur est un volume simplifié : il ne fait pas partie de l’assemblage SolidWorks."
          : "Déplace un curseur : le mécanisme qui entraîne l’axe se colore.";

  const buttonClass =
    "focus-ring inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200";
  const idleClass = "border-white/12 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]";
  const ready = status === "ready";

  return (
    <section className="mt-10 overflow-hidden rounded-lg border border-white/10 bg-[#050b0f] shadow-[0_36px_110px_rgba(0,0,0,0.28)]">
      <div className="border-b border-white/10 p-5 md:p-6">
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{description}</p>
      </div>

      <div className={ready ? "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]" : ""}>
        <div className="relative aspect-[4/3] bg-[#071016] bg-[radial-gradient(ellipse_at_50%_45%,#16293a,#071016_70%)] md:aspect-video lg:aspect-auto lg:min-h-[34rem]">
          <div ref={stageRef} className="absolute inset-0" role="img" aria-label={alt} />
          {!ready ? (
            <>
              <img
                src={assetPath(poster)}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 flex items-end justify-center p-4 md:p-8">
                {status === "error" ? (
                  <p className="rounded-full bg-[#071016] px-5 py-3 text-sm text-slate-200" role="status">
                    La vue 3D ne peut pas s’afficher sur cet appareil.
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStatus("loading")}
                    disabled={status === "loading"}
                    className="focus-ring inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#7cc8ef] px-6 py-3 text-base font-semibold text-slate-950 transition-colors duration-200 hover:bg-[#a7d9f5] disabled:cursor-wait"
                  >
                    <Box className="h-5 w-5" aria-hidden="true" />
                    {status === "loading" ? "Chargement…" : "Piloter en 3D"}
                  </button>
                )}
              </div>
            </>
          ) : null}
        </div>

        {ready ? (
          <div className="flex flex-col gap-5 border-t border-white/10 p-5 lg:border-l lg:border-t-0 lg:p-6">
            {axes.map((item) => (
              <div key={item.id}>
                <label htmlFor={`axe-${item.id}`} className="flex items-baseline justify-between gap-3">
                  <span className="text-base font-semibold" style={{ color: axis === item.id ? item.color : "#e2e8f0" }}>
                    {item.label}
                  </span>
                  <span className="text-base tabular-nums text-slate-300">
                    {Math.round(pose[item.id])}
                    {item.unit}
                  </span>
                </label>
                <input
                  id={`axe-${item.id}`}
                  type="range"
                  min={rigLimits[item.id].min}
                  max={rigLimits[item.id].max}
                  step={1}
                  value={Math.round(pose[item.id])}
                  onChange={(event) => moveAxis(item.id, Number(event.target.value))}
                  className="focus-ring mt-1 h-8 w-full cursor-pointer"
                  style={{ accentColor: item.color }}
                />
              </div>
            ))}
            <p className="min-h-[6rem] border-t border-white/10 pt-4 text-sm leading-6 text-slate-300" aria-live={demo ? "off" : "polite"}>
              {caption}
            </p>
          </div>
        ) : null}
      </div>

      {ready ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-4 md:px-6">
          {toggles.map(({ label, icon: Icon, active, onClick }) => (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={onClick}
              className={`${buttonClass} ${active ? "border-[#7cc8ef] bg-[#7cc8ef] text-slate-950" : idleClass}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
          <button type="button" onClick={reset} className={`${buttonClass} ${idleClass}`}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Réinitialiser
          </button>
          <p className="w-full text-sm text-slate-400 lg:ml-auto lg:w-auto">Glisse sur le modèle pour tourner autour.</p>
        </div>
      ) : null}
    </section>
  );
}
