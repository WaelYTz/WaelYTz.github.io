// The walking bed: heavy, bouncy, feet planted in the world, and Wael asleep in it.
import * as T from 'three';
import { V, clamp, ease, lerp, ss, wrap } from '../gfx/geo';
import { INK } from '../gfx/ink';
import type { Lamp, Shade } from '../gfx/render';
import type { World } from './world';
import * as B from './bedparts';
import { Head, Pig, arm, sitting } from './wael';

export interface Wish { x: number; z: number; run?: boolean }
export type Pose = 'stand' | 'lie' | 'tall';
const HEIGHT: Record<Pose, number> = { stand: 0.855, lie: 0.24, tall: 1.34 };
interface Foot { hx: number; hz: number; p: T.Vector3; a: T.Vector3; b: T.Vector3; yaw: number; k: number; dur: number; set: number; u: T.Object3D; l: T.Object3D; s: T.Object3D }
export interface BedOpts { blanket?: string; frame?: string; crown?: boolean; lantern?: boolean; sleeper?: boolean; pat?: number }

export class Bed {
  /** everything; add it to the scene */
  readonly g = new T.Group();
  /** what moves with the frame: put things that ride along in here (x across, y up, z towards the headboard) */
  readonly body = new T.Group();
  x = 0; z = 0; yaw = 0; v = 0; y = 0;
  pose: Pose = 'stand';
  /** only for the first minute: how far each leg is unfolded, 0..1 (front left, front right, back left, back right) */
  corners: [number, number, number, number] | null = null;
  /** how quickly it can go */
  walk = 4.3; run = 7;
  calm = false;
  /** 1 when he is mumbling */
  talk = 0;
  onStep: (x: number, z: number, hard: number) => void = () => {};
  readonly lamp: Lamp = { at: V(), r: 4.2, col: [1, 0.8, 0.46], on: 1 };
  readonly shade: Shade = { x: 0, z: 0, rx: 1.75, rz: 1.06, a: 0 };
  readonly zeds: T.Mesh[] = [];
  /** his pig with .crown as an object of its own; hide them when they are somewhere else in the dream */
  readonly pig = new Pig();
  private lying = new Head('asleep', true); private up = new Head('awake'); private sit = new T.Group(); private who_: 'asleep' | 'awake' | 'gone' = 'asleep'; private blinkT = 2;
  private om = 0; private h = 0.3; private hv = 0; private px = 0; private pv = 0; private rx = 0; private rv = 0; private v0 = 0;
  private feet: Foot[] = []; private lastSet = 1; private idle = 0;
  private cloth: { m: T.Mesh; at: number[]; off: number[] }[] = [];
  private lan = new T.Group(); private lanA = V(); private lanV = V(); private hookV = V(); private hook = V();
  private head = new T.Group(); private headQ = new T.Quaternion(); private hugG = new T.Group();
  private look = 0.0; private lookWant = 0; private side = 1; private sideNow = 1; private nod = 0; private nodV = 0; private flap = 0;
  private inner = new T.Group(); private lapPig = new Pig();

