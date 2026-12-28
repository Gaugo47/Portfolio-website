import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { assetPath } from "@/lib/assetPath";
import { loadModel } from "@/lib/loadModel";

const UP = new THREE.Vector3(0, 1, 0);

/** Ce que fait une main : montrer un point au loin, toucher un point de la table, ou pendre le long du corps. */
export type HandGoal = { mode: "point" | "work" | "rest"; at: THREE.Vector3 };
type Gesture = { left: HandGoal; right: HandGoal; look: THREE.Vector3; press: number; walk: number; step: number };

/** Un visiteur du Créalab, modélisé dans Blender. */
export async function createPerson() {
  const { scene: root } = await new GLTFLoader().parseAsync(await loadModel(assetPath("/models/personnage.glb")), "");
  const bones: Record<string, THREE.Object3D> = {};
  const meshes: THREE.SkinnedMesh[] = [];
  root.traverse((child) => {
    if ((child as THREE.Bone).isBone) bones[child.name] = child;
    if (child instanceof THREE.SkinnedMesh) {
      child.frustumCulled = false;
      child.castShadow = true;
      meshes.push(child);
      // Quand il se penche, le jean ne doit pas traverser le tee-shirt
      const material = child.material as THREE.MeshStandardMaterial;
      if (material.name === "tee-shirt") Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -100 });
    }
  });
  root.updateMatrixWorld(true);

  // Pose de repos, dans le repère du personnage : orientation de chaque os et direction vers l’os suivant
  const rest: Record<string, { turn: THREE.Quaternion; along: THREE.Vector3; length: number }> = {};
  const next: Record<string, string> = { armL: "foreL", foreL: "handL", armR: "foreR", foreR: "handR", thighL: "shinL", shinL: "footL", thighR: "shinR", shinR: "footR", hips: "spine", spine: "chest", chest: "neck", neck: "head" };
  const spot = (bone: THREE.Object3D) => bone.getWorldPosition(new THREE.Vector3());
  for (const [name, bone] of Object.entries(bones)) {
    const child = bones[next[name]];
    const along = child ? spot(child).sub(spot(bone)) : new THREE.Vector3(0, 1, 0).applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion()));
    rest[name] = { turn: bone.getWorldQuaternion(new THREE.Quaternion()), along: along.clone().normalize(), length: along.length() };
  }

  const body = new THREE.Quaternion();
  const parent = new THREE.Quaternion();
  const swing = new THREE.Quaternion();
  /** Oriente un os pour qu’il pointe dans une direction du monde. */
  const aim = (name: string, direction: THREE.Vector3) => {
    const bone = bones[name];
    const { turn, along } = rest[name];
    bone.parent!.getWorldQuaternion(parent);
    swing.setFromUnitVectors(along.clone().applyQuaternion(body), direction.clone().normalize());
    bone.quaternion.copy(parent.invert().multiply(swing).multiply(body).multiply(turn));
    bone.updateWorldMatrix(false, true);
  };
  const local = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(body);
  const keepFlat = (name: string) => {
    bones[name].parent!.getWorldQuaternion(parent);
    bones[name].quaternion.copy(parent.invert().multiply(body).multiply(rest[name].turn));
  };

  type Side = "L" | "R";
  const LENGTH = 1.72;
  // Chaque main passe d’un geste à l’autre en douceur : on garde la pose de départ, dans le repère du corps
  const hands = {
    L: { mode: "rest", blend: 1, wrist: new THREE.Vector3(), dir: new THREE.Vector3(0, -1, 0), oldWrist: new THREE.Vector3(), oldDir: new THREE.Vector3(0, -1, 0) },
    R: { mode: "rest", blend: 1, wrist: new THREE.Vector3(), dir: new THREE.Vector3(0, -1, 0), oldWrist: new THREE.Vector3(), oldDir: new THREE.Vector3(0, -1, 0) },
  };
  const inverse = new THREE.Quaternion();

  const arm = (side: Side, goal: HandGoal, delta: number, time: number, press: number, stride: number) => {
    const s = side === "L" ? 1 : -1;
    const hand = hands[side];
    const scale = root.scale.x;
    const shoulder = spot(bones[`arm${side}`]);
    const upper = rest[`arm${side}`].length * scale;
    const lower = rest[`fore${side}`].length * scale;
    const wrist = new THREE.Vector3();
    const dir = new THREE.Vector3();
    if (goal.mode === "point") {
      dir.copy(goal.at).sub(shoulder).normalize();
      wrist.copy(shoulder).addScaledVector(dir, (upper + lower) * (0.86 + 0.08 * press));
      dir.addScaledVector(UP, 0.1 - 0.2 * press).normalize();
    } else if (goal.mode === "work") {
      // Le poignet reste au-dessus de la table, du côté de l’épaule
      const back = shoulder.clone().sub(goal.at).setY(0).normalize();
      dir.copy(back).multiplyScalar(-0.72).setY(-0.7).normalize();
      wrist.copy(goal.at).addScaledVector(dir, -LENGTH);
    } else {
      const swing = stride * s;
      wrist.copy(shoulder).add(local(s * 0.1, -0.97, 0.1 + swing * 0.42 + Math.sin(time * 1.5) * 0.005).multiplyScalar((upper + lower) * 0.97));
      dir.copy(local(s * 0.02, -1, 0.12 + swing * 0.3)).normalize();
    }
    if (hand.mode !== goal.mode) {
      hand.mode = goal.mode;
      hand.blend = 0;
      hand.oldWrist.copy(hand.wrist);
      hand.oldDir.copy(hand.dir);
    }
    hand.blend = Math.min(hand.blend + delta / 0.55, 1);
    if (hand.blend < 1) {
      const k = hand.blend * hand.blend * (3 - 2 * hand.blend);
      wrist.lerpVectors(hand.oldWrist.clone().applyQuaternion(body).add(root.position), wrist, k);
      dir.lerpVectors(hand.oldDir.clone().applyQuaternion(body), dir, k).normalize();
    }
    inverse.copy(body).invert();
    hand.wrist.copy(wrist).sub(root.position).applyQuaternion(inverse);
    hand.dir.copy(dir).applyQuaternion(inverse);

    const toward = wrist.clone().sub(shoulder);
    const reach = Math.min(toward.length(), (upper + lower) * 0.995);
    toward.normalize();
    const pole = local(s * 0.55, -1, -0.1);
    pole.addScaledVector(toward, -pole.dot(toward)).normalize();
    const cos = Math.min((upper * upper + reach * reach - lower * lower) / (2 * upper * reach), 1);
    const elbow = shoulder.clone().addScaledVector(toward, upper * cos).addScaledVector(pole, upper * Math.sqrt(1 - cos * cos));
    const end = shoulder.clone().addScaledVector(toward, reach);
    aim(`arm${side}`, elbow.clone().sub(shoulder));
    aim(`fore${side}`, end.clone().sub(elbow));
    aim(`hand${side}`, goal.mode === "work" ? goal.at.clone().sub(end) : dir);
    return { tip: end.addScaledVector(dir, LENGTH), dir };
  };

  let lean = 0;
  let shift = 0;
  const gaze = new THREE.Vector3();
  let seen = false;

  /** `walk` : intensité de la marche, `step` : phase du pas. */
  const update = (time: number, delta: number, { left, right, look, press, walk, step }: Gesture) => {
    root.updateMatrixWorld(true);
    root.getWorldQuaternion(body);
    // Jambes : appui sur une jambe à l’arrêt, pas alternés en marchant
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const swing = Math.sin(step) * sign * walk;
      const bend = Math.max(Math.cos(step) * sign, 0) * walk;
      const still = 1 - walk;
      aim(`thigh${side}`, local(sign * 0.06, -1, still * (sign > 0 ? 0.09 : -0.02) + swing * 0.5 + bend * 0.2));
      aim(`shin${side}`, local(sign * 0.04, -1, still * (sign > 0 ? -0.03 : -0.07) + swing * 0.42 - bend * 0.75));
      keepFlat(`foot${side}`);
    }
    // Buste : il se penche vers ce que les mains touchent
    const busy = left.mode === "work" || right.mode === "work";
    let deep = 0;
    let aside = 0;
    if (busy) {
      const reach = (left.mode === "work" ? left : right).at.clone().sub(root.position).applyQuaternion(inverse.copy(body).invert());
      deep = THREE.MathUtils.clamp(0.16 + (reach.z - 2.2) * 0.11, 0.12, 0.44);
      aside = THREE.MathUtils.clamp(reach.x * 0.05, -0.12, 0.13);
    }
    const ease = 1 - Math.exp(-delta * 5);
    lean += (deep - lean) * ease;
    shift += (aside - shift) * ease;
    const breath = Math.sin(time * 1.5) * 0.006;
    const sway = Math.sin(time * 0.55) * 0.015 * (1 - walk);
    aim("spine", local(sway + shift, 1, 0.02 + breath + lean + walk * 0.04));
    aim("chest", local(sway * 1.6 + shift * 1.5, 1, 0.05 - breath + lean * 1.5 + walk * 0.05));

    arm("R", right, delta, time, press, -Math.sin(step) * walk);
    const tool = arm("L", left, delta, time, press, -Math.sin(step) * walk);

    // Le regard suit la main
    if (!seen) gaze.copy(look);
    seen = true;
    gaze.lerp(look, 1 - Math.exp(-delta * 7));
    const toward = gaze.clone().sub(spot(bones.head)).normalize();
    swing.setFromUnitVectors(local(0, 0, 1), toward);
    const neck = new THREE.Quaternion().slerp(swing, 0.45);
    const head = new THREE.Quaternion().slerp(swing, 0.8);
    for (const [name, amount] of [["neck", neck], ["head", head]] as const) {
      bones[name].parent!.getWorldQuaternion(parent);
      bones[name].quaternion.copy(parent.invert().multiply(amount).multiply(body).multiply(rest[name].turn));
      bones[name].updateWorldMatrix(false, true);
    }
    return tool;
  };

  return {
    root,
    update,
    dispose: () => {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        mesh.skeleton.dispose();
        (mesh.material as THREE.Material).dispose();
      }
    },
  };
}
