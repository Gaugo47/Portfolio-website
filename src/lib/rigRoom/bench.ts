import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { HandGoal } from "./person";
import { FLOOR } from "./room";

export type Task = "cut" | "circuit";

/** Le tapis de découpe, sur la paillasse. Repère local : x vers la droite de la personne, z vers elle. */
export const MAT = new THREE.Vector3(-5, FLOOR + 9.36, 3.3);
export const IMAGE = { w: 9.2, h: 5.98 };
/** Où se tient la personne pour travailler. */
export const STAND = new THREE.Vector3(MAT.x + 2.9, FLOOR, MAT.z + 4.6);
const PX = { w: 1200, h: 780 };
const SCALE = PX.w / IMAGE.w;
const px = (x: number) => (x / IMAGE.w + 0.5) * PX.w;
const py = (z: number) => (z / IMAGE.h + 0.5) * PX.h;

type Point = [x: number, z: number];
const lerp = THREE.MathUtils.lerp;
const smooth = (t: number, from: number, to: number) => THREE.MathUtils.smoothstep(t, from, to);

/** Un chemin que l’on peut parcourir à vitesse constante. */
function route(points: Point[]) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = lengths[lengths.length - 1];
  return (k: number): Point => {
    const d = Math.min(Math.max(k, 0), 1) * total;
    let i = 1;
    while (i < points.length - 1 && lengths[i] < d) i++;
    const part = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return [lerp(points[i - 1][0], points[i][0], part), lerp(points[i - 1][1], points[i][1], part)];
  };
}

// --- Le patron : un tee-shirt, 36 cm de large -----------------------------------------------------------
const CX = 0.35;
const CZ = 1.15;
const half: Point[] = [[0.42, -1.5], [0.78, -1.5], [1.8, -0.95], [1.42, -0.18], [1.02, -0.38], [1.02, 1.55]];
const collar: Point[] = Array.from({ length: 7 }, (_, i) => {
  const angle = Math.PI - (i / 6) * Math.PI;
  return [Math.cos(angle) * 0.42, -1.5 + Math.sin(angle) * 0.36];
});
const shirt: Point[] = [...collar, ...half.slice(1), ...half.slice(1).reverse().map(([x, z]): Point => [-x, z])];
const outline: Point[] = [...shirt, shirt[0]].map(([x, z]) => [x + CX, z + CZ]);
const along = route(outline);

// --- Le circuit : pile, interrupteur, LED, résistance ---------------------------------------------------
const L = -1.5;
const R = 2.3;
const T = -0.35;
const B = 2.45;
const MX = (L + R) / 2;
const MZ = (T + B) / 2;
const wires: Point[][] = [
  [[L, MZ - 0.62], [L, T], [MX - 0.45, T]],
  [[MX + 0.45, T], [R, T], [R, MZ - 0.36]],
  [[R, MZ + 0.36], [R, B], [MX + 0.62, B]],
  [[MX - 0.62, B], [L, B], [L, MZ + 0.62]],
];
const loop = route([[L, MZ], [L, T], [R, T], [R, B], [L, B], [L, MZ]]);
const spots: Array<{ at: Point; from: Point; hand: "left" | "right"; name: string }> = [
  { at: [L, MZ], from: [-3.7, 1.1], hand: "left", name: "PILE 9 V" },
  { at: [MX, T], from: [-3.7, 2.2], hand: "left", name: "INTERRUPTEUR" },
  { at: [R, MZ], from: [4.1, 1.7], hand: "right", name: "LED" },
  { at: [MX, B], from: [4.1, 2.6], hand: "right", name: "470 Ω" },
];
const PLACE = 1.7;
const PLACED = 0.8 + spots.length * PLACE;
const WIRE = 1.5;
const WIRED = PLACED + 0.4 + wires.length * WIRE;
const ON = WIRED + 0.9;

const CUT_FROM = 2.4;
const CUT_TO = 15.5;
const length: Record<Task, number> = { cut: 22, circuit: ON + 6 };

