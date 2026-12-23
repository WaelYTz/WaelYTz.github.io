// The camera: drag or two fingers turn it, the wheel or a pinch zooms, it follows by itself when you let go,
// and it never ends up inside something.
import * as T from 'three';
import { V, clamp, ease, lerp, wrap } from '../gfx/geo';
import type { Gfx } from '../gfx/render';
import type { Bed } from './bed';
import type { Input } from './input';
import type { World } from './world';

/** a view the story asks for. Everything that is left out stays as it is */
export interface Shot {
  /** what to look at */
  at: T.Vector3;
  /** where the camera stands: angle round the point (0 is on the +z side, looking to -z), up angle, distance; all in one go */
  yaw?: number; pitch?: number; dist?: number;
  /** how quickly it gets there, 2.2 is normal */
  speed?: number;
}

export class Camera {
  yaw = 0.5; pitch = 0.34; dist = 9.5;
  /** what the player wants */
  private y1 = 0.5; private p1 = 0.34; private d1 = 9.5; private free = 9;
  private focus = V(); private lead = V(); private wall = 99; private snap = true;
  shot: Shot | null = null; private was: { y: number; p: number; d: number } | null = null;
  /** things above the camera, such as the inside of a cave */
  roof = 1e9;
  calm = false;
  /** where the speech panel is: 0 no panel, otherwise the part of the height it covers */
  panel = 0;
  /** moves the picture down by this much (0.3 = 15 % of the height), so that a bubble has room above the head */
  low = 0;
  private sh = 0;

