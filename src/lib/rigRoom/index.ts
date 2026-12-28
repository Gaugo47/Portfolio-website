import * as THREE from "three";
import { assetPath } from "@/lib/assetPath";
import { rigLimits, type RigAxis, type RigPose } from "@/lib/rigConfig";
import { createInterface, HEIGHT, WIDTH } from "./interface";
import { createPerson } from "./person";
import { createRoom, FLOOR, WALL } from "./room";
import { createHand } from "./story";

const RATIO = WIDTH / HEIGHT;
const RAIL_CENTER = -7.8;
const { degToRad: rad, radToDeg: deg, clamp } = THREE.MathUtils;

/** Position approchée de l’objectif quand le bras vise le mur. */
const lensAt = (rail: number) => new THREE.Vector3(RAIL_CENTER + (rail - 100) / 10, 0, 3.7);

/** Angles du bras pour que le projecteur regarde un point du mur. */
function aimAt(rail: number, face: number, y: number, z: number): RigPose {
  const direction = new THREE.Vector3(WALL, y, z).sub(lensAt(rail)).normalize();
  const f = rad(face);
  const profil = Math.asin(clamp(direction.z / Math.cos(f), -1, 1));
  // Dans le repère du bras, la direction vaut (sin f, -cos f · cos p) avant la rotation principale
  const principal = Math.atan2(direction.y, direction.x) - Math.atan2(-Math.cos(f) * Math.cos(profil), Math.sin(f));
  return { rail, face, profil: deg(profil), principal: deg(Math.atan2(Math.sin(principal), Math.cos(principal))) };
}
/** Point du mur visé pour des angles donnés. */
function aimedPoint({ rail, principal, profil, face }: RigPose) {
  const [a, p, f] = [rad(principal), rad(profil), rad(face)];
  const x = Math.sin(f) * Math.cos(a) + Math.cos(f) * Math.cos(p) * Math.sin(a);
  const y = Math.sin(f) * Math.sin(a) - Math.cos(f) * Math.cos(p) * Math.cos(a);
  const z = Math.cos(f) * Math.sin(p);
  const lens = lensAt(rail);
  const distance = (WALL - lens.x) / Math.max(x, 0.05);
  return { y: clamp(lens.y + y * distance, -13, -5.5), z: clamp(lens.z + z * distance, 12.5, 14.5) };
}

export type RigRoom = Awaited<ReturnType<typeof createRigRoom>>;

