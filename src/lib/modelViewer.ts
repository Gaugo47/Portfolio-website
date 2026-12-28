import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { loadModel, pixelRatio } from "@/lib/loadModel";

/** Pièces mises en couleur : ma part, ou celles qui viennent d'une inspiration. */
export type HighlightMode = "none" | "mine" | "origins" | "racer" | "tigre";

type Part = {
  origin?: "racer" | "tigre";
  object: THREE.Object3D;
  home: THREE.Vector3;
  shift: THREE.Vector3;
  mine: boolean;
  spin?: { axis: THREE.Vector3; pivot: THREE.Vector3; turn: THREE.Quaternion };
  meshes: Array<{ mesh: THREE.Mesh; base: THREE.Material }>;
};

export type ModelViewerHandle = {
  setExplode: (value: number) => void;
  setHighlight: (mode: HighlightMode) => void;
  focus: (mode: HighlightMode) => void;
  setSpin: (on: boolean) => void;
  resetView: () => void;
  dispose: () => void;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  renderer: THREE.WebGLRenderer;
};

const HOME_POSITION = new THREE.Vector3(11.6, 5.6, 16);
// La vue éclatée est plus grande : la caméra recule et monte un peu en même temps.
const EXPLODE_ZOOM = 0.3;
const EXPLODE_LIFT = 0.9;
const HOME_TARGET = new THREE.Vector3(0, -0.1, -0.2);

// Cadrage rapproché quand on choisit une inspiration.
const COCKPIT_POSITION = new THREE.Vector3(9.2, 4.4, 12.4);
const COCKPIT_TARGET = new THREE.Vector3(0.6, 0.1, 3.4);

function partOrigin(name: string): Part["origin"] {
  if (/^(Aile|Hélice)/.test(name)) return "racer";
  if (/^(Cockpit|Vitre|Siège|Tableau)/.test(name)) return "tigre";
  return undefined;
}

// Écartement de chaque pièce dans la vue éclatée, en mètres.
function explodeShift(name: string, center: THREE.Vector3) {
  const side = Math.sign(center.x) || 1;
  const nose = center.z > 2 ? 2.4 : 0;
  if (name.startsWith("Rotor")) return new THREE.Vector3(0, 3.6, 0);
  if (name.startsWith("Axe")) return new THREE.Vector3(0, 2.6, 0);
  if (name.startsWith("Vitre avant")) return new THREE.Vector3(0, 1.9, 3.6);
  if (name.startsWith("Vitre")) return new THREE.Vector3(0, 2.3, 2.4);
  if (name.startsWith("Cockpit")) return new THREE.Vector3(0, 0, 2.4);
  if (name.startsWith("Siège") || name.startsWith("Tableau")) return new THREE.Vector3(0, 1.1, 2.4);
  if (name.startsWith("Aile")) return new THREE.Vector3(side * 1.5, 0, 0);
  if (name.startsWith("Hélice")) return new THREE.Vector3(side * 1.5, 0, 1.3);
  if (name.startsWith("Emport")) return new THREE.Vector3(side * 1.5, -0.8, 0);
  if (name.startsWith("Queue")) return new THREE.Vector3(0, 0, -1.8);
  if (name.startsWith("Stabilisateur")) return new THREE.Vector3(0, 0, -3);
  if (name.startsWith("Pneu")) return new THREE.Vector3(side * 0.6, -1.1, nose);
  if (name.startsWith("Jante")) return new THREE.Vector3(side * 0.2, -1.1, nose);
  if (name.startsWith("Train")) return new THREE.Vector3(0, -0.7, nose);
  return new THREE.Vector3();
}