  constructor(readonly o: BedOpts = {}) {
    this.g.add(this.body); this.body.add(this.inner); this.inner.rotation.y = Math.PI / 2; const M = INK.solid;
    this.inner.add(B.frame({ ...o, crown: o.crown ?? false }).mesh(M));
    const bl = B.blanket(o.blanket, o.pat), tr = B.trim(), bm = bl.mesh(M), tm = tr.g.mesh(M), at: number[] = []; for (let j = 0; j <= 34; j++) for (let i = 0; i <= 34; i++) at.push(i / 34, j / 34);
    for (const [m, a, p] of [[bm, at, bl.p], [tm, tr.at, tr.g.p]] as const) { m.frustumCulled = false; const off: number[] = []; for (let k = 0; k < a.length / 2; k++) { const q = B.blanketPt(a[k * 2], a[k * 2 + 1]); off.push(p[k * 3] - q[0], p[k * 3 + 1] - q[1], p[k * 3 + 2] - q[2]); } this.cloth.push({ m, at: a, off }); this.inner.add(m); }
    if (o.lantern !== false) { this.inner.add(B.pole().mesh(M)); this.lan.position.copy(B.HOOK); this.lan.add(B.lantern().mesh(M)); this.inner.add(this.lan); }
    const up = B.HEAD.up, fw = V(0, 0, 1).addScaledVector(up, -up.z).normalize(), ri = up.clone().cross(fw).normalize(); this.headQ.setFromRotationMatrix(new T.Matrix4().makeBasis(ri, up, fw));
    this.head.position.copy(B.HEAD.at); this.head.scale.setScalar(1.06); this.head.add(this.lying.g); this.hugG.add(arm().mesh(M), this.pig.g); this.pig.g.position.set(-.269, .825, .862); this.pig.g.rotation.set(-0.3, 0.2, -0.06, 'YXZ'); this.pig.g.scale.setScalar(1.23);
    this.sit.position.set(-0.86, 0.66, 0); this.sit.rotation.y = Math.PI / 2; this.up.g.position.set(0, 1.03, 0.03); this.up.g.scale.setScalar(1.06); this.lapPig.g.position.set(0, 0.354, 0.495); this.lapPig.g.rotation.set(-0.12, 0, 0.05, 'YXZ'); this.lapPig.g.scale.setScalar(0.92); this.sit.add(sitting().mesh(M), this.up.g, this.lapPig.g); this.sit.visible = false;
    if (o.sleeper !== false) { this.inner.add(this.head, this.hugG, this.sit); for (let i = 0; i < 3; i++) { const z = B.zed(i).mesh(M); z.frustumCulled = false; this.zeds.push(z); } } else this.who_ = 'gone';
    const L = B.leg(); [[-0.62, 1.12, 0], [0.62, 1.12, 1], [-0.62, -1.12, 1], [0.62, -1.12, 0]].forEach(([hx, hz, set]) => {
      const u = L.u.mesh(M), l = L.l.mesh(M), s = L.s.mesh(M); for (const m of [u, l, s]) { m.frustumCulled = false; this.g.add(m); }
      this.feet.push({ hx, hz, p: V(), a: V(), b: V(), yaw: 0, k: -1, dur: 0.2, set, u, l, s });
    });
  }
  /** what Wael is doing: asleep, sitting up awake, or not in the bed at all */
  get who() { return this.who_; }
  set who(w) { this.who_ = w; this.head.visible = this.hugG.visible = w === 'asleep'; this.sit.visible = w === 'awake'; for (const z of this.zeds) z.visible = w === 'asleep'; }
  /** what the bed has on its feet: '' (small red slippers), 'slippers' (blue ones with a bobble), 'stripes' */
  private worn: B.Wear = '';
  wear(w: B.Wear) {
    if (w === this.worn) return;
    this.worn = w;
    const g = B.leg(w).s.build();
    const old = new Set<T.BufferGeometry>();
    for (const f of this.feet) {
      const mesh = f.s as T.Mesh;
      old.add(mesh.geometry);
      mesh.geometry = g;
    }
    for (const geometry of old) geometry.dispose();
  }
  /** forward */
  get fx() { return Math.sin(this.yaw); }
  get fz() { return Math.cos(this.yaw); }
  /** put it down somewhere at once */
  put(x: number, z: number, yaw: number, W: World) {
    this.x = x; this.z = z; this.yaw = yaw; this.v = this.v0 = this.om = 0; this.y = W.H(x, z); this.h = HEIGHT[this.pose]; this.hv = 0;
    for (const f of this.feet) { this.home(f, f.p); f.p.y = W.H(f.p.x, f.p.z); f.k = -1; f.yaw = yaw; }
  }
  private home(f: Foot, to: T.Vector3, ahead = 0) {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), wide = 1 + 0.34 * this.low; const lx = f.hx * wide, lz = f.hz * (1 + 0.12 * this.low);
    to.set(this.x + lx * c + lz * s, 0, this.z - lx * s + lz * c); if (ahead) { to.x += (this.fx * this.v + this.om * (to.z - this.z)) * ahead; to.z += (this.fz * this.v - this.om * (to.x - this.x)) * ahead; } return to;
  }
  /** 1 when it lies down */
  get low() { return ss(0.75, 0.3, this.h); }
  /** where his head is, in the world */
  face(to = V()) { return (this.who_ === 'awake' ? this.up.g : this.head).getWorldPosition(to); }
  /** heavy round shapes for pushing things */
  pushers() { const vx = this.fx * this.v, vz = this.fz * this.v; return [0.85, 0, -0.85].map((o) => ({ x: this.x + this.fx * o, z: this.z + this.fz * o, r: 0.86, vx: vx + this.om * this.fz * o, vz: vz - this.om * this.fx * o })); }
  bump(k: number) { this.hv -= k; }

  update(dt: number, t: number, wish: Wish | null, W: World, cam: T.Vector3) {
    if (dt <= 0) return;
    // steering
    const m = wish ? Math.min(1, Math.hypot(wish.x, wish.z)) : 0, can = this.pose === 'lie' ? 0 : 1; let want = 0, tv = 0;
    if (m > 0.05 && can) {
      const d = wrap(Math.atan2(wish!.x, wish!.z) - this.yaw), rate = 3.7 - 0.12 * Math.abs(this.v); want = clamp(d * 7, -rate, rate); tv = m * (wish!.run ? this.run : this.walk) * clamp(1.2 * Math.cos(d), 0, 1);
    }
    this.om += (want - this.om) * ease(13, dt); this.yaw = wrap(this.yaw + this.om * dt); this.v += (tv - this.v) * ease(tv > this.v ? 4.2 : 7, dt); if (Math.abs(this.v) < 0.01 && !tv) this.v = 0;
    this.x += this.fx * this.v * dt; this.z += this.fz * this.v * dt;
    // not through things: both ends push back, so it slides along and turns away
    let hit = 0;
    for (const o of [0.86, -0.86, 0]) {
      const p = { x: this.x + this.fx * o, z: this.z + this.fz * o }, x0 = p.x, z0 = p.z; if (!W.free(p, 0.84)) continue;
      const dx = p.x - x0, dz = p.z - z0; this.x += dx * (o ? 0.75 : 1); this.z += dz * (o ? 0.75 : 1); if (o) this.yaw = wrap(this.yaw + clamp(((dx * this.fz - dz * this.fx) / o) * 0.45, -2.5 * dt, 2.5 * dt)); hit = Math.max(hit, -(dx * this.fx + dz * this.fz) * Math.sign(this.v || 1));
    }
    if (hit > 0) this.v *= Math.exp(-dt * 9);
    const acc = clamp((this.v - this.v0) / dt, -30, 30); this.v0 = this.v;
    // feet: two pairs take turns; a foot stays where it is until the bed has gone too far
    const sp = Math.abs(this.v) + Math.abs(this.om) * 1.0, dur = clamp(0.86 / Math.max(sp, 0.1), 0.125, 0.27), busy = this.feet.some((f) => f.k >= 0), tmp = V(); let err = [0, 0];
    for (const f of this.feet) { this.home(f, tmp); const e = Math.hypot(tmp.x - f.p.x, tmp.z - f.p.z); if (f.k < 0) err[f.set] = Math.max(err[f.set], e); }
    this.idle = sp < 0.15 ? this.idle + dt : 0; const thr = sp < 0.15 ? (this.idle > 0.12 ? 0.05 : 9) : 0.13 + 0.035 * sp;
    if (!busy) { const nx = err[1 - this.lastSet] > thr * 0.6 ? 1 - this.lastSet : this.lastSet; if (err[nx] > thr) { this.lastSet = nx; for (const f of this.feet) if (f.set === nx) { f.k = 0; f.dur = dur; f.a.copy(f.p); } } }
    let gy = 0;
    for (const f of this.feet) {
      if (f.k >= 0) {
        f.k += dt / f.dur; const left = Math.max(0, 1 - f.k) * f.dur; this.home(f, f.b, left + f.dur * 0.52); f.b.y = W.H(f.b.x, f.b.z); const k = clamp(f.k), q = k * k * (3 - 2 * k);
        f.p.lerpVectors(f.a, f.b, q); f.p.y = lerp(f.a.y, f.b.y, q) + Math.sin(k * Math.PI) * (0.17 + 0.035 * sp) * (this.calm ? 0.7 : 1); f.yaw += wrap(this.yaw - f.yaw) * ease(16, dt);
        if (f.k >= 1) { f.k = -1; f.p.copy(f.b); this.hv -= this.calm ? 0.1 : 0.16 + 0.045 * sp; this.onStep(f.p.x, f.p.z, clamp(sp / 7)); }
      }
      gy += f.p.y / 4;
    }
    // the frame hangs on springs
    this.y += (W.H(this.x, this.z) * 0.6 + gy * 0.4 - this.y) * ease(14, dt);
    const fr = W.H(this.x + this.fx * 1.1, this.z + this.fz * 1.1), bk = W.H(this.x - this.fx * 1.1, this.z - this.fz * 1.1), rt = W.H(this.x - this.fz * 0.7, this.z + this.fx * 0.7), lf = W.H(this.x + this.fz * 0.7, this.z - this.fx * 0.7), n = Math.ceil(dt / 0.009), h = dt / n;
    const C = this.corners, dh = HEIGHT.stand - HEIGHT.lie, lift = (C ? HEIGHT.lie + (dh * (C[0] + C[1] + C[2] + C[3])) / 4 : HEIGHT[this.pose]) + (this.calm ? 0 : 0.012 * Math.sin(t * 1.05)), pitch = -Math.atan2(fr - bk, 2.2) - (C ? ((C[0] + C[1] - C[2] - C[3]) / 2) * dh * 0.32 : 0) - (this.calm ? 0 : clamp(acc * 0.011, -0.16, 0.16)), roll = Math.atan2(lf - rt, 1.4) + (C ? ((C[1] + C[3] - C[0] - C[2]) / 2) * dh * 0.36 : 0) - (this.calm ? 0 : this.om * this.v * 0.012);
    for (let i = 0; i < n; i++) {
      this.hv += ((lift - this.h) * 210 - this.hv * 17) * h; this.h += this.hv * h; this.pv += ((pitch - this.px) * 120 - this.pv * 11) * h; this.px += this.pv * h; this.rv += ((roll - this.rx) * 120 - this.rv * 12) * h; this.rx += this.rv * h;
    }
    this.h = clamp(this.h, 0.16, 1.6); this.body.position.set(this.x, this.y + this.h, this.z); this.body.rotation.set(this.px, this.yaw, this.rx, 'YXZ'); this.body.updateMatrixWorld(true);
    this.legs(); this.clothes(dt, t, sp); this.swing(dt); this.sleep(dt, t, cam, sp, acc);
    this.shade.x = this.x; this.shade.z = this.z; this.shade.a = Math.atan2(this.fz, this.fx);
  }
  private legs() {
    const f3 = V(this.fx, 0, this.fz), out = V(), H = V(), A = V(), K = V(), d = V(), pole = V(), X = V(), Y = V(), Z = V(), M = new T.Matrix4(), low = this.low;
    const set = (o: T.Object3D, at: T.Vector3, to: T.Vector3, z: T.Vector3, len: number) => { Y.copy(at).sub(to); const l = Y.length(); Y.normalize(); Z.copy(z).addScaledVector(Y, -z.dot(Y)).normalize(); X.copy(Y).cross(Z); M.makeBasis(X, Y, Z).setPosition(at); o.quaternion.setFromRotationMatrix(M); o.position.copy(at); o.scale.set(1, l / len, 1); };
    for (const f of this.feet) {
      H.set(f.hx, 0.02, f.hz).applyMatrix4(this.body.matrixWorld); A.copy(f.p); A.y += B.SOLE; d.copy(A).sub(H); let D = d.length(); const R = (B.L1 + B.L2) * 0.999, k = D > R ? D / R : 1, l1 = B.L1 * k, l2 = B.L2 * k; D = Math.min(D, R * k);
      out.set(this.fz, 0, -this.fx).multiplyScalar(Math.sign(f.hx)); pole.copy(f3).multiplyScalar(f.hz > 0 ? -1 : 1).multiplyScalar(1 - low).addScaledVector(out, low * 1.3); pole.y += low * 0.7; d.normalize(); pole.addScaledVector(d, -pole.dot(d)).normalize();
      const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), q = Math.sqrt(Math.max(0, l1 * l1 - a * a)); K.copy(H).addScaledVector(d, a).addScaledVector(pole, q);
      set(f.u, H, K, f3, B.L1); set(f.l, K, A, f3, B.L2); f.s.position.copy(A); f.s.rotation.set(f.k >= 0 ? 0.55 * Math.sin(clamp(f.k) * Math.PI) * (f.k < 0.5 ? 1 : -0.6) : 0, f.yaw, 0, 'YXZ');
    }
  }
  private clothes(dt: number, t: number, sp: number) {
    this.flap += (clamp(sp / 5) * (this.calm ? 0.3 : 1) - this.flap) * ease(5, dt); const w = this.flap;
    for (const c of this.cloth) { const P = c.m.geometry.attributes.position as T.BufferAttribute, a = P.array as Float32Array; for (let k = 0; k < c.at.length / 2; k++) { const p = B.blanketPt(c.at[k * 2], c.at[k * 2 + 1], t, w); a[k * 3] = p[0] + c.off[k * 3]; a[k * 3 + 1] = p[1] + c.off[k * 3 + 1]; a[k * 3 + 2] = p[2] + c.off[k * 3 + 2]; } P.needsUpdate = true; }
    this.cloth[0].m.geometry.computeVertexNormals();
  }
  private swing(dt: number) {
    const h = V().copy(B.HOOK).applyMatrix4(this.inner.matrixWorld), v = h.clone().sub(this.hook).divideScalar(dt); if (this.hook.lengthSq() === 0 || v.length() > 40) v.set(0, 0, 0); const a = v.clone().sub(this.hookV).divideScalar(dt).clampLength(0, 40); this.hook.copy(h); this.hookV.copy(v);
    // into the bed's own directions
    const ax = a.x * this.fz - a.z * this.fx, az = a.x * this.fx + a.z * this.fz, k = this.calm ? 0.3 : 1; this.lanV.x += (-22 * this.lanA.x - 1.9 * this.lanV.x - az * 0.9 * k) * dt; this.lanV.z += (-22 * this.lanA.z - 1.9 * this.lanV.z + ax * 0.9 * k) * dt;
    this.lanA.x = clamp(this.lanA.x + this.lanV.x * dt, -0.9, 0.9); this.lanA.z = clamp(this.lanA.z + this.lanV.z * dt, -0.9, 0.9);
    // the inner group is turned by a quarter, so swap the axes
    this.lan.rotation.set(-this.lanA.z - this.rx, 0, this.lanA.x + this.px); this.lan.updateMatrixWorld(true); this.lamp.at.set(0, -0.31, 0).applyMatrix4(this.lan.matrixWorld);
  }
  /** he turns over in his sleep, so that you can see his face from almost everywhere */
  private sleep(dt: number, t: number, cam: T.Vector3, sp: number, acc: number) {
    if (this.who_ === 'gone') return; if (this.who_ === 'awake') { this.awake(dt, t, cam); return; }
    const c = this.inner.worldToLocal(cam.clone()).sub(B.HEAD.at), up = B.HEAD.up, fw = V(0, 0, 1).addScaledVector(up, -up.z).normalize(), ri = up.clone().cross(fw).normalize(); let a = Math.atan2(c.dot(ri), c.dot(fw));
    // 0 looks out of the right side of the bed, about 1.6 towards his feet, about 3.1 out of the other side
    if (a < -1.57) a += 6.2832; a = clamp(a, 0.395, 2.75);
    if (Math.abs(wrap(a - this.lookWant)) > (sp > 1 ? 0.5 : 0.28)) this.lookWant = a;
    this.look += (this.lookWant - this.look) * ease(1.9, dt); const s = this.look < 1.42 ? 1 : this.look > 1.72 ? -1 : this.side; this.side = s; this.sideNow += clamp(s - this.sideNow, -dt * 2.5, dt * 2.5);
    // Roll the entire hug around the sleeper's shoulder. Scale stays one, even at the halfway point.
    const roll = (1 - this.sideNow) * Math.PI / 2;
    this.hugG.rotation.x = -roll;
    this.hugG.position.set(0, .734 * (1 - Math.cos(roll)), .734 * Math.sin(roll));
    this.pig.g.rotation.x = -.28 + roll;
    this.pig.g.rotation.y = .2 + roll;
    this.nodV += ((-0.02 * clamp(acc, -8, 8) * (this.calm ? 0 : 1) - this.nod) * 60 - this.nodV * 7) * dt; this.nod += this.nodV * dt;
    const breathe = this.calm ? 0 : 0.02 * Math.sin(t * 1.05), talk = this.talk * (0.5 + 0.5 * Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 7.3)), sway = 0.05 * Math.sin(t * 0.7) + (this.calm ? 0 : 0.05 * clamp(sp / 4) * Math.sin(t * 9));
    const turnQ = new T.Quaternion().setFromAxisAngle(up, this.look), q = turnQ.multiply(this.headQ); this.head.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(this.nod + breathe + this.talk * 0.05 * Math.sin(t * 5), 0, sway)));
    this.head.position.copy(B.HEAD.at); this.head.position.y += 0.012 * Math.sin(t * 1.05); this.head.position.z = 0.16 * Math.cos(this.look); this.lying.talk(talk); this.hugG.position.y += 0.012 * Math.sin(t * 1.05);
    // z z z
    const f = this.face(), hide = 1 - this.talk;
    this.zeds.forEach((z, i) => { const k = (t * 0.16 + i / 3) % 1, d = V().copy(cam).sub(f).setY(0).normalize(); z.position.set(f.x + 0.25 * Math.sin(k * 5 + i) + d.z * -0.35 * k, f.y + 0.55 + k * 1.5, f.z + d.x * 0.35 * k); z.scale.setScalar((0.45 + k * 1.15) * Math.min(1, k * 8) * Math.min(1, (1 - k) * 7) * hide + 0.001); z.rotation.set(0, Math.atan2(d.x, d.z), 0.25 * Math.sin(k * 6 + i)); });
  }
  private awake(dt: number, t: number, cam: T.Vector3) {
    const c = this.sit.worldToLocal(cam.clone()).sub(this.up.g.position), a = clamp(Math.atan2(c.x, c.z), -1.1, 1.1), q = this.up.g; this.look += (a - this.look) * ease(3, dt); const talk = this.talk * (0.5 + 0.5 * Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 7.3));
    q.rotation.set(0.03 + this.talk * 0.04 * Math.sin(t * 5) + (this.calm ? 0 : 0.015 * Math.sin(t * 1.3)), this.look, -0.045 + 0.03 * Math.sin(t * 0.7), 'YXZ'); this.up.talk(talk); this.blinkT -= dt; this.up.blink(this.blinkT < 0.11); if (this.blinkT < 0) this.blinkT = 2 + ((t * 7.3) % 3); this.lapPig.crown.visible = this.pig.crown.visible;
  }
}
