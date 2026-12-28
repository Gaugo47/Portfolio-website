import type { RigAxis, RigPose } from "@/lib/rigConfig";
import { rigLimits } from "@/lib/rigConfig";

/** L’interface web du Créalab, redessinée pour être projetée et utilisée dans la démo. */
export const WIDTH = 1400;
export const HEIGHT = 652;

type Page = "accueil" | "positionnement" | "information" | "patron" | "questions" | "tutoriels";
type Region = { id: string; x: number; y: number; w: number; h: number; axis?: RigAxis };

const cards: Array<[id: string, title: string]> = [
  ["positionnement", "POSITIONNEMENT"],
  ["eteindre", "ÉTEINDRE"],
  ["information", "INFORMATION"],
  ["patron", "PATRON"],
  ["questions", "QUESTIONS"],
  ["tutoriels", "TUTORIELS"],
];
const sliders: Array<[axis: RigAxis, label: string, unit: string]> = [
  ["rail", "AXE Y [CM]", ""],
  ["principal", "ROTATION PRINCIPALE [°]", "°"],
  ["profil", "ROTATION PROFIL [°]", "°"],
  ["face", "ROTATION FACE [°]", "°"],
];
const lessons: Array<[title: string, detail: string]> = [
  ["Démarrer une impression 3D", "Débutant · 8 min"],
  ["Calibrer le plateau", "Débutant · 6 min"],
  ["Préparer un fichier dans un slicer", "Intermédiaire · 11 min"],
  ["Changer le filament", "Débutant · 5 min"],
];
const QUESTION = "Comment calibrer l’imprimante 3D ?";
const ANSWER =
  "Cette vidéo vous aidera à bien comprendre comment fonctionne une imprimante 3D. N’hésitez pas à venir nous demander si vous avez des questions supplémentaires.";

const TRACK = { x: 53, w: 417, y: 202, step: 79 };
const BACK: Region = { id: "retour", x: 1330, y: 576, w: 64, h: 64 };
const ink = "#0a0a0a";
const soft = "#666";
const line = "#cfcfcf";
const paper = "#fafafa";