export async function createModelViewer(container: HTMLElement, url: string): Promise<ModelViewerHandle> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;cursor:grab";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(9, 14, 10);
  const rim = new THREE.DirectionalLight(0x7cc8ef, 2.2);
  rim.position.set(-12, 5, -14);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minDistance = 5;
  controls.maxDistance = 60;
  let goal: { position: THREE.Vector3; target: THREE.Vector3 } | undefined;
  // Le doigt fait tourner le modèle à l'horizontale, et la page défile à la verticale.
  canvas.style.touchAction = "pan-y";
  // La molette ne zoome qu'après un clic sur le modèle, pour ne pas bloquer le défilement.
  const enableZoom = () => {
    goal = undefined;
    controls.enableZoom = true;
    canvas.style.cursor = "grabbing";
  };
  const release = () => {
    canvas.style.cursor = "grab";
  };
  const disableZoom = () => {
    controls.enableZoom = false;
    release();
  };
  canvas.addEventListener("pointerdown", enableZoom);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointerleave", disableZoom);

  const gltf = await new GLTFLoader().parseAsync(await loadModel(url), "");
  scene.add(gltf.scene);

  const tint = (color: number) => ({
    solid: new THREE.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.45, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.5, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  });
  const tints = { mine: tint(0x2f9fe0), racer: tint(0xdc5f1c), tigre: tint(0x55702a) };
  const other = new THREE.MeshStandardMaterial({ color: 0x7d8790, metalness: 0.2, roughness: 0.7, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });

  const parts: Part[] = gltf.scene.children.map((object) => {
    const meshes: Part["meshes"] = [];
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const base = child.material as THREE.Material;
        if (base.transparent) base.depthWrite = false;
        meshes.push({ mesh: child, base });
      }
    });
    const name = String(object.userData.name ?? object.name).replace(/_/g, " ");
    const center = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
    const axis = name.startsWith("Rotor")
      ? new THREE.Vector3(0, 1, 0)
      : name.startsWith("Hélice") ? new THREE.Vector3(0, 0, Math.sign(center.x)) : undefined;
    return {
      object,
      home: object.position.clone(),
      shift: explodeShift(name, center),
      mine: object.userData.moi === 1,
      origin: partOrigin(name),
      spin: axis && { axis, pivot: center, turn: new THREE.Quaternion() },
      meshes,
    };
  });

  const step = new THREE.Quaternion();
  const offset = new THREE.Vector3();
  let explode = 0;
  let explodeTarget = 0;
  let spin = false;
  let speed = 0;
  let visible = true;
  let frame = 0;
  let disposed = false;
  let last = performance.now();

  const fitScale = () => Math.min(Math.max(1, 1.6 / camera.aspect), 2.2);

  const resetView = () => {
    goal = undefined;
    const fit = fitScale() * (1 + EXPLODE_ZOOM * explode);
    controls.target.copy(HOME_TARGET);
    controls.target.y += EXPLODE_LIFT * explode;
    camera.position.copy(HOME_POSITION).sub(HOME_TARGET).multiplyScalar(fit).add(controls.target);
    controls.update();
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    const first = camera.aspect === 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (first) resetView();
  };

  const tick = () => {
    frame = 0;
    if (disposed || !visible) return;
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    const before = explode;
    explode += (explodeTarget - explode) * Math.min(1, delta * 7);
    offset.copy(camera.position).sub(controls.target);
    offset.multiplyScalar((1 + EXPLODE_ZOOM * explode) / (1 + EXPLODE_ZOOM * before));
    controls.target.y += EXPLODE_LIFT * (explode - before);
    camera.position.copy(controls.target).add(offset);
    if (goal) {
      const ease = Math.min(1, delta * 4.5);
      camera.position.lerp(goal.position, ease);
      controls.target.lerp(goal.target, ease);
      if (camera.position.distanceTo(goal.position) < 0.02) goal = undefined;
    }
    speed += ((spin ? 9 : 0) - speed) * Math.min(1, delta * 1.6);
    for (const part of parts) {
      part.object.position.copy(part.home);
      if (part.spin) {
        // Rotation autour de l'axe réel de l'hélice, pas de l'origine de la pièce.
        if (speed > 0.01) {
          step.setFromAxisAngle(part.spin.axis, speed * delta);
          part.spin.turn.premultiply(step);
          part.object.quaternion.premultiply(step);
        }
        part.object.position.sub(part.spin.pivot).applyQuaternion(part.spin.turn).add(part.spin.pivot);
      }
      part.object.position.addScaledVector(part.shift, explode);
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
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  visibility.observe(container);
  start();

  return {
    camera,
    controls,
    renderer,
    setExplode: (value) => {
      goal = undefined;
      explodeTarget = value;
    },
    setHighlight: (mode) => {
      for (const part of parts) {
        const key = mode === "mine" ? (part.mine ? "mine" : undefined) : part.origin;
        const chosen = mode !== "none" && key && (mode === "mine" || mode === "origins" || mode === key) ? tints[key] : undefined;
        for (const { mesh, base } of part.meshes) {
          if (chosen) mesh.material = base.transparent ? chosen.glass : chosen.solid;
          else mesh.material = mode === "none" || mode === "origins" ? base : other;
        }
      }
    },
    focus: (mode) => {
      const close = mode === "tigre";
      const fit = fitScale();
      const target = (close ? COCKPIT_TARGET : HOME_TARGET).clone();
      const position = (close ? COCKPIT_POSITION : HOME_POSITION).clone().sub(target).multiplyScalar(fit).add(target);
      goal = { position, target };
    },
    setSpin: (on) => {
      spin = on;
    },
    resetView,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointerdown", enableZoom);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointerleave", disableZoom);
      controls.dispose();
      for (const part of parts) for (const { mesh, base } of part.meshes) { mesh.geometry.dispose(); base.dispose(); }
      for (const { solid, glass } of Object.values(tints)) {
        solid.dispose();
        glass.dispose();
      }
      other.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
