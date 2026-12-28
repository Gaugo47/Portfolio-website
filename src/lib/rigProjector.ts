import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Centre de la lentille, dans le repère de la platine qui porte le projecteur. */
export const LENS = new THREE.Vector3(0.45, -1.69, 0.98);

/**
 * Projecteur dessiné d’après les photos de la version 2 : il ne fait pas partie de l’assemblage SolidWorks.
 * L’avant, avec l’objectif, regarde vers -y.
 */
export function createProjector() {
  const group = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x8b8580, metalness: 0.55, roughness: 0.42 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141416, metalness: 0.35, roughness: 0.4 });
  const ring = new THREE.MeshStandardMaterial({ color: 0x6d6a68, metalness: 0.9, roughness: 0.25 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xdff1ff });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  add(new RoundedBoxGeometry(2.3, 2.42, 1, 4, 0.1), shell, 0, 0.24, 0.98);
  add(new RoundedBoxGeometry(2.36, 0.5, 1.05, 4, 0.12), black, 0, -1.13, 0.98);
  add(new THREE.CylinderGeometry(0.45, 0.45, 0.24, 56), black, LENS.x, -1.45, LENS.z);
  add(new THREE.TorusGeometry(0.4, 0.045, 12, 56), ring, LENS.x, -1.57, LENS.z).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.34, 0.38, 0.14, 56), black, LENS.x, -1.6, LENS.z);
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 48), glow, LENS.x, -1.68, LENS.z);
  add(new THREE.BoxGeometry(0.7, 0.72, 0.03), black, -0.5, -0.2, 1.48);
  add(new THREE.BoxGeometry(1.7, 0.03, 0.6), black, 0, 1.455, 0.98);

  // Grilles d’aération, sur les deux côtés
  const slat = new THREE.BoxGeometry(0.03, 0.34, 0.045);
  const slats = new THREE.InstancedMesh(slat, black, 2 * 4 * 7);
  const place = new THREE.Matrix4();
  let index = 0;
  for (const x of [-1.15, 1.15])
    for (let column = 0; column < 4; column++)
      for (let row = 0; row < 7; row++) slats.setMatrixAt(index++, place.makeTranslation(x, -0.45 + column * 0.42, 0.71 + row * 0.09));
  group.add(slats);

  return {
    group,
    dispose: () => {
      group.traverse((child) => child instanceof THREE.Mesh && child.geometry.dispose());
      slats.dispose();
      for (const material of [shell, black, ring, glow]) material.dispose();
    },
  };
}
