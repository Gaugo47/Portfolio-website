// Robot octopode : même géométrie que l’assemblage SolidWorks, avec les rapports d’engrenages réels.
// La coque est redessinée d’après la photo, et la caméra de départ est calée sur elle.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import H from "./octopode.json";
import { pixelRatio } from "../loadModel";
export function create(box, bin, signal) {
  const G = {};
  for (const [k, [o, n, m]] of Object.entries(H.parts)) {
    const g = new THREE.BufferGeometry(),
      a = new Int16Array(bin, o, n * 3),
      pl = (n * 6 + 3) & ~3,
      nl = (n * 3 + 3) & ~3;
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        Float32Array.from(a, (x) => (x / 65535) * 4),
        3,
      ),
    );
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bin, o + pl, n * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, o + pl + nl, m), 1));
    G[k] = g;
  }
  const mat = (c, r = 0.55, m = 0.05) =>
    new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide });
  const K = {
    blue: mat(0x18227a, 0.6),
    shell: mat(0x94101a, 0.8),
    dome: mat(0x111214, 0.4),
    wood: mat(0xcdb48f, 0.8),
    steel: mat(0x9aa0a6, 0.35, 0.6),
    gear: mat(0xf4f4f4, 0.5),
    dark: mat(0x17181a, 0.45),
    red: mat(0xd3222a, 0.45),
    lime: mat(0x9bdc28, 0.5),
    hot: mat(0xd3222a, 0.45),
    ghost: new THREE.MeshStandardMaterial({
      color: 0x888888,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement;
  cv.style.cssText = "display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y";
  cv.setAttribute("aria-hidden", "true");
  box.append(cv);
  const scene = new THREE.Scene(),
    pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 1.3);
  fill.position.set(-7, 2, 1.5);
  scene.add(fill);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 60),
    ctl = new OrbitControls(cam, cv);
  ctl.enableDamping = true;
  ctl.enablePan = false;
  ctl.enableZoom = false;
  ctl.autoRotate = true;
  ctl.autoRotateSpeed = 0.6;
  ctl.maxPolarAngle = 1.75;
  ctl.target.set(0, -0.82, 0);
  cv.addEventListener("pointerdown", () => {
    ctl.autoRotate = false;
  });
  const U = 10,
    { S, C, rc, tooth: TT, Z } = H.meta,
    all = [];
  const put = (parent, k, m, mod) => {
    const o = new THREE.Mesh(G[k], K[m]);
    o.userData = { m, mod };
    all.push(o);
    parent.add(o);
    return o;
  };
  put(scene, "plate", "wood", -1);
  put(scene, "motor", "steel", -1);
  put(scene, "pin", "steel", -1);
  const spin = [],
    legs = [],
    TAU = 2 * Math.PI,
    LV = -0.0915;
  const flat = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 1, 0),
  );
  const side = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(1, 0, 0),
  );
  // phase d'une roue menée pour que ses dents tombent dans les creux de la roue menante
  const mesh = (pi, zi, ci, zj, cj, s) => {
    const d = 0.5 - ((pi - ci) * zi) / TAU;
    return cj + (s * d * TAU) / zj;
  };
  // Le second bloc est tourné de 180° : son moteur tourne en sens opposé, pour que
  // les huit pattes poussent le robot du même côté.
  const half = (mod) => {
    const dir = mod ? -1 : 1;
    const g = new THREE.Group();
    g.rotation.y = mod * Math.PI;
    scene.add(g);
    const P = (x, z) => [x - C[0], z - C[2]];
    const gear = (k, x, z, rate, phi) => {
      const h = new THREE.Group();
      h.applyMatrix4(flat);
      const [a, b] = P(x, z);
      h.position.set(a * U, LV * U, b * U);
      g.add(h);
      const o = put(h, k, "gear", mod);
      spin.push([o, rate, phi - TT[k]]);
      return { x, z, k, phi, rate };
    };
    const A = gear("g6", -0.1047, 0.1217, dir, 0);
    const from = (p, k, x, z) => {
      const t = Math.atan2(x - p.x, z - p.z);
      return gear(k, x, z, (-p.rate * Z[p.k]) / Z[k], mesh(p.phi, Z[p.k], t, Z[k], t + Math.PI, 1));
    };
    const E = from(A, "g4", -0.1335, 0.087),
      D = from(E, "g4", -0.1557, 0.06),
      F = from(A, "g3", -0.088, 0.0854),
      Gg = from(F, "g3", -0.0757, 0.0635),
      Bb = from(A, "g6", -0.0757, 0.1685),
      Cc = from(A, "g8", -0.1557, 0.162);
    const h = new THREE.Group();
    h.applyMatrix4(side);
    h.position.set((-0.0797 - C[0]) * U, -0.0795 * U, 0);
    g.add(h);
    spin.push([put(h, "g2", "dark", mod), 3 * dir, mesh(A.phi, 30, Math.PI / 2, 10, Math.PI, -1) - TT.g2]);
    for (const [n, q, back, ph] of [
      [D, -1, 0.0437, 0],
      [Gg, -1, 0.0522, Math.PI],
      [Cc, 1, 0.0451, Math.PI],
      [Bb, 1, 0.0486, 0],
    ]) {
      const m = new THREE.Group();
      m.position.set((n.x - C[0]) * U, 0, 0);
      m.rotation.y = q > 0 ? Math.PI : 0;
      g.add(m);
      const zz = (z) => (z - C[2]) * U,
        y = S[1] * U,
        r = ((-n.rate * Z[n.k]) / 30) * 1; // vitesse de la roue verticale, repère local de la patte
      const v = put(m, "v6", "gear", mod);
      v.position.set(0, y, zz(back - 0.005));
      const cont = q < 0 ? Math.PI : 0;
      spin.push([v, q < 0 ? r : r, mesh(n.phi, Z[n.k], cont, 30, -Math.PI / 2, 1) - TT.v6]);
      const s = put(m, "support", "lime", mod);
      s.position.set(0, y, zz(0));
      const c = put(m, "crank", mod ? "red" : "dark", mod);
      c.position.set(0, y, zz(0));
      const ex = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, (back - 0.0437 + 0.004) * U, 20),
        K[mod ? "red" : "dark"],
      );
      ex.userData = { m: mod ? "red" : "dark", mod };
      all.push(ex);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(0, y, zz(0.0437 + (back - 0.0437 - 0.004) / 2));
      m.add(ex);
      const b = put(m, "bolt", "steel", mod),
        l = put(m, "leg", mod ? "red" : "dark", mod);
      b.position.z = l.position.z = zz(0);
      legs.push({
        c,
        b,
        l,
        y,
        r,
        ph: ((mod ? [135, 230, 20, 80] : [0, 180, 160, 100])[legs.length % 4] * Math.PI) / 180,
      });
    }
  };
  half(0);
  half(1);
  const pose = (t) => {
    for (const [o, w, p] of spin) o.rotation.z = p + w * t;
    for (const g of legs) {
      const a = g.ph + g.r * t;
      g.c.rotation.z = a;
      const x = rc * U * Math.cos(a),
        y = g.y + rc * U * Math.sin(a);
      g.b.position.x = g.l.position.x = x;
      g.b.position.y = g.l.position.y = y;
      g.l.rotation.z = Math.atan2(-0.091 * U - y, -x);
    }
  };
  // coque simplifiée, dessinée d'après la photo : elle n'est pas dans les fichiers SolidWorks
  const shell = new THREE.Group();
  scene.add(shell);
  const add = (g, m) => {
    const o = new THREE.Mesh(g, K[m]);
    shell.add(o);
    return o;
  };
  const hx = 0.175,
    hz = 0.12,
    y0 = -0.0935,
    y1 = -0.018;
  const wall = () => {
    const w = new THREE.Shape();
    w.moveTo(-hx * U, y0 * U);
    w.lineTo(hx * U, y0 * U);
    w.lineTo(hx * U, y1 * U);
    w.lineTo(-hx * U, y1 * U);
    w.closePath();
    for (const x of [-0.13, -0.05, 0.05, 0.13]) {
      const q = new THREE.Path(),
        a = 0.0185 * U,
        c = x * U,
        b = -0.0525 * U;
      q.moveTo(c - a, (y0 + 0.0005) * U);
      q.lineTo(c - a, b);
      q.absarc(c, b, a, Math.PI, 0, true);
      q.lineTo(c + a, (y0 + 0.0005) * U);
      q.closePath();
      w.holes.push(q);
    }
    return new THREE.ExtrudeGeometry(w, { depth: 0.03, bevelEnabled: false, curveSegments: 20 });
  };
  add(wall(), "shell").position.z = hz * U - 0.03;
  add(wall(), "shell").position.z = -hz * U;
  for (const x of [-1, 1]) {
    const o = add(new THREE.BoxGeometry(0.03, (y1 - y0) * U, 2 * hz * U), "shell");
    o.position.set(x * (hx * U - 0.015), ((y0 + y1) / 2) * U, 0);
  }
  const loft = (L, m, close) => {
    const n = 16,
      P = [],
      I = [],
      ring = 4 * (n + 1);
    for (const [y, a, b, q] of L)
      for (let k = 0; k < 4; k++)
        for (let i = 0; i <= n; i++) {
          const t = ((k + i / n) * Math.PI) / 2,
            cx = (k === 0 || k === 3 ? 1 : -1) * (a - q),
            cz = (k < 2 ? 1 : -1) * (b - q);
          P.push((cx + q * Math.cos(t)) * U, y * U, (cz + q * Math.sin(t)) * U);
        }
    for (let l = 0; l < L.length - 1; l++)
      for (let i = 0; i < ring; i++) {
        const j = (i + 1) % ring,
          A = l * ring;
        I.push(A + i, A + ring + i, A + j, A + j, A + ring + i, A + ring + j);
      }
    if (close) {
      const T = (L.length - 1) * ring;
      for (let i = 1; i < ring - 1; i++) I.push(T, T + i + 1, T + i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  };
  add(
    loft(
      [
        [-0.02, 0.17, 0.115, 0.03],
        [-0.019, 0.186, 0.133, 0.04],
        [-0.008, 0.194, 0.141, 0.045],
        [0.004, 0.191, 0.138, 0.047],
        [0.02, 0.17, 0.116, 0.05],
        [0.037, 0.158, 0.106, 0.05],
        [0.04, 0.15, 0.099, 0.046],
      ],
      "shell",
      true,
    ),
    "shell",
  );
  add(
    loft(
      [
        [0.039, 0.153, 0.101, 0.048],
        [0.0435, 0.152, 0.1, 0.047],
        [0.044, 0.15, 0.098, 0.046],
      ],
      "blue",
      true,
    ),
    "blue",
  );
  for (const [x, z, q] of [
    [-0.112, -0.055, 0.025],
    [-0.112, 0.032, 0.025],
    [-0.062, 0.052, 0.0095],
  ]) {
    const f = add(new THREE.CylinderGeometry(q * U, q * U * 1.04, 0.03, 40), "dome");
    f.position.set(x * U, 0.0453 * U, z * U);
    const d = add(new THREE.SphereGeometry(q * U * 0.8, 36, 16, 0, TAU, 0, Math.PI / 2), "dome");
    d.scale.y = 0.34;
    d.position.set(x * U, 0.0465 * U, z * U);
  }
  for (const z of [-0.0885, 0.0885]) {
    const o = add(new THREE.BoxGeometry(0.34 * U, (y1 - y0) * U * 0.96, 0.004), "dome");
    o.position.set(0, ((y0 + y1) / 2) * U, z * U);
  }
  // caméra calée sur la photo (focale en pixels de la photo)
  const F0 = 1081.37,
    P0 = [660, 841],
    Q0 = new THREE.Quaternion(0.029485574733, -0.409886480828, 0.011104810309, 0.911592209765),
    X0 = new THREE.Vector3(-8.1566, 1.1994, 7.4802);
  let W = 1,
    HH = 1,
    t = 0,
    run = true,
    seen = false,
    last = 0;
  const st = { e: 0, s: 1, tx: 0, ty: 0, lift: 0, move: false, cx: 0.5, cy: 0.5 },
    T1 = new THREE.Vector3(0, -0.75, 0),
    end = { p: new THREE.Vector3(), q: new THREE.Quaternion(), ok: false };
  const size = () => {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    W = w;
    HH = h;
    renderer.setSize(w, h, false);
    end.ok = false;
  };
  const fe = () => HH / 2 / Math.tan(Math.PI / 12);
  const home = () => {
    const room = W > 800 ? W * 0.6 : W * 0.98,
      d = Math.max(7.6, (4.75 * fe()) / room + 1.2);
    end.p.set(-0.55 * d, 0.42 * d - 0.75, 0.72 * d);
    cam.position.copy(end.p);
    cam.lookAt(T1);
    end.q.copy(cam.quaternion);
    end.ok = true;
  };
  const lens = (f, px, py) => {
    const n = 0.1,
      z = 80;
    cam.projectionMatrix.set(
      (2 * f) / W,
      0,
      1 - (2 * px) / W,
      0,
      0,
      (2 * f) / HH,
      (2 * py) / HH - 1,
      0,
      0,
      0,
      -(z + n) / (z - n),
      (-2 * z * n) / (z - n),
      0,
      0,
      -1,
      0,
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  ctl.target.copy(T1);
  ctl.enabled = false;
  ctl.autoRotateSpeed = 0.5;
  const ro = new ResizeObserver(() => {
    size();
    draw(0);
  });
  ro.observe(box);
  size();
  const draw = (dt) => {
    if (!end.ok) home();
    const e = st.e;
    if (st.move && run) t += dt * 1.5;
    else if (!st.move) {
      const k = Math.round(t / TAU) * TAU;
      t += (k - t) * Math.min(1, dt * 6);
    }
    pose(t);
    shell.visible = st.lift < 1;
    shell.position.y = st.lift * 9;
    shell.rotation.z = -st.lift * 0.12;
    const f0 = F0 * st.s,
      px = P0[0] * st.s + st.tx,
      py = P0[1] * st.s + st.ty,
      ex = st.cx * W,
      ey = st.cy * HH;
    if (e >= 1) {
      if (!ctl.enabled) {
        cam.position.copy(end.p);
        ctl.target.copy(T1);
        ctl.enabled = true;
      }
      ctl.update();
      end.p.copy(cam.position);
      end.q.copy(cam.quaternion);
      lens(fe(), ex, ey);
    } else {
      ctl.enabled = false;
      const a = X0.clone().sub(T1),
        b = end.p.clone().sub(T1),
        L = Math.exp(Math.log(a.length()) * (1 - e) + Math.log(b.length()) * e);
      a.normalize().lerp(b.normalize(), e).normalize();
      cam.position.copy(a.multiplyScalar(L)).add(T1);
      cam.quaternion.slerpQuaternions(Q0, end.q, e);
      lens(Math.exp(Math.log(f0) * (1 - e) + Math.log(fe()) * e), px + (ex - px) * e, py + (ey - py) * e);
    }
    cam.updateMatrixWorld();
    renderer.render(scene, cam);
  };
  const tick = (n) => {
    if (!seen) return;
    const dt = Math.min((n - last) / 1000, 0.05);
    last = n;
    if (st.on) draw(dt);
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => {
    const w = seen;
    seen = e.isIntersecting;
    if (seen && !w) {
      last = performance.now();
      requestAnimationFrame(tick);
    }
  });
  io.observe(box);
  signal.addEventListener("abort", () => {
    seen = false;
    ro.disconnect();
    io.disconnect();
    ctl.dispose();
    for (const k in G) G[k].dispose();
    renderer.dispose();
    cv.remove();
  });
  return {
    st,
    run(v) {
      run = v;
    },
    chain(on) {
      for (const o of all) {
        const d = o.userData;
        o.material = !on ? K[d.m] : d.mod === 0 ? (d.m === "gear" ? K.hot : K[d.m]) : d.mod === 1 ? K.ghost : K[d.m];
      }
    },
  };
}
