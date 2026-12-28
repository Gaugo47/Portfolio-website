import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { loadModel, pixelRatio } from "@/lib/loadModel";
import { rigHome } from "@/lib/rigConfig";
import type { RigAxis, RigPose, RigView } from "@/lib/rigConfig";

export type RigViewerHandle = {
  setPose: (pose: RigPose) => void;
  setDemo: (on: boolean) => void;
  setAxis: (axis: RigAxis | null) => void;
  setView: (view: RigView) => void;
  setProjector: (on: boolean) => void;
  resetCamera: () => void;
  dispose: () => void;
};

// Rapports mesurés sur la CAO : couronne à 12 lobes, poulies de 20 et 80 dents.
const REDUCER_RATIO = 12;
const BELT_RATIO = 4;
const RAIL_CENTER = -7.8;

const axisParts: Record<RigAxis, string[]> = {
  rail: ["nema23-1", "raccord-1", "roue", "plaque-1"],
  principal: ["nema23-2", "arbre-1", "disque", "plateau-bas-1", "plateau-haut-1", "couronne-1"],
  profil: ["nema17", "pignon", "conique-1", "conique-2", "conique-sortie-1", "croisillon-1"],
  face: ["nema17", "pignon", "conique-1", "conique-2", "conique-sortie-1", "croisillon-1"],
};
const axisColors: Record<RigAxis, number> = { rail: 0x2f9fe0, principal: 0xdc5f1c, profil: 0x5f8a2c, face: 0x8a5fd0 };

const reducerParts = ["platine-1", "arbre-1", "plateau-bas-1", "disque-1", "disque-2", "couronne-1", "plateau-haut-1"];

// Écartement des pièces, dans le repère de leur groupe : x le long du rail, y vers le haut, z vers l'extérieur.
const shifts: Array<[string, [number, number, number]]> = [
  ["nema23-1", [0, 1.1, -0.6]],
  ["raccord-1", [0, 0.55, -0.6]],
  ["roue", [0, 0, -1.3]],
  ["plaque-1", [0, 0, -0.9]],
  ["profile", [0, 0, -0.45]],
  ["nema23-2", [0, 0, -0.35]],
  ["arbre-1", [0, 0, 0.55]],
  ["plateau-bas-1", [0, 0, 0.95]],
  ["disque-1", [0, 0, 1.35]],
  ["disque-2", [0, 0, 1.7]],
  ["couronne-1", [0, 0, 2.25]],
  ["plateau-haut-1", [0, 0, 2.7]],
  ["flasque-1", [0, 0, 3]],
  ["bras", [0.35, 0, 3.4]],
  ["nema17", [1.1, 0, 3.4]],
  ["pignon", [-0.05, 0, 3.4]],
  ["conique-1", [0.1, 0, 3.4]],
  ["conique-2", [0.1, 0, 3.4]],
  ["conique-sortie-1", [0, 0, 0.45]],
  ["plateau-1", [0, 0, 0.85]],
  ["support", [0.25, 0, 1.2]],
];
const OUTPUT_SHIFT = 3.4;

const views: Record<RigView, { position: [number, number, number]; target: [number, number, number] }> = {
  home: { position: [4.9, 2.7, 6.6], target: [0, 0.2, 1.75] },
  exploded: { position: [11.4, 4.4, 7.4], target: [0, 0.25, 3.2] },
  reducer: { position: [4.3, 1.9, 5.7], target: [0, 0, 2.55] },
};

// Dans la vue du réducteur, chaque rôle a sa couleur : entrée, disques, sortie.
const reducerColors: Array<[string, number]> = [
  ["arbre-1", 0xdc5f1c],
  ["disque", 0xd9a520],
  ["couronne-1", 0x2f9fe0],
];

const matches = (name: string, key: string) => name === key || new RegExp(`^${key}-\\d+$`).test(name);

type Part = {
  object: THREE.Object3D;
  name: string;
  home: THREE.Matrix4;
  shift: THREE.Vector3;
  mesh: THREE.Mesh;
  base: THREE.Material;
  side: number;
};

