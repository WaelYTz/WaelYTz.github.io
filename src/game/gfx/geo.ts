// Shapes made in code: one growing mesh with position, normal, colour, info (id, pattern, sway) and uv.
// Colours are plain screen colours. A line is drawn wherever two ids meet, so give every part its own id.
import * as T from 'three';

export type RGB = [number, number, number];
export type P3 = [number, number, number];
type Pt = [number, number, number, P3?];

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
export function rng(s: number): () => number {
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ss = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** how much of the way to go this frame for a smooth approach at rate k */
export const ease = (k: number, dt: number) => 1 - Math.exp(-k * dt);

/** patterns the ink shader can draw on a shape */
export const PAT = {
  plain: 0, socks: 1, pyjama: 2, stars: 3, wood: 4,
  /** flat colour, no shade: lamps, eyes, drawn lines */
  glow: 5,
  ground: 6, ermine: 7,
  /** 14 stripes along v */
  stripes: 8,
  /** for thin sheets: keeps its own normal */
  sheet: 9,
  /** wide dark stripes: his shirt */
  shirt: 10,
  /** text from the sign sheet */
  text: 11,
  /** soft pink shade, never pencil lines */
  skin: 14,
  /** black hair with a drawn shine */
  hair: 15,
  /** squares, 6 by 6 over the shape */
  check: 16,
  /** dots over the shape */
  dots: 17,
  /** paper with ruled lines */
  ruled: 18,
} as const;

export class Geo {
  p: number[] = []; n: number[] = []; c: number[] = []; f: number[] = []; u: number[] = []; i: number[] = [];
  m = new T.Matrix4();
  private st: T.Matrix4[] = [];
  col: RGB = [1, 1, 1]; id = 1; pat = 0; sw = 0;
  private auto = 0;

  push() { this.st.push(this.m.clone()); return this; }
  pop() { this.m = this.st.pop() ?? new T.Matrix4(); return this; }
  mv(x: number, y: number, z: number) { this.m.multiply(new T.Matrix4().makeTranslation(x, y, z)); return this; }
  rot(x = 0, y = 0, z = 0) { this.m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(x, y, z, 'YXZ'))); return this; }
  sc(x: number, y = x, z = x) { this.m.multiply(new T.Matrix4().makeScale(x, y, z)); return this; }
  basis(at: T.Vector3, X: T.Vector3, Y: T.Vector3, Z: T.Vector3) { const b = new T.Matrix4().makeBasis(X, Y, Z); b.setPosition(at); this.m.multiply(b); return this; }
  /** colour with an id of your own (1..255), a pattern from PAT and how much it sways (grass .35, leaves .012) */
  set(col: string | RGB, id: number, pat = 0, sw = 0) { this.col = typeof col === 'string' ? hex(col) : col; this.id = id; this.pat = pat; this.sw = sw; return this; }
  /** colour for a new part: takes the next free id by itself */
  ink(col: string | RGB, pat = 0, sw = 0) { this.auto = (this.auto % 250) + 1; return this.set(col, this.auto, pat, sw); }
  /** another colour, but still the same part: no line between the two */
  same(col: string | RGB, pat = 0, sw = 0) { return this.set(col, this.id, pat, sw); }
  /** start counting ids somewhere else, for two things that stand close together */
  from(id: number) { this.auto = id; return this; }

  /** fn(u, v) gives a point and, if known, its normal */
  grid(nu: number, nv: number, fn: (u: number, v: number) => Pt, flip = false) {
    const o = this.p.length / 3, nm = new T.Matrix3().getNormalMatrix(this.m), e = 1e-3, q = V(), a = V(), b = V(), c = V(), n = V();
    const at = (t: T.Vector3, u: number, v: number) => { const r = fn(u, v); return t.set(r[0], r[1], r[2]); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, r = fn(u, v);
      if (r[3]) n.set(...r[3]);
      else {
        at(a, Math.min(1, u + e), v).sub(at(b, Math.max(0, u - e), v)); at(c, u, Math.min(1, v + e)).sub(at(b, u, Math.max(0, v - e)));
        n.copy(a).cross(c); if (n.lengthSq() < 1e-16) n.set(0, 1, 0);
      }
      if (flip) n.negate();
      n.applyMatrix3(nm).normalize(); q.set(r[0], r[1], r[2]).applyMatrix4(this.m);
      this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(...this.col); this.f.push(this.id / 255, this.pat, this.sw); this.u.push(u, v);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const A = o + j * (nu + 1) + i, B = A + 1, C = A + nu + 1, D = C + 1; this.i.push(A, B, D, A, D, C); }
    return this;
  }
  ball(rx: number, ry = rx, rz = rx, s = 14) {
    return this.grid(s, Math.ceil(s * 0.7), (u, v) => { const t = u * 6.28318, f = v * 3.14159, x = Math.sin(f) * Math.cos(t), y = -Math.cos(f), z = Math.sin(f) * Math.sin(t); return [x * rx, y * ry, z * rz, [x / rx, y / ry, z / rz]]; });
  }
  /** a profile of [radius, height] points turned round the y axis */
  lathe(pr: [number, number][], s = 16) {
    const L = pr.length - 1;
    return this.grid(s, L, (u, v) => {
      const k = Math.min(L - 1e-6, v * L), i = Math.floor(k), f = k - i, a = pr[i], b = pr[i + 1], t = u * 6.28318, r = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
      const A = pr[Math.max(0, i - (f < 1e-4 ? 1 : 0))], dr = b[0] - A[0], dy = b[1] - A[1];
      return [r * Math.cos(t), y, r * Math.sin(t), [dy * Math.cos(t), -dr + 1e-6, dy * Math.sin(t)]];
    });
  }
  /** a round-ended limb from a to b */
  limb(a: P3, b: P3, r0: number, r1 = r0, s = 10) {
    const A = V(...a), y = V(...b).sub(A), L = y.length(); y.normalize();
    const x = (Math.abs(y.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).cross(y).normalize(), z = x.clone().cross(y).negate(), P: [number, number][] = [];
    for (let i = 0; i <= 4; i++) { const f = -Math.PI / 2 + (i / 4) * Math.PI / 2; P.push([Math.max(1e-4, r0 * Math.cos(f)), r0 * Math.sin(f)]); }
    for (let i = 0; i <= 4; i++) { const f = (i / 4) * Math.PI / 2; P.push([Math.max(1e-4, r1 * Math.cos(f)), L + r1 * Math.sin(f)]); }
    this.push().basis(A, x, y, z).lathe(P, s); return this.pop();
  }
  /** a hose through points; the radius may change along v */
  tube(pts: P3[], r: number | ((v: number) => number), s = 8, res = 4) {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))), n = pts.length * res, F = c.computeFrenetFrames(n, false), R = typeof r === 'function' ? r : () => r;
    return this.grid(s, n, (u, v) => {
      const k = Math.round(v * n), p = c.getPointAt(Math.min(1, v)), t = u * 6.28318, N = F.normals[k], B = F.binormals[k], w = R(v);
      const x = N.x * Math.cos(t) + B.x * Math.sin(t), y = N.y * Math.cos(t) + B.y * Math.sin(t), z = N.z * Math.cos(t) + B.z * Math.sin(t);
      return [p.x + x * w, p.y + y * w, p.z + z * w, [x, y, z]];
    });
  }
  /** a thick curved tuft: wide at the root, closing to a point; its flat side follows the point C */
  leaf(pts: P3[], W: number, H: number, pw = 0.9, C: P3 = [0, 0, 0], s = 12, n = 18) {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))), o0 = V(...C);
    return this.grid(s, n, (u, v) => {
      const p = c.getPoint(v), t = c.getTangent(clamp(v, 0.002, 0.998)), N = p.clone().sub(o0).normalize(); N.addScaledVector(t, -N.dot(t)).normalize();
      const B = t.clone().cross(N), q = Math.max(0, Math.sin(3.14159 * Math.min(1, 0.22 + v * 0.78))) ** pw, a = u * 6.28318, x = Math.cos(a), y = Math.sin(a);
      return [p.x + (B.x * x * W + N.x * y * H) * q, p.y + (B.y * x * W + N.y * y * H) * q, p.z + (B.z * x * W + N.z * y * H) * q, [B.x * x / W + N.x * y / H, B.y * x / W + N.y * y / H, B.z * x / W + N.z * y / H]];
    });
  }
  /** a box with round edges, centred; puff blows its sides up like a pillow */
  box(w: number, h: number, d: number, r = 0.04, s = 3, puff = 0) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const H = [w / 2, h / 2, d / 2], K = s * 2 + 1;
    for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const g of [-1, 1]) this.grid(K, K, (u, v) => {
      const m = (t: number, h2: number) => { const k = t * K; return k <= s ? -h2 + (r * k) / s : h2 - (r * (K - k)) / s; }, p: P3 = [0, 0, 0];
      p[a] = g * H[a]; p[b] = m(u, H[b]) * (g > 0 ? 1 : -1); p[c] = m(v, H[c]);
      const q = p.map((x, i) => clamp(x, -H[i] + r, H[i] - r)), n = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize();
      const f = puff * (1 - (p[b] / H[b]) ** 2) * (1 - (p[c] / H[c]) ** 2), o: P3 = [q[0] + n.x * r, q[1] + n.y * r, q[2] + n.z * r]; o[a] += g * f;
      return [...o, [n.x, n.y, n.z]];
    });
    return this;
  }
  /** a plate in the xy plane; out(t) walks once round its outline */
  slab(out: (t: number) => [number, number], d: number, r = Math.min(0.05, d / 2), s = 36, c: [number, number] = [0, 0]) {
    const N = 3, rows: [number, number, number, number][] = [[-1, -1, -d / 2, 0], [-1, r, -d / 2, 0]], e = 2e-3;
    for (let k = 1; k <= N; k++) { const f = (k / N) * Math.PI / 2; rows.push([-1, r * (1 - Math.sin(f)), -d / 2 + r - r * Math.cos(f), f]); }
    for (let k = N; k >= 1; k--) { const f = (k / N) * Math.PI / 2; rows.push([1, r * (1 - Math.sin(f)), d / 2 - r + r * Math.cos(f), f]); }
    rows.push([1, r, d / 2, 0], [1, -1, d / 2, 0]);
    const L = rows.length - 1;
    return this.grid(s, L, (u, v) => {
      const [g, q, z, f] = rows[Math.round(v * L)]; if (q < 0) return [c[0], c[1], z, [0, 0, g]];
      const p = out(u), a = out((u + 1 - e) % 1), b = out((u + e) % 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
      if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0) { nx = -nx; ny = -ny; }
      return [p[0] - nx * q, p[1] - ny * q, z, [nx * Math.sin(f), ny * Math.sin(f), g * Math.cos(f) + 1e-6]];
    });
  }
  /** a puffy five-pointed star in the xy plane */
  star(R: number, d = 0.3) {
    return this.grid(40, 10, (u, v) => { const t = u * 6.28318, f = v * 3.14159, k = 0.62 + 0.38 * (0.5 + 0.5 * Math.cos(5 * (t - 1.5708))) ** 1.25, q = Math.sin(f); return [R * k * q * Math.cos(t), R * k * q * Math.sin(t), -R * d * Math.cos(f)]; });
  }
  /** a drawn line that lies on a surface: closed eyes, mouths, cracks */
  line(pts: P3[], r = 0.014) { return this.tube(pts, (v) => r * (0.7 + 0.3 * Math.sin(v * 3.14)), 6, 2); }
  /** put another shape in here, where the pen is now; ids can be moved by a step so that lines appear between copies */
  add(g: Geo, id = 0) {
    const o = this.p.length / 3, nm = new T.Matrix3().getNormalMatrix(this.m), q = V();
    for (let k = 0; k < g.p.length; k += 3) {
      q.set(g.p[k], g.p[k + 1], g.p[k + 2]).applyMatrix4(this.m); this.p.push(q.x, q.y, q.z);
      q.set(g.n[k], g.n[k + 1], g.n[k + 2]).applyMatrix3(nm).normalize(); this.n.push(q.x, q.y, q.z);
      this.f.push((((g.f[k] * 255 + id - 1) % 255) + 1) / 255, g.f[k + 1], g.f[k + 2]);
    }
    for (const x of g.c) this.c.push(x);
    for (const x of g.u) this.u.push(x);
    for (const x of g.i) this.i.push(x + o);
    return this;
  }
  get triangles() { return this.i.length / 3; }
  build(): T.BufferGeometry {
    const g = new T.BufferGeometry(), A = (n: string, a: number[], k: number) => g.setAttribute(n, new T.Float32BufferAttribute(a, k));
    A('position', this.p, 3); A('normal', this.n, 3); A('color', this.c, 3); A('aInfo', this.f, 3); A('uv', this.u, 2); g.setIndex(this.i);
    g.computeBoundingSphere(); g.boundingSphere!.radius += 0.5; return g;
  }
  mesh(mat: T.Material) { return new T.Mesh(this.build(), mat); }
}

/** outlines for slab() */
export const HEART = (w: number) => (t: number): [number, number] => { const a = t * 6.28318; return [(w / 32) * 16 * Math.sin(a) ** 3, (w / 32) * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; };
/** a soft rectangle; k close to 0 is a box, 1 an ellipse */
export const ROUND = (w: number, h: number, k = 0.28) => (t: number): [number, number] => { const a = t * 6.28318, f = (x: number) => Math.sign(x) * Math.abs(x) ** k; return [(w / 2) * f(Math.cos(a)), (h / 2) * f(Math.sin(a))]; };
/** flat bottom, round top, standing on y = 0 */
export const ARCH = (w: number, h: number, top = 0.5) => (t: number): [number, number] => {
  const a = t * 6.28318, c = Math.cos(a), s = Math.sin(a), y0 = h - top, f = (x: number, k: number) => Math.sign(x) * Math.abs(x) ** k;
  return s >= 0 ? [(w / 2) * f(c, 0.85), y0 + top * f(s, 0.95)] : [(w / 2) * f(c, 0.12), y0 - y0 * Math.abs(f(s, 0.12))];
};