export function createInterface(bodyFont: string, start: RigPose, on: { send(pose: RigPose, axis?: RigAxis): void; power(): void }) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext("2d")!;
  const cursor = { x: 700, y: 330 };
  const values: RigPose = { ...start };
  let page: Page = "accueil";
  let entered = 0;
  let pressed: Region | null = null;
  let pressedAt = -10;
  let lesson = 1;
  let asked = -1;
  let time = 0;

  const regions = (): Region[] => {
    if (page === "accueil") {
      return cards.map(([id], i) => ({ id, x: 348 + (i % 3) * 239.5, y: i < 3 ? 257 : 404, w: 226, h: 134 }));
    }
    const list = [BACK];
    if (page === "positionnement") {
      sliders.forEach(([axis], i) => list.push({ id: axis, axis, x: TRACK.x - 16, y: TRACK.y + i * TRACK.step - 24, w: TRACK.w + 32, h: 48 }));
      list.push({ id: "envoyer", x: 53, y: 481, w: 593, h: 59 });
    }
    if (page === "tutoriels") lessons.forEach((_, i) => list.push({ id: `cours-${i}`, x: 50, y: 181 + i * 90, w: 541, h: 78 }));
    if (page === "questions") list.push({ id: "parler", x: 53, y: 362, w: 593, h: 59 });
    return list;
  };
  const inside = (r: Region) => cursor.x >= r.x && cursor.x <= r.x + r.w && cursor.y >= r.y && cursor.y <= r.y + r.h;
  const hovered = () => pressed ?? regions().find(inside) ?? null;
  const go = (next: Page) => {
    page = next;
    entered = time;
    asked = -1;
  };
  const slide = () => {
    if (!pressed?.axis) return;
    const { min, max } = rigLimits[pressed.axis];
    const k = Math.min(Math.max((cursor.x - TRACK.x) / TRACK.w, 0), 1);
    values[pressed.axis] = Math.round(min + k * (max - min));
  };

  const press = () => {
    pressed = regions().find(inside) ?? null;
    pressedAt = time;
    slide();
  };
  const release = () => {
    const target = pressed;
    pressed = null;
    if (target?.axis) return on.send({ ...values }, target.axis);
    if (!target || !inside(target)) return;
    if (target.id === "retour") go("accueil");
    else if (target.id === "envoyer") on.send({ ...values });
    else if (target.id === "parler") asked = time;
    else if (target.id === "eteindre") on.power();
    else if (target.id.startsWith("cours-")) {
      lesson = Number(target.id.slice(6));
      entered = time;
    } else go(target.id as Page);
  };

  // --- Dessin -------------------------------------------------------------------------------------------
  const title = (text: string, x: number, y: number, size: number, color = ink, align: CanvasTextAlign = "left") => {
    c.font = `${size}px "Bebas Neue", Impact, sans-serif`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(text, x, y);
  };
  const text = (value: string, x: number, y: number, size: number, color = soft, align: CanvasTextAlign = "left", weight = 400) => {
    c.font = `${weight} ${size}px ${bodyFont}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y);
  };
  const paragraph = (value: string, x: number, y: number, width: number, size: number, lead: number) => {
    c.font = `400 ${size}px ${bodyFont}`;
    let row = "";
    for (const word of value.split(" ")) {
      if (c.measureText(`${row} ${word}`).width > width) {
        text(row, x, y, size, "#222");
        row = word;
        y += lead;
      } else row = row ? `${row} ${word}` : word;
    }
    text(row, x, y, size, "#222");
  };
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke = "", width = 2) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (!stroke) return;
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  };
  const path = (d: string, x: number, y: number, scale: number, color = "#444", width = 1.6) => {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.stroke(new Path2D(d));
    c.restore();
  };
  const icons = [
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4",
    "M12 3v9M7 6.5a8 8 0 1 0 10 0",
    "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
    "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
    "M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14",
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5c0-3 5-3 5 0 0 2-2.5 2-2.5 4M12 17v.1",
  ];

  const header = (name: string, hint: string) => {
    title(name, 66, 68, 62);
    text(hint, 1336, 66, 19, soft, "right");
    c.fillStyle = line;
    c.fillRect(0, 95, WIDTH, 2);
    c.fillRect(703, 95, 2, HEIGHT);
  };

  const home = (hover: Region | null) => {
    c.textAlign = "center";
    title("CREALAB", 700, 184, 96, ink, "center");
    text("ATELIER NUMÉRIQUE AUGMENTÉ", 700, 218, 19, "#777", "center");
    regions().forEach((r, i) => {
      const on = hover?.id === r.id;
      box(r.x, r.y, r.w, r.h, 18, on ? "#f1f1f1" : "#fff", on ? "#777" : line, on ? 5 : 3);
      title(`0${i + 1}`, r.x + 20, r.y + 38, 18, "#888");
      path(icons[i], r.x + 18, r.y + 48, 1.35);
      title(cards[i][1], r.x + 20, r.y + 114, 36);
    });
    c.beginPath();
    c.arc(1352, 609, 21, 0, 7);
    c.strokeStyle = line;
    c.lineWidth = 2;
    c.stroke();
    path("M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4", 1340, 597, 1, "#333");
  };

  const grid = (x: number, y: number, w: number, h: number) => {
    box(x, y, w, h, 12, paper, line);
    c.strokeStyle = "#eeeeee";
    c.lineWidth = 1.5;
    c.beginPath();
    for (let k = x + 32; k < x + w; k += 32) c.moveTo(k, y), c.lineTo(k, y + h);
    for (let k = y + 32; k < y + h; k += 32) c.moveTo(x, k), c.lineTo(x + w, k);
    c.stroke();
  };
  const device = (x: number, y: number, angle: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = "rgba(0,0,0,.14)";
    c.beginPath();
    c.moveTo(20, 0);
    c.lineTo(72, -30);
    c.lineTo(72, 30);
    c.fill();
    box(-34, -18, 54, 36, 6, "#222");
    c.restore();
  };

  const positioning = (hover: Region | null) => {
    header("POSITIONNEMENT", "Déplace le vidéo-projecteur sur son rail");
    title("COORDONNÉES", 53, 134, 19, soft);
    sliders.forEach(([axis, label, unit], i) => {
      const y = TRACK.y + i * TRACK.step;
      const { min, max } = rigLimits[axis];
      const x = TRACK.x + ((values[axis] - min) / (max - min)) * TRACK.w;
      const on = hover?.id === axis;
      title(label, 53, y - 24, 26, "#444");
      c.lineCap = "round";
      c.lineWidth = 8;
      c.strokeStyle = "#dcdcdc";
      c.beginPath();
      c.moveTo(TRACK.x, y);
      c.lineTo(TRACK.x + TRACK.w, y);
      c.stroke();
      c.strokeStyle = ink;
      c.beginPath();
      c.moveTo(TRACK.x, y);
      c.lineTo(x, y);
      c.stroke();
      c.beginPath();
      c.arc(x, y, on ? 16 : 12, 0, 7);
      c.fillStyle = on ? ink : "#666";
      c.fill();
      title(`${values[axis]}${unit}`, 536, y + 9, 28, ink, "right");
      box(547, y - 20, 99, 40, 9, paper, line);
      text(String(values[axis]), 561, y + 7, 21, "#222");
    });
    box(53, 481, 593, 59, 12, hover?.id === "envoyer" ? "#3a3a3a" : ink);
    title("ENVOYER", 350, 518, 25, "#fff", "center");
    title("RÉINITIALISER", 350, 579, 15, soft, "center");

    title("RAIL", 760, 117, 19, soft);
    grid(760, 127, 315, 512);
    c.setLineDash([7, 7]);
    c.strokeStyle = "#bbb";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(917, 152);
    c.lineTo(917, 612);
    c.stroke();
    c.setLineDash([]);
    device(917, 590 - (values.rail / 200) * 415, 0);
    title("VUE DE PROFIL", 1089, 117, 19, soft);
    grid(1089, 127, 263, 236);
    device(1215, 245, (-values.profil * Math.PI) / 180);
    title("VUE DE FACE", 1089, 392, 19, soft);
    grid(1089, 402, 263, 237);
    c.save();
    c.translate(1220, 520);
    c.rotate((values.face * Math.PI) / 180);
    box(-42, -28, 84, 56, 6, "#222");
    c.beginPath();
    c.arc(0, 0, 16, 0, 7);
    c.fillStyle = "#eee";
    c.fill();
    c.restore();
  };

  const information = () => {
    header("INFORMATION", "État du système");
    title("PROJECTEUR", 53, 134, 19, soft);
    const rows: Array<[string, string]> = [
      ["Position sur le rail", `${values.rail} cm`],
      ["Rotation principale", `${values.principal}°`],
      ["Rotation profil", `${values.profil}°`],
      ["Rotation face", `${values.face}°`],
    ];
    rows.forEach(([name, value], i) => {
      text(name, 53, 196 + i * 62, 21, "#333");
      title(value, 646, 198 + i * 62, 30, ink, "right");
      c.fillStyle = line;
      c.fillRect(53, 218 + i * 62, 593, 2);
    });
    title("MACHINE", 760, 134, 19, soft);
    (
      [
        ["4,8 KG", "Masse de la version 2, projecteur non compris"],
        ["1/12", "Réducteur cycloïdal du bras"],
        ["1/4", "Courroies des deux rotations de la platine"],
      ] as const
    ).forEach(([value, name], i) => {
      title(value, 760, 212 + i * 118, 62);
      text(name, 760, 242 + i * 118, 18, "#555");
    });
  };

  // Un petit engrenage extrudé, en rotation, à la place du fichier STL de la bibliothèque
  const teeth = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * 2 * Math.PI;
    const radius = [1, 1, 0.78, 0.78][i % 4];
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
  const gear = (x: number, y: number, size: number) => {
    const a = time * 0.8;
    const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(0.95), Math.sin(0.95)];
    const project = (px: number, py: number, pz: number) => {
      const [qx, qy] = [px * ca - py * sa, px * sa + py * ca];
      return [x + qx * size, y + (qy * cb - pz * sb) * size, qy * sb + pz * cb];
    };
    const face = (points: number[][], color: string) => {
      c.beginPath();
      points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
      c.fillStyle = c.strokeStyle = color;
      c.lineWidth = 1;
      c.fill();
      c.stroke();
    };
    const sides = teeth.map((p, i) => {
      const q = teeth[(i + 1) % teeth.length];
      const quad = [project(p[0], p[1], -0.2), project(q[0], q[1], -0.2), project(q[0], q[1], 0.2), project(p[0], p[1], 0.2)];
      const normal = Math.atan2(q[0] - p[0], p[1] - q[1]) + a;
      return { quad, depth: quad[0][2] + quad[1][2], light: 0.5 + 0.5 * Math.cos(normal - 0.6) };
    });
    sides.sort((p, q) => p.depth - q.depth);
    for (const { quad, light } of sides) face(quad, `hsl(209 ${45 + light * 8}% ${36 + light * 16}%)`);
    face(teeth.map(([px, py]) => project(px, py, 0.2)), "#4a8fcb");
    face(Array.from({ length: 30 }, (_, i) => project(Math.cos(i / 4.775) * 0.28, Math.sin(i / 4.775) * 0.28, 0.2)), "#f4f4f4");
  };
  const library = () => {
    header("PATRON", "Bibliothèque 3D · Import · Génération IA");
    title("SOURCE", 48, 134, 19, soft);
    box(48, 148, 594, 48, 12, "#fff", line);
    box(48, 148, 198, 48, 12, ink);
    ["BIBLIOTHÈQUE", "IMPORTER", "IA"].forEach((name, i) => title(name, 147 + i * 198, 179, 19, i ? soft : "#fff", "center"));
    box(48, 218, 290, 316, 14, paper, ink, 3);
    box(62, 232, 262, 232, 8, "#ececec");
    path(icons[3], 175, 330, 1.5, "#999");
    title("ENGRENAGE.STL", 62, 492, 24);
    text("09/05/2026", 62, 516, 17);
    title("VISIONNEUSE 3D", 757, 134, 19, soft);
    box(757, 148, 594, 424, 14, paper, line);
    gear(1054, 356, 165);
    text("Glisse pour tourner · Molette pour zoomer", 1054, 556, 13, "#aaa", "center");
    box(757, 586, 560, 52, 12, "#57ab66");
    title("TÉLÉCHARGER STL", 1037, 620, 23, "#fff", "center");
  };

  const player = (x: number, y: number, w: number, h: number) => {
    // Une impression 3D qui avance, couche par couche
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 14);
    c.clip();
    const back = c.createLinearGradient(x, y, x, y + h);
    back.addColorStop(0, "#2b2f36");
    back.addColorStop(1, "#14161a");
    c.fillStyle = back;
    c.fillRect(x, y, w, h);
    const done = ((time - entered) * 0.09) % 1;
    const base = y + h - 62;
    c.fillStyle = "#3b414b";
    c.fillRect(x + w * 0.2, base, w * 0.6, 12);
    const layers = 30;
    const height = 5.4;
    const shown = Math.floor(done * layers);
    const radius = (i: number) => 66 + 26 * Math.sin(i * 0.17 + 0.6);
    for (let i = 0; i <= shown; i++) {
      c.fillStyle = i % 2 ? "#e2572b" : "#ef6a3c";
      const part = i === shown ? (done * layers) % 1 : 1;
      c.fillRect(x + w / 2 - radius(i), base - (i + 1) * height, radius(i) * 2 * part, height);
    }
    const head = x + w / 2 - radius(shown) + radius(shown) * 2 * ((done * layers) % 1);
    const top = base - (shown + 1) * height;
    c.fillStyle = "#c9ced6";
    c.fillRect(x, top - 52, w, 8);
    c.fillRect(head - 24, top - 66, 48, 44);
    c.beginPath();
    c.moveTo(head - 12, top - 22);
    c.lineTo(head + 12, top - 22);
    c.lineTo(head + 3, top);
    c.lineTo(head - 3, top);
    c.fill();
    text(lessons[lesson][0], x + 24, y + 38, 20, "#fff", "left", 600);
    c.fillStyle = "rgba(255,255,255,.3)";
    c.fillRect(x + 24, y + h - 24, w - 48, 5);
    c.fillStyle = "#fff";
    c.fillRect(x + 24, y + h - 24, (w - 48) * done, 5);
    c.restore();
  };
  const tutorials = (hover: Region | null) => {
    header("TUTORIELS", "Choisis un tuto comme dans une playlist");
    title("SÉLECTION", 50, 160, 19, soft);
    lessons.forEach(([name, detail], i) => {
      const y = 181 + i * 90;
      box(50, y, 541, 78, 14, i === lesson ? "#efefef" : paper, hover?.id === `cours-${i}` ? "#777" : i === lesson ? "#999" : line, 2.5);
      box(63, y + 12, 94, 54, 9, "#262626");
      c.beginPath();
      c.moveTo(104, y + 30);
      c.lineTo(120, y + 39);
      c.lineTo(104, y + 48);
      c.fillStyle = "#fff";
      c.fill();
      text(name, 172, y + 34, 21, "#111", "left", 600);
      text(detail, 172, y + 60, 17);
    });
    title("LECTURE", 760, 160, 19, soft);
    player(705 + 55, 181, 592, 330);
    box(760, 528, 548, 110, 14, paper, line);
    title(lessons[lesson][0].toUpperCase(), 780, 572, 27);
    text("Un tuto court, à suivre directement sur le plan de travail.", 780, 604, 16, "#333");
  };

  const questions = (hover: Region | null) => {
    header("QUESTIONS", "Pose ta question, écris ou parle");
    const since = asked < 0 ? -1 : time - asked;
    title("TA QUESTION", 53, 160, 19, soft);
    box(53, 181, 593, 78, 12, "#f4f4f4", line);
    const typed = since < 0 ? 0 : Math.floor(Math.max(since - 0.8, 0) * 17);
    if (typed) text(QUESTION.slice(0, typed), 74, 227, 20, "#111");
    else text("Ex. : Comment calibrer l’imprimante 3D ?", 74, 227, 18, "#aaa");
    box(53, 283, 593, 59, 12, ink);
    title("ENVOYER", 350, 320, 24, "#fff", "center");
    box(53, 362, 593, 59, 12, hover?.id === "parler" ? "#eee" : "#fff", since >= 0 && since < 3 ? "#d3222a" : line, 2.5);
    title(since >= 0 && since < 3 ? "J’ÉCOUTE" : "PARLER", 350, 399, 24, ink, "center");
    if (since >= 0 && since < 3)
      for (let i = 0; i < 24; i++) {
        const h = 8 + 34 * Math.abs(Math.sin(i * 0.9 + time * 9) * Math.sin(i * 0.4 + time * 3));
        box(236 + i * 10, 465 - h / 2, 5, h, 2.5, "#d3222a");
      }
    title("RÉPONSE", 760, 160, 19, soft);
    box(760, 181, 592, 380, 14, paper, line);
    const written = Math.floor(Math.max(since - 3.6, 0) * 48);
    if (written) paragraph(ANSWER.slice(0, written), 786, 224, 540, 19, 30);
    else if (since >= 3) for (let i = 0; i < 3; i++) box(790 + i * 22, 214 + 5 * Math.sin(time * 7 - i), 11, 11, 6, "#999");
    if (since > 6.4) player(786, 330, 540, 215);
  };

  const camera = () => {
    // Vignette de la caméra : la main suivie par le projet
    c.save();
    c.beginPath();
    c.roundRect(26, 531, 132, 98, 10);
    c.clip();
    const back = c.createLinearGradient(26, 531, 158, 629);
    back.addColorStop(0, "#3f8fa0");
    back.addColorStop(1, "#33607e");
    c.fillStyle = back;
    c.fillRect(26, 531, 132, 98);
    const x = 66 + (cursor.x / WIDTH) * 52;
    const y = 566 + (cursor.y / HEIGHT) * 26;
    c.strokeStyle = "#d9b49f";
    c.lineCap = "round";
    const limb = (dx: number, dy: number, ex: number, ey: number, width: number) => {
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x + dx, y + dy);
      c.lineTo(x + ex, y + ey);
      c.stroke();
    };
    limb(2, 16, 22, 62, 15);
    limb(0, 8, 2, 18, 22);
    limb(-8, 2, -12, -16, 6);
    limb(-2, 0, -3, -22, 6);
    limb(4, 0, 6, -21, 6);
    limb(9, 4, 14, -14, 6);
    limb(-9, 14, -21, 5, 6);
    c.fillStyle = "rgba(0,0,0,.45)";
    c.fillRect(26, 612, 132, 17);
    text("Gestes actifs", 92, 625, 11, "#fff", "center");
    c.restore();
  };

  const draw = (now: number) => {
    time = now;
    const hover = hovered();
    c.fillStyle = "#fff";
    c.fillRect(0, 0, WIDTH, HEIGHT);
    c.textBaseline = "alphabetic";
    if (page === "accueil") home(hover);
    else {
      if (page === "positionnement") positioning(hover);
      else if (page === "information") information();
      else if (page === "patron") library();
      else if (page === "tutoriels") tutorials(hover);
      else questions(hover);
      c.beginPath();
      c.arc(1362, 608, 25, 0, 7);
      c.fillStyle = hover?.id === "retour" ? "#ddd" : "#fff";
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = "#333";
      c.stroke();
      path("M8 6L4 10l4 4M4 10h10a5 5 0 0 1 0 10H9", 1350, 594, 1.05, "#222", 2.2);
    }
    if (page !== "tutoriels") camera();

    const ripple = (time - pressedAt) / 0.5;
    if (ripple < 1) {
      c.beginPath();
      c.arc(cursor.x, cursor.y, 14 + ripple * 34, 0, 7);
      c.strokeStyle = `rgba(0,0,0,${0.5 * (1 - ripple)})`;
      c.lineWidth = 5;
      c.stroke();
    }
    c.beginPath();
    c.arc(cursor.x, cursor.y, pressed ? 15 : 20, 0, 7);
    c.fillStyle = pressed ? "#d3222a" : "#111";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = "#fff";
    c.stroke();
  };

  return {
    canvas,
    cursor,
    values,
    draw,
    press,
    release,
    /** Déplace la main ; si un curseur est tenu, sa valeur suit. */
    move: (x: number, y: number) => {
      cursor.x = Math.min(Math.max(x, 0), WIDTH);
      cursor.y = Math.min(Math.max(y, 0), HEIGHT);
      slide();
    },
    /** Point à viser pour atteindre un bouton, ou une valeur d’un curseur. */
    find: (id: string, value?: number) => {
      const region = regions().find((r) => r.id === id);
      if (!region) return null;
      if (!region.axis) return { x: region.x + region.w * 0.62, y: region.y + region.h * 0.6 };
      const { min, max } = rigLimits[region.axis];
      return { x: TRACK.x + (((value ?? values[region.axis]) - min) / (max - min)) * TRACK.w, y: region.y + 24 };
    },
    touches: (x: number, y: number) => regions().some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h),
    home: () => go("accueil"),
    page: () => page,
    pressing: () => Boolean(pressed),
  };
}
export type Interface = ReturnType<typeof createInterface>;
