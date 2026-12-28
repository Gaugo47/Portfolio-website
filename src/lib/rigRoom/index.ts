import * as THREE from "three";
import { assetPath } from "@/lib/assetPath";
import { rigLimits, type RigAxis, type RigPose } from "@/lib/rigConfig";
import { createBench, MAT, STAND, type Task } from "./bench";
import { LENS } from "@/lib/rigProjector";
import { createInterface, HEIGHT, WIDTH } from "./interface";
import { createPerson, type HandGoal } from "./person";
import { createRoom, FLOOR, WALL } from "./room";
import { createHand } from "./story";

export type Place = "wall" | Task;

const RATIO = WIDTH / HEIGHT;
const RAIL_CENTER = -7.8;
const X = new THREE.Vector3(1, 0, 0);
const Z = new THREE.Vector3(0, 0, 1);
const { degToRad: rad, radToDeg: deg, clamp } = THREE.MathUtils;

/** Objectif, mesuré depuis l’axe d’inclinaison du projecteur. */
const PIVOT = new THREE.Vector3(0, 0, 2.71);
const lensAt = ({ rail, principal, profil, face }: RigPose) =>
  LENS.clone()
    .applyAxisAngle(Z, rad(face))
    .applyAxisAngle(X, -rad(profil))
    .add(PIVOT)
    .applyAxisAngle(Z, rad(principal))
    .add(new THREE.Vector3(RAIL_CENTER + (rail - 100) / 10, 0, 0));

/**
 * Angles du bras pour viser un point. Au mur, les trois rotations gardent le projecteur d’aplomb :
 * sa largeur reste horizontale, donc l’image sort droite. Au-dessus de la table, il regarde vers le bas.
 */
function aimAt(rail: number, target: THREE.Vector3, onWall: boolean): RigPose {
  let pose: RigPose = onWall ? { rail, principal: -20, profil: 75, face: 50 } : { rail, principal: 0, profil: 0, face: 0 };
  // L’objectif n’est pas sur l’axe : quelques passages suffisent pour tomber juste
  for (let i = 0; i < 6; i++) {
    const d = target.clone().sub(lensAt(pose)).normalize();
    if (!onWall) {
      pose = { rail, face: 0, profil: deg(Math.asin(d.z)), principal: deg(Math.atan2(d.x, -d.y)) };
      continue;
    }
    const top = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize();
    const width = new THREE.Vector3().crossVectors(top, d);
    const p = Math.acos(clamp(top.z, -1, 1));
    const a = Math.atan2(-top.x, top.y);
    width.applyAxisAngle(Z, -a).applyAxisAngle(X, p);
    pose = { rail, principal: deg(a), profil: deg(p), face: deg(Math.atan2(width.y, width.x)) };
  }
  return pose;
}
/** Point du mur visé pour des angles donnés. */
function aimedPoint(pose: RigPose) {
  const lens = lensAt(pose);
  const d = new THREE.Vector3(0, -1, 0).applyAxisAngle(Z, rad(pose.face)).applyAxisAngle(X, -rad(pose.profil)).applyAxisAngle(Z, rad(pose.principal));
  lens.addScaledVector(d, (WALL - lens.x) / Math.max(d.x, 0.05));
  return { y: clamp(lens.y, -11.5, -6.5), z: clamp(lens.z, 18, 21.5) };
}

export type RigRoom = Awaited<ReturnType<typeof createRigRoom>>;