  constructor(private gfx: Gfx) {}
  /** jump there on the next frame instead of gliding */
  cut() { this.snap = true; }
  /** behind the bed, a little to the side so that the sleeper can be seen */
  behind(bed: Bed, side = 0.55) { this.y1 = this.yaw = wrap(bed.yaw + Math.PI + side); this.p1 = this.pitch = 0.36; this.d1 = this.dist = this.far(); this.snap = true; this.was = null; }
  /** normal distance: further away on narrow screens, so that the bed always fits */
  far() { const a = innerWidth / innerHeight; return a < 0.7 ? 13.2 : a < 1.1 ? 11.5 : 9.6; }
  show(s: Shot | null) {
    if (s && !this.shot) this.was = { y: this.y1, p: this.p1, d: this.d1 };
    if (!s && this.shot && this.was) { this.d1 = this.was.d; this.p1 = this.was.p; this.was = null; }
    this.shot = s; if (s) { if (s.yaw != null) this.y1 = s.yaw; if (s.pitch != null) this.p1 = s.pitch; if (s.dist != null) this.d1 = s.dist * (innerWidth / innerHeight < 0.7 ? 1.45 : innerWidth / innerHeight < 1.1 ? 1.2 : 1); }
  }
  /** directions on the ground as the player sees them */
  right() { return V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); }
  ahead() { return V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }

  update(dt: number, inp: Input, bed: Bed, W: World) {
    const L = inp.look; const hand = L.x || L.y || inp.turning;
    if (L.x || L.y) { this.y1 = wrap(this.y1 - L.x * 0.0052); this.p1 = clamp(this.p1 + L.y * 0.0042, 0.06, 1.22); }
    if (L.zoom) this.d1 = clamp(this.d1 * Math.exp(L.zoom), 4.2, 19); L.x = L.y = L.zoom = 0;
    this.free = hand ? 0 : this.free + dt;
    // gentle follow: only while walking, and only after a moment without a hand on the camera
    if (!this.shot && !this.calm && this.free > 1.4 && Math.abs(bed.v) > 1) {
      let d = wrap(bed.yaw + Math.PI - this.y1); const keep = 0.5; d = Math.abs(d) < keep ? 0 : d - Math.sign(d) * keep;
      this.y1 = wrap(this.y1 + Math.sin(clamp(d, -1.6, 1.6)) * Math.min(1, (this.free - 1.4) * 0.8) * dt * 1.15 * clamp(Math.abs(bed.v) / 4) * (Math.abs(d) > 2.3 ? 0.25 : 1)); this.p1 += (0.36 - this.p1) * ease(0.35, dt);
    }
    const s = this.shot, k = s ? (s.speed ?? 2.4) : 4.5; if (this.snap) { this.yaw = this.y1; this.pitch = this.p1; this.dist = this.d1; this.wall = 99; }
    this.yaw = wrap(this.yaw + wrap(this.y1 - this.yaw) * ease(hand ? 16 : s ? k : 9, dt)); this.pitch += (this.p1 - this.pitch) * ease(hand ? 16 : s ? k : 9, dt); this.dist += (this.d1 - this.dist) * ease(s ? k : 6, dt);
    if (!this.calm) this.lead.lerp(V(bed.fx * bed.v * 0.24, 0, bed.fz * bed.v * 0.24), ease(1.6, dt)); else this.lead.set(0, 0, 0);
    const want = s ? s.at.clone() : V(bed.x, bed.y + 1.32, bed.z).add(this.lead); if (this.snap) this.focus.copy(want); else { const f = ease(s || this.back > 0 ? k : 9, dt); this.focus.x += (want.x - this.focus.x) * f; this.focus.z += (want.z - this.focus.z) * f; this.focus.y += (want.y - this.focus.y) * ease(s ? k : 3.2, dt); }
    this.back = s ? 0.9 : Math.max(0, this.back - dt);
    // keep out of things; when something stands right behind the bed, look over it instead of creeping into the pillow
    let need = 0; if (!s) { let best = this.reach(this.pitch, W); const good = Math.min(this.dist, 6.8); for (let u = 0.15; best < good && u < 0.95; u += 0.15) { const r = this.reach(Math.min(1.25, this.pitch + u), W); if (r > best + 0.2) { best = r; need = u; } } }
    this.lift += (need - this.lift) * (this.snap ? 1 : ease(need > this.lift ? 6 : 1.4, dt)); const pitch = Math.min(1.25, this.pitch + this.lift), dir = this.dir(pitch), far = this.reach(pitch, W);
    this.wall = this.snap || far < this.wall ? lerp(this.wall, far, this.snap ? 1 : ease(18, dt)) : this.wall + (far - this.wall) * ease(2.2, dt);
    const D = Math.min(this.dist, this.wall), pos = this.focus.clone().addScaledVector(dir, D); const gy = W.H(pos.x, pos.z) + 0.5; if (pos.y < gy) pos.y = gy;
    this.sh += ((this.panel > 0 ? -this.panel * 0.62 : this.low) - this.sh) * (this.snap ? 1 : ease(3.5, dt)); this.gfx.shift = this.sh;
    this.gfx.aim(pos, this.focus); this.snap = false;
  }
  private back = 0; private lift = 0;
  private dir(p: number) { const c = Math.cos(p); return V(Math.sin(this.yaw) * c, Math.sin(p), Math.cos(this.yaw) * c); }
  /** how far back the camera can go at this up angle before something is in the way */
  private reach(pitch: number, W: World) {
    const dir = this.dir(pitch); let far = this.dist;
    for (const o of W.solids) {
      if (o.soft || o.off || !o.h) continue; const dx = o.x - this.focus.x, dz = o.z - this.focus.z, R = o.r + 0.45, a = dir.x * dir.x + dir.z * dir.z; if (a < 1e-5) continue;
      const b = dx * dir.x + dz * dir.z, c = dx * dx + dz * dz - R * R; if (c < 0) continue; const q = b * b - a * c; if (q <= 0) continue; const t = (b - Math.sqrt(q)) / a; if (t < 0 || t > far) continue;
      if (this.focus.y + dir.y * t < W.H(o.x, o.z) + o.h + 0.3) far = Math.max(2.6, t);
    }
    for (let i = 1; i <= 8; i++) { const t = (far * i) / 8, y = this.focus.y + dir.y * t, g = W.H(this.focus.x + dir.x * t, this.focus.z + dir.z * t) + 0.55; if (y < g) { far = Math.max(2.6, (far * (i - 1)) / 8 + 0.2); break; } }
    if (this.focus.y + dir.y * far > this.roof - 0.8) far = Math.max(2.6, (this.roof - 0.8 - this.focus.y) / Math.max(0.05, dir.y));
    return far;
  }
}
