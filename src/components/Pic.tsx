import type { ImgHTMLAttributes } from "react";
import images from "@/data/images.json";
import { assetPath } from "@/lib/assetPath";

type PicProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  /** Nom du fichier dans assets/images, sans extension (voir scripts/images.mjs) */
  name: string;
  alt: string;
  /** Largeur affichée, pour que le téléphone ne charge que ce qu’il lui faut */
  sizes?: string;
  priority?: boolean;
};

const manifest: Record<string, { w: number; h: number; s: number[] }> = images;

export function Pic({ name, alt, sizes = "(max-width: 800px) 100vw, 60vw", priority, ...rest }: PicProps) {
  const image = manifest[name];
  if (!image) throw new Error(`Image inconnue : ${name}`);
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={image.s.map((width) => `${assetPath(`/img/${name}-${width}.avif`)} ${width}w`).join(", ")}
        sizes={sizes}
      />
      <img
        src={assetPath(`/img/${name}.webp`)}
        width={image.w}
        height={image.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        {...rest}
      />
    </picture>
  );
}