/** La démo : le rail dans une pièce, l’interface projetée au mur et quelqu’un qui s’en sert à la main. */
export async function createRigRoom(still: boolean, onPlace: (place: Place) => void) {
  const face = new FontFace("Bebas Neue", `url(${assetPath("/fonts/bebas-neue.woff2")})`);
  const [person] = await Promise.all([createPerson(), face.load().then((font) => document.fonts.add(font)).catch(() => undefined)]);

  const group = new THREE.Group();
  const room = createRoom();
  person.root.scale.setScalar(10);
  const font = getComputedStyle(document.body).fontFamily;
  const bench = createBench(font);
  const facing = { wall: { at: new THREE.Vector3(WALL - 6.4, FLOOR, 36.4), yaw: rad(158) }, bench: { at: STAND, yaw: Math.PI } };
  person.root.position.copy(facing.wall.at);
  person.root.rotation.y = facing.wall.yaw;
  group.add(room.group, person.root, bench.group);
  bench.light(0);

  // État visé, et état animé
  const aim = { rail: 100 };
  const wall = new THREE.Vector3(WALL, -8.8, 19.6);
  const now = { ...aim, target: wall.clone() };
  // Où l’on travaille : `place` est demandé, `here` est l’endroit où l’image est affichée
  let place: Place = "wall";
  let here: Place = "wall";
  let chosen = false;
  let walk = 0;
  let step = 0;
  let speed = 0;
  let light = 1;
  let off = 0;

  const start = aimAt(aim.rail, wall, true);
  const shown = { ...start };
  const settle = () => {
    const pose = aimAt(aim.rail, place === "wall" ? wall : MAT, place === "wall");
    for (const axis of Object.keys(pose) as RigAxis[]) ui.values[axis] = Math.round(pose[axis]);
  };
  const send = (pose: RigPose, axis?: RigAxis) => {
    if (place !== "wall") {
      // Au-dessus de la paillasse, le chariot reste là où l’image peut couvrir le tapis
      aim.rail = clamp(pose.rail, 85, 165);
      return settle();
    }
    aim.rail = clamp(pose.rail, rigLimits.rail.min, rigLimits.rail.max);
    // Le rail avance sans perdre l’image ; les rotations, elles, la déplacent sur le mur.
    if (axis && axis !== "rail") {
      const { y, z } = aimedPoint({ ...aimAt(aim.rail, wall, true), [axis]: pose[axis] });
      wall.set(WALL, y, z);
    }
    settle();
  };
  const rounded = Object.fromEntries(Object.entries(start).map(([axis, value]) => [axis, Math.round(value)])) as RigPose;
  const ui = createInterface(font, rounded, { send, power: () => (off = 2.6) });
  const hand = createHand(ui, still, () => go("cut"));

  const go = (next: Place) => {
    if (next === place) return;
    place = next;
    aim.rail = next === "wall" ? 100 : 124;
    settle();
    onPlace(next);
  };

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
  beam.setAttribute("color", new THREE.Float32BufferAttribute([1, 1, 1, 0.18, ...Array(4).fill([1, 1, 1, 0.04]).flat()], 4));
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

  const spot = (u: number, v: number, out: THREE.Vector3) => out.set(WALL, now.target.y + (0.5 - v) * (size / RATIO), now.target.z + (u - 0.5) * size);
  const idle: HandGoal = { mode: "rest", at: new THREE.Vector3() };
  const ahead = new THREE.Vector3();

  /** Va jusqu’à l’endroit demandé, puis se tourne vers son travail. Vrai une fois arrivé. */
  const travel = (delta: number) => {
    const { at, yaw } = facing[place === "wall" ? "wall" : "bench"];
    const { position, rotation } = person.root;
    ahead.copy(at).sub(position).setY(0);
    const left = ahead.length();
    const pace = Math.min(13, left * 3.2 + 1.5);
    const wished = left > 0.05 ? 1 : 0;
    walk += ((left > 1.2 ? 1 : 0) - walk) * (1 - Math.exp(-delta * 7));
    if (wished) {
      position.addScaledVector(ahead.normalize(), Math.min(pace * delta, left));
      step += (pace * delta) / 2.1;
    }
    const heading = left > 2.5 ? Math.atan2(ahead.x, ahead.z) : yaw;
    const turn = Math.atan2(Math.sin(heading - rotation.y), Math.cos(heading - rotation.y));
    rotation.y += turn * (1 - Math.exp(-delta * 7));
    position.y = FLOOR + Math.abs(Math.sin(step)) * 0.22 * walk;
    return left < 0.3 && Math.abs(turn) < 0.12;
  };

  return {
    group,
    /** Avance d’une image et rend la pose exacte du rail. */
    update: (delta: number): RigPose => {
      time += delta;
      const arrived = travel(delta);
      // Le chariot accélère puis freine, comme avec un vrai moteur
      const gap = aim.rail - now.rail;
      const wished = Math.sign(gap) * Math.min(Math.abs(gap) * 2.2, 46);
      speed += clamp(wished - speed, -delta * 90, delta * 90);
      now.rail = Math.abs(gap) < 0.05 && Math.abs(speed) < 1 ? aim.rail : now.rail + speed * delta;
      const goal = wall;
      const ease = 1 - Math.exp(-delta * 3.2);
      now.target.lerp(goal, ease);
      const exact = aimAt(now.rail, place === "wall" ? now.target : MAT, place === "wall");
      const follow = 1 - Math.exp(-delta * (here === place ? 14 : 3.4));
      for (const axis of ["principal", "profil", "face"] as const) shown[axis] += (exact[axis] - shown[axis]) * follow;
      shown.rail = now.rail;
      const settled = Math.abs(shown.profil - exact.profil) + Math.abs(shown.face - exact.face) < 1.5;

      // L’image s’éteint pendant le trajet et se rallume une fois tout en place
      off = Math.max(off - delta, 0);
      const moving = here !== place;
      if (moving && light < 0.02 && arrived && settled && Math.abs(gap) < 1) {
        here = place;
        if (here === "wall") bench.clear();
        else bench.start(here);
      }
      light += ((off > 0 || moving ? 0 : 1) - light) * (1 - Math.exp(-delta * 7));
      if (off > 0 && off < 0.4) ui.home();

      const onWall = here === "wall";
      size = clamp(Math.hypot(WALL - RAIL_CENTER - (now.rail - 100) / 10, wall.y, wall.z - 4) * 0.9, 20, 26);
      if (onWall) {
        if (!moving) hand.update(delta);
        screen.position.y = moving ? wall.y : now.target.y;
        screen.position.z = moving ? wall.z : now.target.z;
        screen.scale.set(size, size / RATIO, 1);
        bounce.position.set(WALL - 6, screen.position.y, screen.position.z);
        if (time - drawn > 0.032) {
          drawn = time;
          ui.draw(time);
          texture.needsUpdate = true;
        }
      } else bounce.position.set(MAT.x, MAT.y + 5, MAT.z);
      screen.visible = onWall;
      picture.opacity = light;
      haze.opacity = light * (onWall ? 1 : 0.6);
      bounce.intensity = (onWall ? 260 : 45) * light;
      bench.light(onWall ? 0 : light);
      press += ((ui.pressing() ? 1 : 0) - press) * (1 - Math.exp(-delta * 16));

      let [left, right] = [idle, idle];
      if (moving) finger.copy(person.root.position).add(ahead.set(Math.sin(person.root.rotation.y) * 20, 15, Math.cos(person.root.rotation.y) * 20));
      else if (here === "wall") {
        spot(ui.cursor.x / WIDTH, ui.cursor.y / HEIGHT, finger);
        left = { mode: "point", at: finger };
      } else {
        const task = bench.update(delta);
        ({ left, right } = task);
        if (left.mode === "work") finger.copy(left.at);
        else finger.copy(MAT);
        if (task.done) {
          // Choisi par le visiteur : on recommence. Sinon, l’histoire continue ailleurs.
          if (chosen || still) bench.start(here);
          else if (here === "cut") {
            // Même endroit, autre travail : l’image s’éteint puis se rallume
            go("circuit");
          } else go("wall");
        }
      }
      const { tip, dir } = person.update(time, delta, { left, right, look: finger, press: onWall ? press : 0, walk, step });
      if (!onWall) bench.hold(left.mode === "work" ? left.at : tip, dir);
      return { ...shown };
    },
    /** À appeler quand le rail est en place : le faisceau part de l’objectif réel. */
    light: (source: THREE.Object3D, offset: THREE.Vector3) => {
      source.localToWorld(lens.copy(offset));
      points.setXYZ(0, lens.x, lens.y, lens.z);
      if (here === "wall") {
        const [h, w] = [size / RATIO / 2, size / 2];
        const { y, z } = screen.position;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => points.setXYZ(i + 1, WALL - 0.05, y + b * h, z + a * w));
      } else bench.corners().forEach(({ x, y, z }, i) => points.setXYZ(i + 1, x, y, z));
      points.needsUpdate = true;
    },
    /** Point de l’interface touché par un rayon, s’il y en a un. */
    hit: (ray: THREE.Ray) => {
      if (here !== "wall" || place !== "wall" || Math.abs(ray.direction.x) < 1e-4) return null;
      const t = (WALL - ray.origin.x) / ray.direction.x;
      if (t < 0) return null;
      const at = ray.at(t, new THREE.Vector3());
      const x = ((at.z - now.target.z) / size + 0.5) * WIDTH;
      const y = (0.5 - (at.y - now.target.y) / (size / RATIO)) * HEIGHT;
      return x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT ? { x, y, active: ui.touches(x, y) } : null;
    },
    /** Endroit choisi par le visiteur : la démo y reste. */
    setPlace: (next: Place) => {
      chosen = next !== "wall";
      go(next);
    },
    place: () => place,
    hand,
    send,
    pose: (): RigPose => ({ ...ui.values }),
    dispose: () => {
      room.dispose();
      bench.dispose();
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
