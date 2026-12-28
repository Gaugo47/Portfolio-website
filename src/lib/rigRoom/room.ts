import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Une unité vaut 10 cm. Le rail est à y = 0, contre le mur du fond ; l’image est sur le mur de droite. */
export const FLOOR = -23;
export const WALL = 11;
const BACK = -1.25;
const TOP = 5;
const LEFT = -25;
const FRONT = 43;

/** La pièce : deux murs, un sol, le support en bois du rail, un établi et son imprimante 3D. */
export function createRoom() {
  const group = new THREE.Group();
  const paint = (color: number, roughness = 0.9, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const wall = paint(0x77797c);
  const edge = paint(0xf4f4f3);
  const floor = paint(0xa39e97, 0.75);
  const wood = paint(0xb98f61, 0.7);
  const plank = paint(0xc9a274, 0.65);
  const dark = paint(0x232426, 0.5, 0.2);
  const steel = paint(0xb9bcc0, 0.35, 0.8);
  const white = paint(0xecebe8, 0.6);
  const green = paint(0x5f9a3c, 0.55);
  const blue = paint(0x2f7fc0, 0.55);
  const orange = paint(0xdc5f1c, 0.55);
  const led = new THREE.MeshBasicMaterial({ color: 0x59d07a });

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], x: number, y: number, z: number, cast = true) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[], x: number, y: number, z: number, cast = true) =>
    add(new THREE.BoxGeometry(w, h, d), material, x, y, z, cast);
  const soft = (w: number, h: number, d: number, r: number, material: THREE.Material, x: number, y: number, z: number) =>
    add(new RoundedBoxGeometry(w, h, d, 3, r), material, x, y, z);
  const rod = (r: number, h: number, material: THREE.Material, x: number, y: number, z: number) =>
    add(new THREE.CylinderGeometry(r, r, h, 24), material, x, y, z);

  // Murs et sol coupés net, tranche claire
  const T = 0.7;
  const H = TOP - FLOOR;
  box(WALL - LEFT + T, H, T, [edge, edge, edge, edge, wall, edge], (WALL + LEFT + T) / 2, (TOP + FLOOR) / 2, BACK - T / 2, false);
  box(T, H, FRONT - BACK, [edge, wall, edge, edge, edge, edge], WALL + T / 2, (TOP + FLOOR) / 2, (FRONT + BACK) / 2, false);
  box(WALL - LEFT + T, T, FRONT - BACK + T, [edge, edge, floor, edge, edge, edge], (WALL + LEFT + T) / 2, FLOOR - T / 2, (FRONT + BACK - T) / 2, false);
  box(WALL - LEFT, 0.8, 0.12, white, (WALL + LEFT) / 2, FLOOR + 0.4, BACK + 0.06, false);
  box(0.12, 0.8, FRONT - BACK, white, WALL - 0.06, FLOOR + 0.4, (FRONT + BACK) / 2, false);

  // Claustra en bois qui porte le rail, comme au Créalab
  const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 9.2, 0.42), wood, 27);
  const place = new THREE.Matrix4();
  for (let i = 0; i < 27; i++) slats.setMatrixAt(i, place.makeTranslation(-21.6 + i * 1.08, -3.3, -0.86));
  slats.castShadow = slats.receiveShadow = true;
  group.add(slats);
  box(29.6, 0.7, 0.45, plank, -7.56, 1.55, -0.86);
  box(29.6, 0.7, 0.45, plank, -7.56, -8.1, -0.86);
  box(26.4, 0.9, 0.42, steel, -7.8, 0, -0.45);

  // Établi, imprimante 3D et bobines
  const [bx, bz] = [-7.4, 2.85];
  soft(21.4, 0.55, 7.5, 0.12, plank, bx, FLOOR + 9, bz);
  for (const x of [-10, 10]) for (const z of [-3.1, 3.1]) box(0.45, 8.8, 0.45, dark, bx + x, FLOOR + 4.4, bz + z);
  box(20, 0.35, 6.2, dark, bx, FLOOR + 2.4, bz);
  const top = FLOOR + 9.28;
  const px = -13;
  box(4.6, 0.7, 4.4, dark, px, top + 0.35, bz);
  for (const x of [-2.1, 2.1]) box(0.32, 4.9, 0.32, steel, px + x, top + 2.8, bz - 0.7);
  box(4.52, 0.36, 0.36, dark, px, top + 5.3, bz - 0.7);
  box(4.2, 0.22, 0.26, steel, px, top + 3.1, bz - 0.5);
  soft(0.95, 0.95, 0.7, 0.1, dark, px + 0.5, top + 3.05, bz - 0.12);
  add(new THREE.ConeGeometry(0.16, 0.34, 16), steel, px + 0.5, top + 2.42, bz - 0.12).rotation.x = Math.PI;
  box(3.6, 0.12, 3.6, steel, px, top + 0.9, bz);
  add(new THREE.CylinderGeometry(0.62, 0.95, 1.25, 12), orange, px + 0.2, top + 1.58, bz - 0.1);
  box(0.16, 0.16, 0.05, led, px - 1.8, top + 0.4, bz + 2.22, false);
  const spool = (x: number, y: number, z: number, material: THREE.Material) => {
    add(new THREE.CylinderGeometry(0.72, 0.72, 0.6, 32), material, x, y + 0.42, z);
    for (const dy of [0.09, 0.75]) add(new THREE.CylinderGeometry(0.98, 0.98, 0.1, 32), dark, x, y + dy, z);
  };
  spool(-16.8, top, 1, green);
  spool(-16.8, top + 0.86, 1, blue);
  spool(-16.8, top, 3.6, orange);
  // Pièces du réducteur posées à plat
  add(new THREE.TorusGeometry(0.75, 0.24, 10, 12), blue, 1.6, top + 0.24, 0.5).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 12), green, 2.2, top + 0.11, 2);
  // Bacs de rangement
  [green, white, blue].forEach((material, i) => soft(4.3, 2.5, 3.8, 0.2, material, -13 + i * 5, FLOOR + 3.85, bz));

  // Caméra qui suit les gestes, sous l’image
  soft(0.7, 0.7, 1.7, 0.2, dark, WALL - 0.45, -16.4, 19.6);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), steel, WALL - 0.84, -16.4, 19.6).rotation.z = Math.PI / 2;
  rod(0.07, FLOOR * -1 - 16.8, dark, WALL - 0.2, (FLOOR - 16.8) / 2, 19.6);

  // Tabouret
  const [sx, sz] = [6.5, 6];
  add(new THREE.CylinderGeometry(1.75, 1.75, 0.35, 40), plank, sx, FLOOR + 5.6, sz);
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2;
    const leg = rod(0.13, 5.6, dark, sx + Math.cos(angle) * 1.4, FLOOR + 2.75, sz + Math.sin(angle) * 1.4);
    leg.rotation.set(-Math.sin(angle) * 0.09, 0, Math.cos(angle) * 0.09);
  }

  // Lumière douce du plafond, qui porte les ombres
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.5);
  sun.position.set(-20, 34, 30);
  sun.target.position.set(-4, -14, 17);
  sun.castShadow = true;
  const size = window.innerWidth < 800 ? 1024 : 2048;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 32, bottom: -30, near: 1, far: 110 });
  group.add(sun, sun.target);

  const materials = [wall, edge, floor, wood, plank, dark, steel, white, green, blue, orange, led];
  return {
    group,
    dispose: () => {
      group.traverse((child) => child instanceof THREE.Mesh && child.geometry.dispose());
      slats.dispose();
      sun.dispose();
      for (const material of materials) material.dispose();
    },
  };
}
