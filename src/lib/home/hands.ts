import { assetPath } from "@/lib/assetPath";
import { onScroll, reducedMotion } from "./dom";

// Rampes de caractères par densité (clair -> dense), inspiré du footer de lukebaffait.fr
const POOLS = [" ", "·.,", ":;`-~^", "=+<>?!", "|/\\()[]{}", "#%&$@"];
const DESKTOP_COLS = 92;
const MOBILE_COLS = 46;
// Ratio largeur/hauteur d'une cellule de caractère (dépend du letter-spacing CSS) :
// desktop 0.6em + 0.5em d'espacement = 1.1em large pour 1.1em haut -> carré ;
// mobile 0.6em + 0.1em = 0.7em large pour 0.96em haut -> cellules plus hautes que larges.
const DESKTOP_CHAR_ASPECT = 1;
const MOBILE_CHAR_ASPECT = 0.73;

type AsciiResult = { text: string; poolGrid: number[][] };

function clamp01(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

// Un pixel est "vide" s'il est transparent (emoji) ou quasi-blanc (fond des photos)
function isEmptyPixel(r: number, g: number, b: number, a: number) {
  return a < 16 || (r > 238 && g > 238 && b > 238);
}

// Convertit un canvas source (image rasterisée) en grille ASCII :
// détecte la boîte englobante du sujet, la recadre, puis mappe l'obscurité -> densité.
// charAspect corrige la déformation due aux cellules de caractères non carrées.
function rasterToAscii(srcCanvas: HTMLCanvasElement, cols: number, charAspect: number): AsciiResult | null {
  const sw = srcCanvas.width;
  const sh = srcCanvas.height;
  const sctx = srcCanvas.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  const full = sctx.getImageData(0, 0, sw, sh).data;

  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      if (!isEmptyPixel(full[i], full[i + 1], full[i + 2], full[i + 3])) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0 || maxX - minX < sw * 0.08) return null;

  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const rows = Math.max(8, Math.round(cols * (boxH / boxW) * charAspect));
  const small = document.createElement("canvas");
  small.width = cols;
  small.height = rows;
  const dctx = small.getContext("2d", { willReadFrequently: true });
  if (!dctx) return null;
  dctx.drawImage(srcCanvas, minX, minY, boxW, boxH, 0, 0, cols, rows);
  const px = dctx.getImageData(0, 0, cols, rows).data;

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const lines: string[] = [];
  const poolGrid: number[][] = [];
  for (let y = 0; y < rows; y++) {
    let line = "";
    const poolRow: number[] = [];
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const a = px[i + 3];
      if (isEmptyPixel(r, g, b, a)) {
        line += " ";
        poolRow.push(-1);
        continue;
      }
      const lum = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * (a / 255);
      const darkness = 1 - lum;
      const poolIndex = Math.max(1, Math.min(POOLS.length - 1, Math.round(darkness * (POOLS.length - 1) * 1.18)));
      const pool = POOLS[poolIndex];
      line += pool[Math.floor(rand() * pool.length)];
      poolRow.push(poolIndex);
    }
    lines.push(line);
    poolGrid.push(poolRow);
  }
  return { text: lines.join("\n"), poolGrid };
}

// Rasterise une image chargée puis la convertit en ASCII
function imageToAscii(img: HTMLImageElement, cols: number, charAspect: number): AsciiResult | null {
  const maxDim = 620;
  const scale = Math.min(maxDim / img.width, maxDim / img.height, 1) || 1;
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  return rasterToAscii(c, cols, charAspect);
}