export async function createRigViewer(
  container: HTMLElement,
  url: string,
  onPose: (pose: RigPose) => void,
): Promise<RigViewerHandle> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;cursor:grab";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(6, 10, 9);
  const rim = new THREE.DirectionalLight(0x7cc8ef, 2);
  rim.position.set(-9, 3, -6);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 32;
  canvas.style.touchAction = "pan-y";

  let goal: { position: THREE.Vector3; target: THREE.Vector3 } | undefined;
  // Comme pour l'autre modèle, la molette ne zoome qu'après un clic, pour laisser la page défiler.
  const grab = () => {
    goal = undefined;
    controls.enableZoom = true;
    canvas.style.cursor = "grabbing";
  };
  const release = () => {
    canvas.style.cursor = "grab";
  };
  const leave = () => {
    controls.enableZoom = false;
    release();
  };
  canvas.addEventListener("pointerdown", grab);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointerleave", leave);

  const gltf = await new GLTFLoader().parseAsync(await loadModel(url), "");
  scene.add(gltf.scene);
  const group = (name: string) => gltf.scene.getObjectByName(name) as THREE.Object3D;
  const carriage = group("chariot");
  const main = group("principal");
  const tilt = group("profil");
  const roll = group("face");
  const tiltHome = tilt.position.clone();

  const parts: Part[] = [];
  gltf.scene.traverse((object) => {
    if (!object.userData.id) return;
    let mesh: THREE.Mesh | undefined;
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) mesh = child;
    });
    if (!mesh) return;
    object.updateMatrix();
    const box = new THREE.Box3().setFromObject(mesh);
    const center = object.parent!.worldToLocal(box.getCenter(new THREE.Vector3()));
    const side = Math.sign(center.x) || 1;
    const shift = new THREE.Vector3(...(shifts.find(([id]) => matches(object.name, id))?.[1] ?? [0, 0, 0]));
    shift.x *= side;
    object.matrixAutoUpdate = false;
    parts.push({ object, name: object.name, home: object.matrix.clone(), shift, mesh, base: mesh.material as THREE.Material, side });
  });

  const ghost = new THREE.MeshStandardMaterial({ color: 0x7d8790, metalness: 0.2, roughness: 0.7, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const tints = Object.fromEntries(
    Object.entries(axisColors).map(([axis, color]) => [axis, new THREE.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.45, side: THREE.DoubleSide })]),
  ) as Record<RigAxis, THREE.MeshStandardMaterial>;

  const reducerTints = reducerColors.map(
    ([id, color]) => [id, new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.5, side: THREE.DoubleSide })] as const,
  );

  // Volume simplifié : le projecteur ne fait pas partie de l'assemblage SolidWorks.
  const projector = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x4a4744, metalness: 0.5, roughness: 0.45 });
  const lens = new THREE.MeshStandardMaterial({ color: 0x0c0d10, metalness: 0.4, roughness: 0.25 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xcfeaff });
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.3, 2.9, 1, 4, 0.09), shell);
  body.position.z = 0.95;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.35, 48), lens);
  barrel.position.set(0.45, -1.55, 0.98);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 48), glow);
  glass.position.set(0.45, -1.735, 0.98);
  const reach = 9;
  const [w, h] = [2.9, 1.65];
  const beamGeometry = new THREE.BufferGeometry();
  const near = [[-0.16, -0.1], [0.16, -0.1], [0.16, 0.1], [-0.16, 0.1]];
  const far = [[-w, -h], [w, -h], [w, h], [-w, h]];
  const vertices = [...near.map(([x, z]) => [x, 0, z]), ...far.map(([x, z]) => [x, -reach, z])].flat();
  beamGeometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  beamGeometry.setAttribute("color", new THREE.Float32BufferAttribute([...Array(4).fill([0.55, 0.82, 1, 0.34]), ...Array(4).fill([0.35, 0.68, 1, 0])].flat(), 4));
  beamGeometry.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
  const beamMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  beam.position.copy(glass.position);
  projector.add(body, barrel, glass, beam);
  projector.visible = false;
  roll.add(projector);

  const target: RigPose = { ...rigHome };
  const pose: RigPose = { ...rigHome };
  let axis: RigAxis | null = null;
  let view: RigView = "home";
  let wantsProjector = false;
  let demo = false;
  let demoTime = 0;
  let sincePose = 0;
  let explode = 0;
  let extra = 0;
  let visible = true;
  let disposed = false;
  let frame = 0;
  let last = performance.now();
  let railX = RAIL_CENTER;
  let framed = false;

  const paint = () => {
    for (const part of parts) {
      const inReducer = reducerParts.includes(part.name);
      part.mesh.visible = view !== "reducer" || inReducer;
      const lit = axis && axisParts[axis].some((id) => matches(part.name, id));
      if (view === "reducer") part.mesh.material = reducerTints.find(([id]) => matches(part.name, id))?.[1] ?? part.base;
      else part.mesh.material = !axis ? part.base : lit ? tints[axis] : ghost;
    }
    projector.visible = wantsProjector && view === "home";
  };

  const cameraFor = () => {
    const { position, target: look } = views[view];
    const fit = Math.min(Math.max(1, 1.5 / camera.aspect), 2) * (wantsProjector && view === "home" ? 1.6 : 1);
    const at = new THREE.Vector3(...look).add(new THREE.Vector3(railX, 0, 0));
    return { target: at, position: new THREE.Vector3(...position).sub(new THREE.Vector3(...look)).multiplyScalar(fit).add(at) };
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!framed) {
      framed = true;
      const start = cameraFor();
      camera.position.copy(start.position);
      controls.target.copy(start.target);
    }
  };

  const spin = new THREE.Matrix4();
  const move = new THREE.Matrix4();
  const rad = THREE.MathUtils.degToRad;
  const zAxis = new THREE.Vector3(0, 0, 1);

  const applyPose = (delta: number) => {
    const ease = 1 - Math.exp(-delta * 5);
    for (const name of Object.keys(pose) as RigAxis[]) pose[name] += (target[name] - pose[name]) * ease;
    explode += ((view === "home" ? 0 : 1) - explode) * ease;
    if (view === "reducer") extra += delta * 0.16;
    else extra += (Math.round(extra / (2 * Math.PI)) * 2 * Math.PI - extra) * ease;

    const turn = rad(pose.principal) + extra;
    const pitch = -rad(pose.profil);
    const yaw = rad(pose.face);
    const nextX = RAIL_CENTER + (pose.rail - 100) / 10;
    carriage.position.x = nextX;
    main.rotation.z = turn;
    tilt.rotation.x = pitch;
    tilt.position.copy(tiltHome);
    tilt.position.z += OUTPUT_SHIFT * explode;
    roll.rotation.z = yaw;

    for (const part of parts) {
      const matrix = part.object.matrix.copy(part.home);
      if (part.name === "arbre-1") {
        matrix.premultiply(spin.makeRotationZ(turn * REDUCER_RATIO));
      } else if (part.name.startsWith("disque")) {
        // Le disque suit l'excentrique sans tourner sur lui-même : ses axes fixes le retiennent.
        const offset = new THREE.Vector3(part.home.elements[12], part.home.elements[13], 0);
        const orbit = offset.clone().applyAxisAngle(zAxis, turn * REDUCER_RATIO).sub(offset);
        matrix.premultiply(move.makeTranslation(orbit.x, orbit.y, 0));
      } else if (/^(conique-\d|pignon)/.test(part.name)) {
        // Différentiel : les deux moteurs dans le même sens inclinent, en sens opposés ils pivotent la platine.
        const gear = pitch - part.side * yaw;
        const angle = part.name.startsWith("pignon") ? gear * BELT_RATIO : gear;
        const { 13: y, 14: z } = part.home.elements;
        matrix.premultiply(move.makeTranslation(0, -y, -z)).premultiply(spin.makeRotationX(angle)).premultiply(move.makeTranslation(0, y, z));
      }
      matrix.premultiply(move.makeTranslation(part.shift.x * explode, part.shift.y * explode, part.shift.z * explode));
      part.object.matrixWorldNeedsUpdate = true;
    }

    // La caméra suit le chariot le long du rail.
    const follow = (nextX - railX) * (1 - Math.exp(-delta * 3));
    railX += follow;
    camera.position.x += follow;
    controls.target.x += follow;
    if (goal) {
      goal.position.x += follow;
      goal.target.x += follow;
    }
  };

  const tick = () => {
    frame = 0;
    if (disposed || !visible) return;
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (demo) {
      demoTime += delta;
      target.rail = 100 + 55 * Math.sin(demoTime * 0.45);
      target.principal = 38 * Math.sin(demoTime * 0.7);
      target.profil = 45 + 38 * Math.sin(demoTime * 0.55 + 0.4);
      target.face = 32 * Math.sin(demoTime * 0.9);
      sincePose += delta;
      if (sincePose > 0.08) {
        sincePose = 0;
        onPose({ ...target });
      }
    }
    applyPose(delta);
    if (goal) {
      const ease = 1 - Math.exp(-delta * 4.5);
      camera.position.lerp(goal.position, ease);
      controls.target.lerp(goal.target, ease);
      if (camera.position.distanceTo(goal.position) < 0.01) goal = undefined;
    }
    controls.update();
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    if (!frame && !disposed) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  container.append(canvas);
  resize();
  paint();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  visibility.observe(container);
  start();

  return {
    setPose: (next) => {
      Object.assign(target, next);
    },
    setDemo: (on) => {
      demo = on;
      if (on) demoTime = 0;
    },
    setAxis: (next) => {
      axis = next;
      paint();
    },
    setView: (next) => {
      view = next;
      paint();
      goal = cameraFor();
    },
    setProjector: (on) => {
      wantsProjector = on;
      paint();
      goal = cameraFor();
    },
    resetCamera: () => {
      goal = cameraFor();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointerdown", grab);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointerleave", leave);
      controls.dispose();
      for (const { mesh, base } of parts) {
        mesh.geometry.dispose();
        base.dispose();
      }
      for (const item of [body, barrel, glass, beam]) item.geometry.dispose();
      for (const material of [ghost, shell, lens, glow, beamMaterial, ...Object.values(tints), ...reducerTints.map(([, material]) => material)]) material.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