export function createBench(bodyFont: string) {
  const group = new THREE.Group();
  group.position.copy(MAT);
  const paint = (color: number, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mat = paint(0x1f2a2b, 0.9);
  const cloth = paint(0xd9743c, 0.95);
  const kerf = new THREE.MeshBasicMaterial({ color: 0x2a0f05 });
  const dark = paint(0x1c1d20, 0.5);
  const steel = paint(0xd3d6da, 0.3, 0.85);
  const yellow = paint(0xf2b521, 0.5);
  const tan = paint(0xd8b98a, 0.6);
  const copper = paint(0xe08a4a, 0.35, 0.5);
  const red = paint(0xd3222a, 0.45);
  const lamp = new THREE.MeshStandardMaterial({ color: 0xb01820, roughness: 0.25, emissive: 0xff1a1a, emissiveIntensity: 0, transparent: true, opacity: 0.92 });
  const materials: THREE.Material[] = [mat, cloth, kerf, dark, steel, yellow, tan, copper, red, lamp];
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  add(group, new RoundedBoxGeometry(IMAGE.w + 0.3, 0.08, IMAGE.h + 0.25, 2, 0.04), mat, 0, -0.03, 0);

  // --- Découpe : le tissu, la pièce à détacher, le trait déjà coupé, le cutter
  const cutting = new THREE.Group();
  const flat = (shape: THREE.Shape) => new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false, curveSegments: 2 }).rotateX(Math.PI / 2).translate(0, 0.09, 0);
  const trace = <P extends THREE.Path>(path: P, points: Point[]) => {
    points.forEach(([x, z], i) => (i ? path.lineTo(x, z) : path.moveTo(x, z)));
    path.closePath();
    return path;
  };
  const sheet = trace(new THREE.Shape(), [[-2.5, -2.05], [2.5, -2.05], [2.5, 2.05], [-2.5, 2.05]]);
  sheet.holes.push(trace(new THREE.Path(), shirt));
  const rest = add(cutting, flat(sheet), cloth);
  const piece = add(cutting, flat(trace(new THREE.Shape(), shirt)), cloth);
  const seam = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < outline.length; i++) {
    const [a, b] = [outline[i - 1], outline[i]];
    seam.add(new THREE.LineCurve3(new THREE.Vector3(a[0], 0.095, a[1]), new THREE.Vector3(b[0], 0.095, b[1])));
  }
  const cut = add(cutting, new THREE.TubeGeometry(seam as unknown as THREE.Curve<THREE.Vector3>, 260, 0.022, 4), kerf);
  cut.castShadow = false;
  const knife = new THREE.Group();
  add(knife, new THREE.BoxGeometry(0.03, 0.42, 0.12), steel, 0, 0.2, 0);
  add(knife, new RoundedBoxGeometry(0.17, 1.35, 0.26, 2, 0.06), yellow, 0, 1.02, 0);
  add(knife, new THREE.BoxGeometry(0.19, 0.3, 0.12), dark, 0, 0.95, 0);
  cutting.add(knife);

  // --- Circuit : quatre composants, un peu grossis, et leurs fils
  const wiring = new THREE.Group();
  const tray = new THREE.Group();
  for (const [x, z] of [[-3.7, 1.65], [4.1, 2.15]]) add(tray, new RoundedBoxGeometry(1.4, 0.1, 2.3, 2, 0.05), steel, x, 0.02, z);
  const parts = spots.map(() => new THREE.Group());
  add(parts[0], new RoundedBoxGeometry(0.62, 0.42, 1), dark, 0, 0.21, 0.08);
  add(parts[0], new RoundedBoxGeometry(0.64, 0.44, 0.34), copper, 0, 0.21, -0.28);
  for (const x of [-0.15, 0.15]) add(parts[0], new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16), steel, x, 0.24, -0.5).rotation.x = Math.PI / 2;
  add(parts[1], new RoundedBoxGeometry(0.8, 0.24, 0.6, 2, 0.05), dark, 0, 0.12, 0);
  const button = add(parts[1], new THREE.CylinderGeometry(0.19, 0.19, 0.16, 24), red, 0, 0.32, 0);
  add(parts[2], new THREE.CylinderGeometry(0.29, 0.29, 0.1, 28), lamp, 0, 0.1, 0);
  add(parts[2], new THREE.CylinderGeometry(0.23, 0.23, 0.3, 28), lamp, 0, 0.28, 0);
  add(parts[2], new THREE.SphereGeometry(0.23, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), lamp, 0, 0.43, 0);
  add(parts[3], new THREE.CapsuleGeometry(0.15, 0.55, 6, 18), tan, 0, 0.17, 0).rotation.z = Math.PI / 2;
  [yellow, dark, red].forEach((material, i) => {
    add(parts[3], new THREE.CylinderGeometry(0.157, 0.157, 0.07, 18), material, -0.2 + i * 0.17, 0.17, 0).rotation.z = Math.PI / 2;
  });
  add(parts[3], new THREE.CylinderGeometry(0.03, 0.03, 1.3, 8), steel, 0, 0.17, 0).rotation.z = Math.PI / 2;
  wiring.add(tray, ...parts);
  const leads = wires.map((points) => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(points[i - 1][0], 0.1, points[i - 1][1]), new THREE.Vector3(points[i][0], 0.1, points[i][1])));
    return { mesh: add(wiring, new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 60, 0.05, 6), copper), at: route(points) };
  });
  const shine = new THREE.PointLight(0xff3030, 0, 9, 1.6);
  shine.position.set(R, 0.9, MZ);
  wiring.add(shine);
  group.add(cutting, wiring);
  cutting.visible = wiring.visible = false;

  // --- L’image projetée : le noir n’éclaire pas, seuls les traits se voient
  const canvas = document.createElement("canvas");
  canvas.width = PX.w;
  canvas.height = PX.h;
  const c = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const picture = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const image = new THREE.Mesh(new THREE.PlaneGeometry(IMAGE.w, IMAGE.h), picture);
  image.rotation.x = -Math.PI / 2;
  image.position.y = 0.13;
  group.add(image);

  const title = (value: string, x: number, y: number, size: number, color = "#fff", align: CanvasTextAlign = "left") => {
    c.font = `${size}px "Bebas Neue", Impact, sans-serif`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y);
  };
  const stroke = (points: Point[], color: string, width: number, dash: number[] = [], offset = 0) => {
    c.beginPath();
    points.forEach(([x, z], i) => (i ? c.lineTo(px(x), py(z)) : c.moveTo(px(x), py(z))));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = c.lineCap = "round";
    c.setLineDash(dash);
    c.lineDashOffset = offset;
    c.stroke();
    c.setLineDash([]);
  };
  const frame = (name: string, step: string, progress: number) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, PX.w, PX.h);
    c.strokeStyle = "#23333a";
    c.lineWidth = 2;
    c.beginPath();
    for (let x = 60; x < PX.w; x += SCALE / 2) c.moveTo(x, 130), c.lineTo(x, PX.h - 20);
    for (let y = 130; y < PX.h - 10; y += SCALE / 2) c.moveTo(60, y), c.lineTo(PX.w - 60, y);
    c.stroke();
    c.strokeStyle = "#fff";
    c.lineWidth = 5;
    c.strokeRect(14, 14, PX.w - 28, PX.h - 28);
    title(name, 48, 92, 76);
    title(step, PX.w - 48, 66, 44, "#fff", "right");
    c.fillStyle = "#444";
    c.fillRect(PX.w - 408, 84, 360, 10);
    c.fillStyle = "#6fe08a";
    c.fillRect(PX.w - 408, 84, 360 * progress, 10);
  };

  const drawCut = (t: number) => {
    const k = THREE.MathUtils.clamp((t - CUT_FROM) / (CUT_TO - CUT_FROM), 0, 1);
    const done = k >= 1;
    frame("PATRON DE DÉCOUPE", done ? "PIÈCE TERMINÉE" : t < CUT_FROM ? "POSE LE TISSU" : "SUIS LA LIGNE", k);
    if (done) return;
    stroke(outline, "#fff", 7, [24, 15], -t * 14);
    if (t < CUT_FROM) stroke([[CX - 2.5, CZ - 2.05], [CX + 2.5, CZ - 2.05], [CX + 2.5, CZ + 2.05], [CX - 2.5, CZ + 2.05], [CX - 2.5, CZ - 2.05]], "#7fd3ff", 5, [6, 14]);
    // La partie déjà coupée passe au vert
    stroke(Array.from({ length: 121 }, (_, i) => along((i / 120) * k)), "#6fe08a", 9);
    const [x, z] = along(k);
    c.beginPath();
    c.arc(px(x), py(z), 26 + 4 * Math.sin(t * 7), 0, 7);
    c.strokeStyle = "#fff";
    c.lineWidth = 5;
    c.stroke();
    title("DEVANT", px(CX), py(CZ + 0.55), 52, "#ddd", "center");
    title("36 CM", px(CX), py(CZ + 1.42), 34, "#ddd", "center");
    title("1", 100, 230, 60, "#6fe08a");
    title("TEE-SHIRT", 134, 230, 40);
    title("TISSU : 50 × 41 CM", 100, 276, 34, "#bbb");
  };

  const drawCircuit = (t: number) => {
    const on = t > ON;
    const step = on ? "LE COURANT PASSE" : t < PLACED ? "POSE LES COMPOSANTS" : t < WIRED ? "RELIE LES FILS" : "APPUIE SUR LE BOUTON";
    frame("SCHÉMA ÉLECTRIQUE", step, Math.min(t / ON, 1));
    for (const points of wires) stroke(points, on ? "#ffd35c" : "#fff", 7);
    spots.forEach(({ at: [x, z], name }, i) => {
      const next = t < PLACED && Math.floor((t - 0.8) / PLACE) === i;
      const [w, h] = [[84, 150], [130, 100], [96, 100], [170, 66]][i];
      c.strokeStyle = next ? "#6fe08a" : "#fff";
      c.lineWidth = next ? 8 + 3 * Math.sin(t * 8) : 5;
      c.setLineDash(next ? [] : [12, 10]);
      c.strokeRect(px(x) - w / 2, py(z) - h / 2, w, h);
      c.setLineDash([]);
      const [lx, ly, align] = ([
        [px(x) - 62, py(z) + 14, "right"],
        [px(x), py(z) - 66, "center"],
        [px(x) + 70, py(z) + 14, "left"],
        [px(x), py(z) + 84, "center"],
      ] as const)[i];
      title(name, lx, ly, 42, next ? "#6fe08a" : "#fff", align);
    });
    title("+", px(L) + 20, py(MZ) - 88, 46);
    title("–", px(L) + 20, py(MZ) + 108, 46);
    if (!on) return;
    for (let i = 0; i < 16; i++) {
      const [x, z] = loop((i / 16 + t * 0.09) % 1);
      c.beginPath();
      c.arc(px(x), py(z), 11, 0, 7);
      c.fillStyle = "#fff2b8";
      c.fill();
    }
    title("I = 15 MA", px(MX), py(MZ) + 16, 56, "#ffd35c", "center");
  };

  let task: Task = "cut";
  let time = 0;
  let drawn = -1;
  const world = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).add(MAT);
  const work = ([x, z]: Point, y = 0.1): HandGoal => ({ mode: "work", at: world(x, y, z) });
  const REST: HandGoal = { mode: "rest", at: new THREE.Vector3() };
  const show = (mesh: THREE.Mesh, k: number) => mesh.geometry.setDrawRange(0, Math.floor((mesh.geometry.index!.count / 6) * k) * 6);

  const runCut = (t: number) => {
    const k = THREE.MathUtils.clamp((t - CUT_FROM) / (CUT_TO - CUT_FROM), 0, 1);
    show(cut, k);
    // Le tissu glisse sur le tapis, tenu par les deux mains
    const slide = 1 - smooth(t, 0.4, 1.7);
    const lift = smooth(t, 16.4, 17.6) - smooth(t, 20.6, 21.6);
    cutting.position.y = 0;
    rest.position.set(CX - slide * 0.6, slide * 0.9, CZ + slide * 1.3);
    piece.position.copy(rest.position);
    piece.position.y += lift * 2.5;
    piece.position.z += lift * 0.75;
    piece.rotation.x = lift * 0.55;
    piece.rotation.z = lift * 0.32;
    cut.visible = k > 0;
    const [x, z] = along(k);
    knife.visible = t > 2 && t < 16;
    let left: HandGoal;
    let right: HandGoal;
    const hold = (side: number): HandGoal => {
      const at = new THREE.Vector3(side * 1.05, 0.12, 1.3).applyEuler(piece.rotation).add(piece.position);
      return { mode: "work", at: at.add(MAT) };
    };
    if (t < 2) {
      left = work([CX - 1.5 - slide * 0.6, CZ + 1.6 + slide * 1.3], 0.15 + slide * 0.9);
      right = work([CX + 2.1 - slide * 0.6, CZ + 1.6 + slide * 1.3], 0.15 + slide * 0.9);
    } else if (t < 16) {
      right = work([CX + 1.5 - (x - CX) * 0.25, Math.max(CZ - (z - CZ) * 0.3 + 0.4, 1)], 0.14);
      left = work([x, z], 0.09 + (t < CUT_FROM ? (CUT_FROM - t) * 2 : k >= 1 ? (t - CUT_TO) * 2 : 0));
    } else {
      left = hold(-1);
      right = hold(1);
    }
    return { left, right };
  };

  const runCircuit = (t: number) => {
    let left: HandGoal = work([-2.2, 2.7], 0.15);
    let right: HandGoal = work([3.4, 2.6], 0.15);
    spots.forEach(({ at, from, hand }, i) => {
      const s = (t - 0.8 - i * PLACE) / PLACE;
      const k = smooth(s, 0.35, 0.8);
      const [x, z] = [lerp(from[0], at[0], k), lerp(from[1], at[1], k)];
      const y = 0.06 + Math.sin(Math.PI * k) * 0.9 - (k === 1 ? 0.02 : 0);
      parts[i].position.set(x, y, z);
      if (s < 0 || s >= 1) return;
      const goal = work([x, z], y + 0.42 + (s > 0.85 ? (s - 0.85) * 4 : 0));
      if (hand === "left") left = goal;
      else right = goal;
    });
    leads.forEach(({ mesh, at }, i) => {
      const s = (t - PLACED - 0.4 - i * WIRE) / WIRE;
      const k = smooth(s, 0.22, 0.95);
      mesh.visible = k > 0;
      show(mesh, k);
      if (s < 0 || s >= 1) return;
      // Chaque main s’occupe de son côté du circuit
      if (i === 0 || i === 3) left = work(at(k), 0.16);
      else right = work(at(k), 0.16);
    });
    const press = smooth(t, ON - 0.25, ON) - smooth(t, ON + 0.25, ON + 0.5);
    if (t > WIRED && t < ON + 0.7) left = work([MX, T], 0.85 - press * 0.4);
    button.position.y = 0.32 - press * 0.07;
    const lit = smooth(t, ON, ON + 0.15);
    lamp.emissiveIntensity = lit * 2.6;
    shine.intensity = lit * 26;
    if (t > ON + 0.7) {
      left = REST;
      right = REST;
    }
    return { left, right };
  };

  return {
    group,
    start: (next: Task) => {
      task = next;
      time = 0;
      drawn = -1;
      cutting.visible = next === "cut";
      wiring.visible = next === "circuit";
    },
    clear: () => {
      cutting.visible = wiring.visible = false;
    },
    /** Avance le travail ; `done` quand il est fini. */
    update: (delta: number) => {
      time += delta;
      const hands = task === "cut" ? runCut(time) : runCircuit(time);
      if (time - drawn > 0.032) {
        drawn = time;
        if (task === "cut") drawCut(time);
        else drawCircuit(time);
        texture.needsUpdate = true;
      }
      return { ...hands, done: time > length[task] };
    },
    light: (amount: number) => {
      picture.opacity = amount;
      image.visible = amount > 0.01;
    },
    /** Le cutter suit la main qui le tient. */
    hold: (tip: THREE.Vector3, direction: THREE.Vector3) => {
      if (!knife.visible) return;
      const [x, z] = along((time - CUT_FROM) / (CUT_TO - CUT_FROM));
      const [ax, az] = along((time - CUT_FROM + 0.12) / (CUT_TO - CUT_FROM));
      knife.position.copy(tip).sub(MAT);
      const up = direction.clone().negate();
      const ahead = new THREE.Vector3(ax - x, 0, az - z);
      if (ahead.lengthSq() < 1e-6) ahead.set(0, 0, -1);
      const side = new THREE.Vector3().crossVectors(up, ahead).normalize();
      const front = new THREE.Vector3().crossVectors(side, up);
      knife.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, front)), 0.25);
    },
    corners: (): THREE.Vector3[] =>
      ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as Point[]).map(([a, b]) => world((a * IMAGE.w) / 2, 0.13, (b * IMAGE.h) / 2)),
    dispose: () => {
      group.traverse((child) => child instanceof THREE.Mesh && child.geometry.dispose());
      for (const material of [...materials, picture]) material.dispose();
      shine.dispose();
      texture.dispose();
    },
  };
}