// Effet "décodage" au survol de l'ASCII : les cellules proches du curseur
// flashent des caractères aléatoires sur fond accent, puis se rétablissent.
function attachScramble(preEl: HTMLPreElement, poolGrid: number[][], signal: AbortSignal) {
  const rows = poolGrid.length;
  const cols = poolGrid[0]?.length ?? 0;
  if (!rows || !cols) return;

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const noise: number[][] = [];
  const hitTime: number[][] = [];
  const cellDuration: number[][] = [];
  for (let y = 0; y < rows; y++) {
    const noiseRow: number[] = [];
    const hitRow: number[] = [];
    const durationRow: number[] = [];
    for (let x = 0; x < cols; x++) {
      noiseRow.push(rand() * 2.5);
      hitRow.push(0);
      durationRow.push(300 + rand() * 420);
    }
    noise.push(noiseRow);
    hitTime.push(hitRow);
    cellDuration.push(durationRow);
  }

  let origGrid: string[][] | null = null;
  let origText = "";
  let animating = false;
  let raf = 0;
  const radius = 3.5;

  const esc = (ch: string) => (ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === "&" ? "&amp;" : ch);

  const tick = () => {
    const now = performance.now();
    let anyActive = false;
    let html = "";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const poolIndex = poolGrid[y][x];
        if (poolIndex <= 0) {
          html += " ";
          continue;
        }
        const elapsed = now - hitTime[y][x];
        if (hitTime[y][x] > 0 && elapsed < cellDuration[y][x]) {
          anyActive = true;
          const pool = POOLS[POOLS.length - 1 - poolIndex];
          const ch = pool[Math.floor(Math.random() * pool.length)];
          html += `<span style="color:var(--background);background:var(--ascii)">${esc(ch)}</span>`;
        } else {
          html += esc(origGrid?.[y]?.[x] ?? " ");
        }
      }
      html += "\n";
    }
    preEl.innerHTML = html;
    if (anyActive) {
      raf = requestAnimationFrame(tick);
    } else {
      animating = false;
      preEl.textContent = origText;
    }
  };

  const onMove = (e: MouseEvent) => {
    if (!origGrid) {
      origText = preEl.textContent ?? "";
      origGrid = origText.split("\n").map((line) => line.split(""));
    }
    const rect = preEl.getBoundingClientRect();
    const charW = rect.width / cols;
    const charH = rect.height / rows;
    const mxC = (e.clientX - rect.left) / charW;
    const myC = (e.clientY - rect.top) / charH;

    const now = performance.now();
    const maxR = radius + 3;
    const yMin = Math.max(0, Math.floor(myC - maxR));
    const yMax = Math.min(rows - 1, Math.ceil(myC + maxR));
    const xMin = Math.max(0, Math.floor(mxC - maxR));
    const xMax = Math.min(cols - 1, Math.ceil(mxC + maxR));
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - mxC;
        const dy = y - myC;
        const reach = radius + noise[y][x];
        if (dx * dx + dy * dy < reach * reach) {
          hitTime[y][x] = now;
        }
      }
    }
    if (!animating) {
      animating = true;
      tick();
    }
  };

  preEl.addEventListener("mousemove", onMove, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(raf));
}

/** Deux mains dessinées en caractères, qui se rejoignent au défilement. */
export function startHands(section: HTMLElement, signal: AbortSignal) {
  const still = reducedMotion();
  const narrow = window.innerWidth < 640;
  const [left, right] = Array.from(section.querySelectorAll<HTMLElement>(":scope > div"));
  for (const [box, name] of [
    [left, "hand-human"],
    [right, "hand-robot"],
  ] as const) {
    const pre = box.querySelector("pre");
    const image = new Image();
    image.onload = () => {
      const drawing = imageToAscii(
        image,
        narrow ? MOBILE_COLS : DESKTOP_COLS,
        narrow ? MOBILE_CHAR_ASPECT : DESKTOP_CHAR_ASPECT,
      );
      if (!drawing || !pre || signal.aborted) return;
      pre.textContent = drawing.text;
      if (!still) attachScramble(pre, drawing.poolGrid, signal);
    };
    image.src = assetPath(`/img/${name}.webp`);
  }
  if (still) return;
  onScroll(() => {
    const { top, height } = section.getBoundingClientRect();
    if (top > window.innerHeight || top + height < 0) return;
    const gap = (1 - clamp01((window.innerHeight - top) / (height * 0.95))) * 70;
    left.style.transform = `translateX(${-gap}%)`;
    right.style.transform = `translateX(${gap}%)`;
  }, signal);
}
