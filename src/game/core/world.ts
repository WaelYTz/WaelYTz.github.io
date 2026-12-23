// The ground, what stands on it, what can be pushed around, and the places that notice you.
import * as T from 'three';
import { Geo, V, clamp, rng } from '../gfx/geo';
import { INK, U } from '../gfx/ink';

/** a round thing you cannot walk through; h is how tall it is (the camera stays out of it), soft things duck instead */
export interface Solid { x: number; z: number; r: number; h?: number; soft?: boolean; off?: boolean }
/** a drawn shadow under something that never moves */
export interface Dark { x: number; z: number; r: number; rz?: number; a?: number }
export interface Spot { x: number; z: number; r: number }
/** a circle, or a rectangle when w (along x) and d (along z) are given */
export interface Edge extends Spot { w?: number; d?: number }
export interface Body {
  id: string; o: T.Object3D; x: number; z: number; r: number;
  vx?: number; vz?: number;
  /** weight, 1 is a pillow */
  m?: number;
  /** balls roll, other things slide and turn */
  rolls?: boolean;
  /** cannot be pushed right now */
  still?: boolean;
  y?: number; vy?: number; spin?: number;
  /** how quickly it stops, 3 is normal, 1 is ice */
  drag?: number;
}
export interface GroundPlan {
  /** height of the ground; flat when left out */
  H?: (x: number, z: number) => number;
  /** the middle and how wide the world is */
  cx?: number; cz?: number; size?: number;
  /** you cannot leave this circle (or rectangle: w, d) */
  edge?: Edge;
  /** for rooms: the floor is only this big, and it is also the edge when edge is left out */
  w?: number; d?: number;
  /** paths as lists of [x, z] points, and how wide they are to each side */
  paths?: [number, number][][]; width?: number;
  darks?: Dark[];
  /** grass (default), planks (boards along z), quilt (sewn patches), tiles; and how big a board, patch or tile is */
  floor?: 'grass' | 'planks' | 'quilt' | 'tiles'; unit?: number;
  seed?: number;
}

// Each spot only affects a small rectangle. Drawing those rectangles keeps
// the map identical without testing every pixel against every feature.
function floorPixels(p: GroundPlan, points: T.Vector3[], W: number, size: number, cx: number, cz: number) {
  const data = new Uint8Array(W * W * 4), xs = new Float64Array(W), zs = new Float64Array(W);
  for (let i = 0; i < W; i++) {
    const offset = ((i + 0.5) / W - 0.5) * size;
    xs[i] = offset + cx;
    zs[i] = offset + cz;
  }
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  const lo = (v: number) => Math.max(0, Math.floor((v / size + 0.5) * W));
  const hi = (v: number) => Math.min(W, Math.ceil((v / size + 0.5) * W));
  const r = rng(p.seed ?? 3);
  for (let n = 0; n < 34; n++) {
    const x = (r() - 0.5) * size + cx, z = (r() - 0.5) * size + cz;
    const radius = (4 + r() * 9) * size / 128, channel = r() < 0.5 ? 1 : 2;
    const left = lo(x - cx - radius), right = hi(x - cx + radius), bottom = hi(z - cz + radius);
    for (let j = lo(z - cz - radius); j < bottom; j++) {
      const dz = z - zs[j];
      for (let i = left; i < right; i++) {
        const k = (j * W + i) * 4 + channel;
        const value = 255 * (1 - Math.hypot(x - xs[i], dz) / radius);
        if (value > data[k]) data[k] = value;
      }
    }
  }
  for (const shadow of p.darks ?? []) {
    const { x, z, r: rx, rz = rx, a = 0 } = shadow;
    const ca = Math.cos(a), sa = Math.sin(a), radius = 2 * Math.max(rx, rz);
    const left = lo(x - cx - radius), right = hi(x - cx + radius), bottom = hi(z - cz + radius);
    for (let j = lo(z - cz - radius); j < bottom; j++) {
      const dz = zs[j] - z;
      for (let i = left; i < right; i++) {
        const dx = xs[i] - x, k = (j * W + i) * 4 + 3;
        const value = 255 * Math.hypot((dx * ca + dz * sa) / rx, (-dx * sa + dz * ca) / rz) / 2;
        if (value < data[k]) data[k] = value;
      }
    }
  }
  // The path fades to zero three world units past its nominal width.
  const width = p.width ?? 1.55, range = width + 3;
  for (const { x, z } of points) {
    const left = lo(x - cx - range), right = hi(x - cx + range), bottom = hi(z - cz + range);
    for (let j = lo(z - cz - range); j < bottom; j++) {
      const row = (z - zs[j]) ** 2;
      for (let i = left; i < right; i++) {
        const k = (j * W + i) * 4;
        if (data[k] === 255) continue;
        const distance = Math.sqrt((x - xs[i]) ** 2 + row);
        const value = 255 * clamp(0.5 + (width - distance) / 6);
        if (value > data[k]) data[k] = value;
      }
    }
  }
  return data;
}

