import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { assetPath } from "@/lib/assetPath";
import { loadModel } from "@/lib/loadModel";

const UP = new THREE.Vector3(0, 1, 0);

/** Un visiteur du Créalab, modélisé dans Blender. Son bras gauche vise un point de l’interface. */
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

  const update = (time: number, target: THREE.Vector3, press: number) => {
    root.getWorldQuaternion(body);
    const scale = root.scale.x;
    // Appui sur une jambe, respiration
    aim("thighL", local(0.05, -1, 0.09));
    aim("shinL", local(0.03, -1, -0.03));
    aim("thighR", local(-0.08, -1, -0.02));
    aim("shinR", local(-0.05, -1, -0.07));
    keepFlat("footL");
    keepFlat("footR");
    const breath = Math.sin(time * 1.5) * 0.006;
    const sway = Math.sin(time * 0.55) * 0.015;
    aim("spine", local(sway, 1, 0.02 + breath));
    aim("chest", local(sway * 1.6, 1, 0.05 - breath));

    // Bras droit au repos
    aim("armR", local(-0.2 + sway * 0.5, -1, 0.02 + breath * 3));
    aim("foreR", local(-0.05, -1, 0.26 + breath * 3));

    // Bras gauche tendu vers le point visé : épaule, coude et poignet
    const shoulder = spot(bones.armL);
    const upper = rest.armL.length * scale;
    const lower = rest.foreL.length * scale;
    const toward = target.clone().sub(shoulder).normalize();
    const reach = (upper + lower) * (0.86 + 0.08 * press);
    const pole = local(0.55, -1, -0.1);
    pole.addScaledVector(toward, -pole.dot(toward)).normalize();
    const cos = (upper * upper + reach * reach - lower * lower) / (2 * upper * reach);
    const elbow = shoulder.clone().addScaledVector(toward, upper * cos).addScaledVector(pole, upper * Math.sqrt(Math.max(1 - cos * cos, 0)));
    const wrist = shoulder.clone().addScaledVector(toward, reach);
    aim("armL", elbow.clone().sub(shoulder));
    aim("foreL", wrist.clone().sub(elbow));
    aim("handL", target.clone().sub(wrist).normalize().addScaledVector(UP, 0.1 - 0.2 * press));

    // La tête suit la main du regard
    const look = target.clone().sub(spot(bones.head)).normalize();
    const forward = local(0, 0, 1);
    swing.setFromUnitVectors(forward, look);
    const turn = new THREE.Quaternion().slerp(swing, 0.4);
    for (const name of ["neck", "head"]) {
      bones[name].parent!.getWorldQuaternion(parent);
      const amount = name === "neck" ? turn : new THREE.Quaternion().slerp(swing, 0.8);
      bones[name].quaternion.copy(parent.invert().multiply(amount).multiply(body).multiply(rest[name].turn));
      bones[name].updateWorldMatrix(false, true);
    }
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