/** La démo : le rail dans une pièce, l’interface projetée au mur et quelqu’un qui s’en sert à la main. */
export async function createRigRoom(still: boolean) {
  const face = new FontFace("Bebas Neue", `url(${assetPath("/fonts/bebas-neue.woff2")})`);
  const [person] = await Promise.all([createPerson(), face.load().then((font) => document.fonts.add(font)).catch(() => undefined)]);

  const group = new THREE.Group();
  const room = createRoom();
  person.root.scale.setScalar(10);
  person.root.position.set(8.6, FLOOR, 30.6);
  person.root.rotation.y = rad(158);
  group.add(room.group, person.root);

  // État visé, et état animé
  const aim = { rail: 100, face: 0, y: -8.6, z: 13.4 };
  const now = { ...aim };
  let speed = 0;
  let light = 1;
  let off = 0;

  const start = aimAt(aim.rail, aim.face, aim.y, aim.z);
  const settle = () => {
    const pose = aimAt(aim.rail, aim.face, aim.y, aim.z);
    for (const axis of Object.keys(pose) as RigAxis[]) ui.values[axis] = Math.round(pose[axis]);
  };
  const send = (pose: RigPose, axis?: RigAxis) => {
    aim.rail = clamp(pose.rail, rigLimits.rail.min, rigLimits.rail.max);
    aim.face = clamp(pose.face, -25, 25);
    // Le rail avance sans perdre l’image ; les rotations, elles, la déplacent sur le mur.
    if (axis && axis !== "rail") Object.assign(aim, aimedPoint({ ...pose, face: aim.face }));
    settle();
  };
  const rounded = Object.fromEntries(Object.entries(start).map(([axis, value]) => [axis, Math.round(value)])) as RigPose;
  const ui = createInterface(getComputedStyle(document.body).fontFamily, rounded, { send, power: () => (off = 2.6) });
  const hand = createHand(ui, still);

  // Image projetée
  const texture = new THREE.CanvasTexture(ui.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const picture = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, transparent: true });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), picture);
  screen.rotation.y = -Math.PI / 2;
  screen.position.x = WALL - 0.04;

  // Faisceau, de l’objectif aux quatre coins de l’image
  const beam = new THREE.BufferGeometry();
  const points = new THREE.Float32BufferAttribute(new Float32Array(15), 3);
  beam.setAttribute("position", points);
  beam.setAttribute("color", new THREE.Float32BufferAttribute([1, 1, 1, 0.26, ...Array(4).fill([1, 1, 1, 0.04]).flat()], 4));
  beam.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const haze = new THREE.MeshBasicMaterial({ color: 0xdcebff, vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const cone = new THREE.Mesh(beam, haze);
  cone.frustumCulled = false;
  // Lumière renvoyée par l’image dans la pièce
  const bounce = new THREE.PointLight(0xe8f0ff, 260, 60, 1.7);
  group.add(screen, cone, bounce);

  let time = 0;
  let drawn = -1;
  const lens = new THREE.Vector3();
  const finger = new THREE.Vector3();
  let press = 0;
  let size = 19;

  const spot = (u: number, v: number, out: THREE.Vector3) => out.set(WALL, now.y + (0.5 - v) * (size / RATIO), now.z + (u - 0.5) * size);

  return {
    group,
    /** Avance d’une image et rend la pose exacte du rail. */
    update: (delta: number): RigPose => {
      time += delta;
      hand.update(delta);
      // Le chariot accélère puis freine, comme avec un vrai moteur
      const gap = aim.rail - now.rail;
      const wished = Math.sign(gap) * Math.min(Math.abs(gap) * 2.2, 46);
      speed += clamp(wished - speed, -delta * 90, delta * 90);
      now.rail = Math.abs(gap) < 0.05 && Math.abs(speed) < 1 ? aim.rail : now.rail + speed * delta;
      const ease = 1 - Math.exp(-delta * 3.2);
      for (const key of ["face", "y", "z"] as const) now[key] += (aim[key] - now[key]) * ease;
      const pose = aimAt(now.rail, now.face, now.y, now.z);

      off = Math.max(off - delta, 0);
      light += ((off > 0 ? 0 : 1) - light) * (1 - Math.exp(-delta * 7));
      if (off > 0 && off < 0.4) ui.home();

      const distance = Math.hypot(WALL - lensAt(now.rail).x, now.y, now.z - 3.7);
      size = clamp(distance * 0.98, 21, 26);
      screen.position.y = now.y;
      screen.position.z = now.z;
      screen.scale.set(size, size / RATIO, 1);
      picture.opacity = light;
      haze.opacity = light;
      bounce.intensity = 260 * light;
      bounce.position.set(WALL - 6, now.y, now.z);

      if (time - drawn > 0.032) {
        drawn = time;
        ui.draw(time);
        texture.needsUpdate = true;
      }
      press += ((ui.pressing() ? 1 : 0) - press) * (1 - Math.exp(-delta * 16));
      person.update(time, spot(ui.cursor.x / WIDTH, ui.cursor.y / HEIGHT, finger), press);
      return pose;
    },
    /** À appeler quand le rail est en place : le faisceau part de l’objectif réel. */
    light: (source: THREE.Object3D, offset: THREE.Vector3) => {
      source.localToWorld(lens.copy(offset));
      const [h, w] = [size / RATIO / 2, size / 2];
      points.setXYZ(0, lens.x, lens.y, lens.z);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => points.setXYZ(i + 1, WALL - 0.05, now.y + b * h, now.z + a * w));
      points.needsUpdate = true;
    },
    /** Point de l’interface touché par un rayon, s’il y en a un. */
    hit: (ray: THREE.Ray) => {
      if (Math.abs(ray.direction.x) < 1e-4) return null;
      const t = (WALL - ray.origin.x) / ray.direction.x;
      if (t < 0) return null;
      const at = ray.at(t, new THREE.Vector3());
      const x = ((at.z - now.z) / size + 0.5) * WIDTH;
      const y = (0.5 - (at.y - now.y) / (size / RATIO)) * HEIGHT;
      return x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT ? { x, y, active: ui.touches(x, y) } : null;
    },
    hand,
    send,
    pose: (): RigPose => ({ ...ui.values }),
    dispose: () => {
      room.dispose();
      person.dispose();
      screen.geometry.dispose();
      beam.dispose();
      picture.dispose();
      haze.dispose();
      texture.dispose();
      bounce.dispose();
    },
  };
}
