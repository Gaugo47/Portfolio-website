import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import type { MultiLineString } from "geojson";
import { reducedMotion } from "./dom";
import world from "./land.json";

type Point = [number, number];
const land = world.land as Point[];
const coast = world.coast as MultiLineString;

const cities: Record<string, Point> = {
  Meaux: [2.89, 48.96],
  Nantes: [-1.55, 47.22],
  Bangkok: [100.5, 13.76],
  Paris: [2.35, 48.86],
};
const trips = (
  [
    ["Meaux", "Nantes", 3.6],
    ["Nantes", "Bangkok", 1],
    ["Bangkok", "Paris", 1],
  ] as const
).map(([from, to, zoom]) => ({ from, to, zoom, at: geoInterpolate(cities[from], cities[to]) }));

const FLIGHT = 1600;

/** Globe en points : il tourne vers le trajet dont on lit le texte. */
export function createGlobe(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const c = canvas.getContext("2d")!;
  const calm = reducedMotion();
  const font = getComputedStyle(document.body).fontFamily;
  const projection = geoOrthographic().clipAngle(90);
  const path = geoPath(projection, c);
  const grid = geoGraticule10();
  const rotation: Point = [0, -46];
  let zoom = 3.6;
  let leg = 0;
  let since = 0;
  let drag: [number, number, number, number] | null = null;
  let free = 0;
  let visible = false;
  let dirty = true;
  let W = 0;
  let H = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    dirty = true;
  };
  const facing = (p: Point) => geoDistance(p, [-rotation[0], -rotation[1]]) < 1.5;
  const stroke = (shape: Parameters<typeof path>[0], color: string, width = 1) => {
    c.beginPath();
    path(shape);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };

  const draw = () => {
    if (!visible || signal.aborted) return;
    requestAnimationFrame(draw);
    const now = performance.now();
    const trip = trips[leg];
    if (!drag && now > free) {
      const middle = trip.at(0.5);
      const ease = calm ? 1 : 0.05;
      const dx = ((-middle[0] - rotation[0] + 540) % 360) - 180;
      const dy = -middle[1] + (leg ? 10 : 0) - rotation[1];
      const dz = trip.zoom - zoom;
      if (Math.abs(dx) + Math.abs(dy) > 0.02 || Math.abs(dz) > 0.002) dirty = true;
      rotation[0] += dx * ease;
      rotation[1] += dy * ease;
      zoom += dz * ease;
    }
    if (now - since < FLIGHT + 100) dirty = true;
    // Rien n’a bougé : inutile de redessiner.
    if (!dirty) return;
    dirty = false;

    const radius = Math.min(W, H) * 0.46;
    projection.scale(radius * zoom).translate([W / 2, H / 2]).rotate(rotation);
    c.clearRect(0, 0, W, H);
    stroke({ type: "Sphere" }, "#777");
    stroke(grid, "#262626");
    stroke(coast, "#8a8a8a");

    c.fillStyle = "#8a8a8a";
    const size = Math.min(1.1 * Math.sqrt(zoom) * Math.max(radius / 330, 0.7), 2.4) * 1.8;
    for (const p of land) {
      if (!facing(p)) continue;
      const q = projection(p);
      if (q && q[0] > -5 && q[0] < W + 5 && q[1] > -5 && q[1] < H + 5) c.fillRect(q[0] - size / 2, q[1] - size / 2, size, size);
    }

    trips.forEach((item, index) => {
      if (index > leg) return;
      const done = index < leg || calm ? 1 : Math.min((now - since) / FLIGHT, 1);
      const coordinates = Array.from({ length: 41 }, (_, k) => item.at((k / 40) * done));
      stroke({ type: "LineString", coordinates }, index === leg ? "#fff" : "#666", index === leg ? 3 : 1.5);
    });

    c.font = `500 17px ${font}`;
    c.lineJoin = "round";
    for (const name of [trip.from, trip.to]) {
      const q = facing(cities[name]) && projection(cities[name]);
      if (!q) continue;
      c.beginPath();
      c.arc(q[0], q[1], 5, 0, 7);
      c.fillStyle = "#fff";
      c.fill();
      const width = c.measureText(name).width;
      const x = name === "Nantes" || q[0] > W - width - 20 ? q[0] - width - 12 : q[0] + 12;
      c.lineWidth = 5;
      c.strokeStyle = "#000";
      c.strokeText(name, x, q[1] - 10);
      c.fillText(name, x, q[1] - 10);
    }
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    const before = visible;
    visible = entry.isIntersecting;
    if (visible && !before) {
      since = performance.now();
      resize();
      draw();
    }
  });
  visibility.observe(canvas);
  signal.addEventListener("abort", () => {
    sizes.disconnect();
    visibility.disconnect();
  });

  canvas.addEventListener("pointerdown", (event) => {
    drag = [event.clientX, event.clientY, ...rotation];
    canvas.setPointerCapture(event.pointerId);
  }, { signal });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    rotation[0] = drag[2] + ((event.clientX - drag[0]) * 0.35) / zoom;
    rotation[1] = Math.max(-80, Math.min(80, drag[3] - ((event.clientY - drag[1]) * 0.35) / zoom));
    dirty = true;
  }, { signal });
  const release = () => {
    drag = null;
    free = performance.now() + 2500;
  };
  canvas.addEventListener("pointerup", release, { signal });
  canvas.addEventListener("pointercancel", release, { signal });

  return (next: number) => {
    if (next === leg) return;
    leg = next;
    since = performance.now();
    dirty = true;
  };
}