export class World {
  readonly solids: Solid[] = [];
  readonly bodies: Body[] = [];
  readonly spots: Record<string, Spot> = {};
  readonly H: (x: number, z: number) => number;
  edge: Edge;
  readonly ground: T.Mesh;
  onBump: (b: Body, speed: number) => void = () => {};
  private pts: T.Vector3[] = [];
  private map: T.DataTexture;
  private rect: [number, number, number];
  private look: [number, number];

  constructor(p: GroundPlan) {
    const S = p.size ?? 128, cx = p.cx ?? 0, cz = p.cz ?? 0, H = (this.H = p.H ?? (() => 0)), W = 512;
    this.edge = p.edge ?? { x: cx, z: cz, r: S * 0.4, w: p.w, d: p.d };
    this.pts = (p.paths ?? []).flatMap((P) => curve(P).getSpacedPoints(Math.max(30, Math.round(P.length * 12))));
    const D = floorPixels(p, this.pts, W, S, cx, cz);
    this.map = new T.DataTexture(D, W, W, T.RGBAFormat); this.map.magFilter = this.map.minFilter = T.LinearFilter; this.map.needsUpdate = true;
    this.rect = [cx, cz, 1 / S]; this.look = [{ grass: 0, planks: 1, quilt: 2, tiles: 3 }[p.floor ?? 'grass'], p.unit ?? 3.2];
    const G = p.w ?? S * 1.17, GD = p.d ?? S * 1.17, N = p.H ? Math.min(180, Math.round(G / 0.88)) : 8, e = 0.2, g = new Geo(); g.set('#8f7bf0', 2, 6);
    g.grid(N, N, (u, v) => { const x = (u - 0.5) * G + cx, z = (v - 0.5) * GD + cz; return [x, H(x, z), z, [H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)]]; }, true);
    // normals above point up already
    for (let k = 0; k < g.n.length; k++) g.n[k] = -g.n[k];
    this.ground = g.mesh(INK.ground); this.ground.frustumCulled = false; this.use();
  }
  /** make this world's ground the one that is drawn */
  use() { U.uMap.value = this.map; U.uMapR.value.set(this.rect[0], this.rect[1], this.rect[2], 0); U.uGk.value.set(...this.look); }
  dispose() { this.map.dispose(); this.ground.geometry.dispose(); }
  /** how far from the nearest path */
  toPath(x: number, z: number) { let m = 1e9; for (const p of this.pts) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); }
  /** a point on the ground */
  on(x: number, z: number, up = 0) { return V(x, this.H(x, z) + up, z); }
  inside(name: string, x: number, z: number) { const s = this.spots[name]; return !!s && Math.hypot(x - s.x, z - s.z) < s.r; }

  /** push a round thing out of everything solid */
  free(p: { x: number; z: number }, r: number) {
    let hit = false;
    for (const s of this.solids) { if (s.off) continue; const dx = p.x - s.x, dz = p.z - s.z, k = s.r + r; if (Math.abs(dx) > k || Math.abs(dz) > k) continue; const l = Math.hypot(dx, dz); if (l < k && l > 1e-4) { p.x = s.x + (dx / l) * k; p.z = s.z + (dz / l) * k; hit = true; } }
    const E = this.edge; if (E.w && E.d) { const a = E.w / 2 - r, b = E.d / 2 - r, x = clamp(p.x, E.x - a, E.x + a), z = clamp(p.z, E.z - b, E.z + b); if (x !== p.x || z !== p.z) { p.x = x; p.z = z; hit = true; } return hit; }
    const dx = p.x - this.edge.x, dz = p.z - this.edge.z, l = Math.hypot(dx, dz), m = this.edge.r - r; if (l > m) { p.x = this.edge.x + (dx / l) * m; p.z = this.edge.z + (dz / l) * m; hit = true; }
    return hit;
  }
  /** pushing: round things against the bed, each other and the solids */
  step(dt: number, pushers: { x: number; z: number; r: number; vx: number; vz: number }[]) {
    const n = Math.max(1, Math.min(3, Math.ceil(dt / 0.012))), h = dt / n;
    for (let k = 0; k < n; k++) for (const b of this.bodies) {
      let vx = b.vx ?? 0, vz = b.vz ?? 0; const bm = b.m ?? 1;
      if (b.still) { b.vx = b.vz = 0; continue; }
      const f = Math.exp(-h * (b.drag ?? (b.rolls ? 0.9 : 3.2))); vx *= f; vz *= f; b.x += vx * h; b.z += vz * h;
      if (b.rolls) { vx -= (this.H(b.x + 0.2, b.z) - this.H(b.x - 0.2, b.z)) * 5 * h * 2.5; vz -= (this.H(b.x, b.z + 0.2) - this.H(b.x, b.z - 0.2)) * 5 * h * 2.5; }
      for (const p of pushers) {
        const dx = b.x - p.x, dz = b.z - p.z, l = Math.hypot(dx, dz), m = b.r + p.r; if (l >= m || l < 1e-4) continue;
        const nx = dx / l, nz = dz / l, v = (vx - p.vx) * nx + (vz - p.vz) * nz; b.x = p.x + nx * m; b.z = p.z + nz * m;
        if (v < 0) { const j = -v * (b.rolls ? 1.35 : 1.08); vx += nx * j; vz += nz * j; b.spin = (b.spin ?? 0) + (nx * p.vz - nz * p.vx) * 0.6; if (j > 1.2) this.onBump(b, j); }
      }
      for (const c of this.bodies) {
        if (c === b || c.still) continue; const dx = c.x - b.x, dz = c.z - b.z, l = Math.hypot(dx, dz), m = b.r + c.r; if (l >= m || l < 1e-4) continue;
        const cm = c.m ?? 1, nx = dx / l, nz = dz / l, w = cm / (bm + cm), g = m - l; b.x -= nx * g * w; b.z -= nz * g * w; c.x += nx * g * (1 - w); c.z += nz * g * (1 - w);
        const v = ((c.vx ?? 0) - vx) * nx + ((c.vz ?? 0) - vz) * nz; if (v < 0) { const j = (-v * 1.3) / (1 / bm + 1 / cm); vx -= (nx * j) / bm; vz -= (nz * j) / bm; c.vx = (c.vx ?? 0) + (nx * j) / cm; c.vz = (c.vz ?? 0) + (nz * j) / cm; }
      }
      const x0 = b.x, z0 = b.z; if (this.free(b, b.r)) { const dx = b.x - x0, dz = b.z - z0, l = Math.hypot(dx, dz); if (l > 1e-5) { const nx = dx / l, nz = dz / l, v = vx * nx + vz * nz; if (v < 0) { vx -= nx * v * 1.4; vz -= nz * v * 1.4; } } }
      b.vx = vx; b.vz = vz;
    }
    for (const b of this.bodies) {
      if (b.still) continue;
      const g = this.H(b.x, b.z); b.vy = (b.vy ?? 0) - 18 * dt; b.y = (b.y ?? g) + b.vy * dt; if (b.y < g) { b.y = g; b.vy = b.vy < -2 ? -b.vy * 0.35 : 0; }
      b.o.position.set(b.x, b.y + (b.rolls ? b.r : 0), b.z); const vx = b.vx ?? 0, vz = b.vz ?? 0;
      if (b.rolls) { const v = Math.hypot(vx, vz); if (v > 0.01) b.o.rotateOnWorldAxis(V(vz / v, 0, -vx / v), (v * dt) / b.r); } else { b.spin = (b.spin ?? 0) * Math.exp(-dt * 3); b.o.rotation.y += b.spin * dt; }
    }
  }
}
export const curve = (P: [number, number][]) => new T.CatmullRomCurve3(P.map((p) => V(p[0], 0, p[1])));
/** soft hill */
export const hill = (x: number, z: number, a: number, b: number, h: number, r: number) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
/** n random points in a circle that pass a test: [x, z, random, random, random] */
export function scatter(n: number, seed: number, w: Spot, ok: (x: number, z: number, r: () => number) => boolean): [number, number, number, number, number][] {
  const r = rng(seed), o: [number, number, number, number, number][] = [];
  for (let k = 0; o.length < n && k < n * 40; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * w.r, x = w.x + Math.cos(a) * d, z = w.z + Math.sin(a) * d; if (ok(x, z, r)) o.push([x, z, r(), r(), r()]); }
  return o;
}
