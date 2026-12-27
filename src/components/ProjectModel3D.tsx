"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Expand, Fan, RotateCcw, Sparkles, UserRound } from "lucide-react";
import { assetPath } from "@/lib/assetPath";
import type { HighlightMode, ModelViewerHandle } from "@/lib/modelViewer";

export type ModelInspiration = {
  id: "racer" | "tigre";
  name: string;
  maker: string;
  idea: string;
  image: string;
  alt: string;
  credit: string;
  creditUrl: string;
};

type ProjectModel3DProps = {
  inspirations: ModelInspiration[];
  src: string;
  poster: string;
  alt: string;
  title: string;
  description: string;
};

// Même teinte sur la photo, le trait et les pièces du modèle.
const originColors = { racer: "#f08a4b", tigre: "#a3bd6a" } as const;

export function ProjectModel3D({ inspirations, src, poster, alt, title, description }: ProjectModel3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<ModelViewerHandle | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [exploded, setExploded] = useState(false);
  const [mode, setMode] = useState<HighlightMode>("origins");
  const modeRef = useRef<HighlightMode>("origins");
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    let cancelled = false;

    void (async () => {
      try {
        const { createModelViewer } = await import("@/lib/modelViewer");
        if (cancelled || !stageRef.current) return;
        const viewer = await createModelViewer(stageRef.current, assetPath(src));
        if (cancelled) {
          viewer.dispose();
          return;
        }
        viewerRef.current = viewer;
        viewer.setHighlight(modeRef.current);
        viewer.focus(modeRef.current);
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

  const changeMode = (next: HighlightMode) => {
    modeRef.current = next;
    setMode(next);
    viewerRef.current?.setHighlight(next);
  };

  const pickInspiration = (id: ModelInspiration["id"]) => {
    const next = mode === id ? "origins" : id;
    changeMode(next);
    if (viewerRef.current) {
      viewerRef.current.setExplode(0);
      setExploded(false);
      viewerRef.current.focus(next);
    } else if (status === "idle") {
      setStatus("loading");
    }
  };

  const toggles = [
    {
      label: "Inspirations",
      icon: Sparkles,
      active: mode !== "none" && mode !== "mine",
      onClick: () => changeMode(mode === "none" || mode === "mine" ? "origins" : "none"),
    },
    {
      label: "Vue éclatée",
      icon: Expand,
      active: exploded,
      onClick: () => {
        viewerRef.current?.setExplode(exploded ? 0 : 1);
        setExploded(!exploded);
      },
    },
    {
      label: "Ma part",
      icon: UserRound,
      active: mode === "mine",
      onClick: () => changeMode(mode === "mine" ? "none" : "mine"),
    },
    {
      label: "Rotors",
      icon: Fan,
      active: spinning,
      onClick: () => {
        viewerRef.current?.setSpin(!spinning);
        setSpinning(!spinning);
      },
    },
  ];

  const buttonClass =
    "focus-ring inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200";

  return (
    <section className="mt-10 overflow-hidden rounded-lg border border-white/10 bg-[#050b0f] shadow-[0_36px_110px_rgba(0,0,0,0.28)]">
      <div className="border-b border-white/10 p-5 md:p-6">
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{description}</p>
      </div>

      <div className="px-3 pt-3 md:px-6 md:pt-6">
        <div className="grid grid-cols-2 gap-3 md:gap-6">
          {inspirations.map((item) => {
            const color = originColors[item.id];
            const active = mode === item.id;
            const dimmed = (mode === "racer" || mode === "tigre" || mode === "mine") && !active;

            return (
              <figure key={item.id} className="flex flex-col">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickInspiration(item.id)}
                  className="focus-ring group relative block w-full flex-1 cursor-pointer overflow-hidden rounded-lg border-2 bg-[#071016] text-left transition-[opacity,box-shadow] duration-300"
                  style={{
                    borderColor: color,
                    opacity: dimmed ? 0.5 : 1,
                    boxShadow: active ? `0 0 0 3px ${color}55` : undefined,
                  }}
                >
                  <img
                    src={assetPath(item.image)}
                    alt={item.alt}
                    className="aspect-[3/2] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                    decoding="async"
                  />
                  <span className="block p-3 md:p-4">
                    <span className="block text-base font-semibold leading-tight text-white md:text-xl">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-slate-400 md:text-sm">{item.maker}</span>
                    <span className="mt-2 block text-sm font-semibold leading-5 md:text-base" style={{ color }}>
                      {item.idea}
                    </span>
                  </span>
                </button>
              </figure>
            );
          })}
        </div>
        <svg
          className="-mb-px block h-12 w-full md:h-20"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          {inspirations.map((item, index) => (
            <path
              key={item.id}
              d={index === 0 ? "M25 0 C25 62 49.7 38 49.7 100" : "M75 0 C75 62 50.3 38 50.3 100"}
              stroke={originColors[item.id]}
              strokeWidth={mode === item.id ? 4 : 2}
              strokeOpacity={mode === "origins" || mode === item.id ? 1 : 0.3}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>

      <div className="relative aspect-[4/3] bg-[#071016] bg-[radial-gradient(ellipse_at_50%_45%,#16293a,#071016_70%)] md:aspect-video">
        <div ref={stageRef} className="absolute inset-0" role="img" aria-label={alt} />
        {status !== "ready" ? (
          <>
            <img
              src={assetPath(poster)}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 flex items-end justify-center p-6 md:p-8">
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
                  {status === "loading" ? "Chargement…" : "Explorer en 3D"}
                </button>
              )}
            </div>
          </>
        ) : null}
      </div>

      {status === "ready" ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-4 md:px-6">
          {toggles.map(({ label, icon: Icon, active, onClick }) => (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={onClick}
              className={`${buttonClass} ${
                active
                  ? "border-[#7cc8ef] bg-[#7cc8ef] text-slate-950"
                  : "border-white/12 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => viewerRef.current?.resetView()}
            className={`${buttonClass} border-white/12 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Recentrer
          </button>
          <p className="w-full text-sm text-slate-400 lg:ml-auto lg:w-auto">Glisse pour tourner autour du modèle.</p>
        </div>
      ) : null}

      <p className="border-t border-white/10 px-4 py-3 text-xs leading-5 text-slate-500 md:px-6">
        Photos :{" "}
        {inspirations.map((item, index) => (
          <span key={item.id}>
            {index > 0 ? " · " : ""}
            <a href={item.creditUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-slate-300">
              {item.credit}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
