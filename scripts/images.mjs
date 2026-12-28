// Prépare les images du site : `npm run images`
// Seules les nouvelles images sont traitées ; `npm run images -- --all` refait tout.
// Chaque image de assets/images est déclinée en plusieurs largeurs AVIF, plus une version WebP de secours.
import { existsSync } from "node:fs";
import { readdir, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = "assets/images";
const target = "public/img";
const widths = [360, 720, 1100, 1600];

if (process.argv.includes("--all")) await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });

const manifest = {};
for (const file of (await readdir(source)).sort()) {
  const name = path.parse(file).name;
  const image = sharp(path.join(source, file));
  const { width, height } = await image.metadata();
  const sizes = [...widths.filter((w) => w < width * 0.9), Math.min(width, 1920)];
  for (const w of sizes) {
    if (existsSync(`${target}/${name}-${w}.avif`)) continue;
    await image.clone().resize({ width: w }).avif({ quality: 56, effort: 6 }).toFile(`${target}/${name}-${w}.avif`);
  }
  if (!existsSync(`${target}/${name}.webp`)) await image.clone().resize({ width: Math.min(width, 1280) }).webp({ quality: 78, effort: 6 }).toFile(`${target}/${name}.webp`);
  manifest[name] = { w: width, h: height, s: sizes };
}
await writeFile("src/data/images.json", JSON.stringify(manifest));
