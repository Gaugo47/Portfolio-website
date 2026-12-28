import { assetPath } from "@/lib/assetPath";

type ClipProps = { name: string; poster?: string; label?: string; auto?: boolean; controls?: boolean; className?: string };

/** Vidéo muette du dossier public/media. Avec `auto`, elle démarre quand on la voit. */
export function Clip({ name, poster = name, label, auto, controls, className = "" }: ClipProps) {
  return (
    <video
      className={`${auto ? "auto " : ""}${className}`.trim() || undefined}
      src={assetPath(`/media/${name}.mp4`)}
      poster={assetPath(`/img/${poster}.webp`)}
      preload="none"
      aria-label={label}
      controls={controls}
      muted
      loop={!controls}
      playsInline
    />
  );
}
