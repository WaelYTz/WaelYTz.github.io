// One frame: shapes into colour + normal + id + depth, then the ink pass on top.
import * as T from 'three';
import { LIGHTS, P, PF, PV, SHADES, U } from './ink';
import { V, clamp, hex } from './geo';

export interface Lamp { at: T.Vector3; r: number; col: [number, number, number]; on: number }
export interface Shade { x: number; z: number; /** half length and half width */ rx: number; rz: number; /** direction of the long side */ a: number }

export class Gfx {
  readonly r: T.WebGLRenderer;
  readonly scene = new T.Scene();
  readonly cam = new T.PerspectiveCamera(38, 1, 0.3, 260);
  /** the lamps near the camera light the scene, 8 at a time; the first one is the lantern and also glows */
  readonly lamps: Lamp[] = [];
  readonly shades: Shade[] = [];
  /** moves the middle of the picture up or down, -1..1, to make room for the speech panel */
  shift = 0;
  calm = false;
  q: number; maxQ: number;
  tris = 0; calls = 0; gpu = 0; ms = 16.7;
  private fixed: boolean;
  private rt!: T.WebGLRenderTarget;
  private flat = new T.Scene(); private none = new T.Camera();
  private timer: { ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number }; q: WebGLQuery[] } | null = null;
  private n = 0; private sum = 0; private slow = 0; private good = 0; private tried = false; private locked = false;
  private lastDir = V(0, 0, -1); private lastPos = V();

  constructor(readonly canvas: HTMLCanvasElement, o: { dpr?: number; igpu?: boolean; timing?: boolean } = {}) {
    this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: o.igpu ? 'low-power' : 'high-performance' });
    this.r.autoClear = false; this.r.info.autoReset = false; this.r.setPixelRatio(1); this.r.setClearColor(0x000000, 1);
    this.fixed = !!o.dpr;
    this.maxQ = o.dpr ?? Math.min(devicePixelRatio || 1, 1.5);
    // Avoid allocating all four buffers at 4K on the very first frame.
    // Aim for 1080p within the existing scale limits, then adapt to frame time.
    const start = Math.sqrt(1920 * 1080 / Math.max(1, innerWidth * innerHeight));
    this.q = this.fixed ? this.maxQ : Math.min(this.maxQ, Math.max(.62, start));
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new T.Mesh(tri, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: PV, fragmentShader: PF, uniforms: P, depthTest: false, depthWrite: false })); m.frustumCulled = false; this.flat.add(m);
    if (o.timing) { const ext = this.r.getContext().getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null; if (ext) this.timer = { ext, q: [] }; }
    this.size(); addEventListener('resize', () => this.size());
  }
  size() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), W = Math.round(w * this.q), H = Math.round(h * this.q);
    this.r.setSize(W, H, false); this.rt?.depthTexture?.dispose(); this.rt?.dispose();
    this.rt = new T.WebGLRenderTarget(W, H, { count: 2, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
    P.tC.value = this.rt.textures[0]; P.tN.value = this.rt.textures[1]; P.tD.value = this.rt.depthTexture; P.uR.value.set(W, H); P.uS.value = Math.max(H / 900, (W / 1600) * 0.62);
    this.cam.aspect = w / h;
  }
  /** Link both passes together before drawing. Otherwise the first frame
   * waits for each program in sequence while the portfolio is animating. */
  async prepare() {
    const r = this.r;
    const previous = r.getRenderTarget();
    try {
      r.setRenderTarget(this.rt);
      const room = r.compileAsync(this.scene, this.cam);
      r.setRenderTarget(null);
      await Promise.all([room, r.compileAsync(this.flat, this.none)]);
    } finally {
      r.setRenderTarget(previous);
    }
  }
  /** what the picture fades to */
  cover(h = '#2a1a6e') { P.uFadeC.value.set(...hex(h)); }
  /** 0 is covered, 1 is the picture */
  set fade(k: number) { P.uFade.value = k; }
  get fade() { return P.uFade.value; }

  /** only a part of the window shows the picture (a postcard): its middle in -1..1, its height as a part of the window, its shape */
  side = 0;
  hole: { x: number; y: number; h: number; a: number } | null = null;
  /** put the camera somewhere; also keeps the pencil lines still on the things while the camera turns */
  aim(pos: T.Vector3, look: T.Vector3) {
    const c = this.cam; c.position.copy(pos); c.lookAt(look); const o = this.hole; c.fov = o ? (Math.atan((0.3443 / o.h) * Math.max(1, 1.3 / o.a)) * 360) / Math.PI : 38; c.updateProjectionMatrix(); if (o) { c.projectionMatrix.elements[8] -= o.x; c.projectionMatrix.elements[9] -= o.y; } else { c.projectionMatrix.elements[8] -= this.side; c.projectionMatrix.elements[9] += this.shift; } c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
    const d = look.clone().sub(pos), L = d.length(), n = d.clone().divideScalar(L), f = (900 / 2) / Math.tan((c.fov * Math.PI) / 360);
    const right = V(1, 0, 0).transformDirection(c.matrixWorld), up = V(0, 1, 0).transformDirection(c.matrixWorld), dd = n.clone().sub(this.lastDir), dp = pos.clone().sub(this.lastPos);
    if (dp.length() < 4) { P.uO.value.x += (dd.dot(right) + dp.dot(right) / L) * f; P.uO.value.y += (dd.dot(up) + dp.dot(up) / L) * f; if (Math.abs(P.uO.value.x) > 9e3) P.uO.value.x %= 1024; if (Math.abs(P.uO.value.y) > 9e3) P.uO.value.y %= 1024; }
    this.lastDir.copy(n); this.lastPos.copy(pos);
  }

  render(t: number) {
    const R = this.r, gl = R.getContext() as WebGL2RenderingContext, cam = this.cam;
    R.info.reset(); U.uT.value = t; U.uCam.value.copy(cam.position); P.uF.value = this.calm ? 1 : Math.floor(t * 7) % 97;
    P.uIVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    const L = this.lamps.slice(1).filter((l) => l.on > 0).sort((a, b) => a.at.distanceTo(cam.position) - b.at.distanceTo(cam.position)); if (this.lamps[0]) L.unshift(this.lamps[0]);
    for (let i = 0; i < LIGHTS; i++) { const l = L[i]; if (l) { P.uL.value[i].set(l.at.x, l.at.y, l.at.z, l.r * l.on); P.uLc.value[i].set(...l.col); } else P.uL.value[i].set(0, -99, 0, 0); }
    if (this.lamps[0]) { const g = this.lamps[0].at.clone().project(cam); P.uGl.value.set(g.x * 0.5 + 0.5, g.y * 0.5 + 0.5, g.z < 1 && this.lamps[0].on > 0 ? 26 : 0); } else P.uGl.value.z = 0;
    for (let i = 0; i < SHADES; i++) { const s = this.shades[i]; if (s && s.rx > 0.01) { U.uShA.value[i].set(s.x, s.z, Math.cos(s.a), Math.sin(s.a)); U.uShB.value[i].set(1 / s.rx, 1 / s.rz); } else U.uShB.value[i].set(99, 99), U.uShA.value[i].set(1e4, 1e4, 1, 0); }
    let tq: WebGLQuery | null = null;
    if (this.timer) {
      const Q = this.timer;
      if (Q.q.length && gl.getQueryParameter(Q.q[0], gl.QUERY_RESULT_AVAILABLE)) { const a = Q.q.shift()!; if (!gl.getParameter(Q.ext.GPU_DISJOINT_EXT)) this.gpu += (gl.getQueryParameter(a, gl.QUERY_RESULT) / 1e6 - this.gpu) * 0.1; gl.deleteQuery(a); }
      if (Q.q.length < 6) { tq = gl.createQuery(); gl.beginQuery(Q.ext.TIME_ELAPSED_EXT, tq); }
    }
    R.setRenderTarget(this.rt); R.clear(); R.render(this.scene, cam); this.tris = R.info.render.triangles; this.calls = R.info.render.calls;
    R.setRenderTarget(null); R.render(this.flat, this.none);
    if (tq) { gl.endQuery(this.timer!.ext.TIME_ELAPSED_EXT); this.timer!.q.push(tq); }
  }
  /** call once per frame with the real time since the last one: lowers the resolution when the chip cannot keep up */
  watch(sec: number) {
    // Loading a stage or restoring a tab is not evidence of sustained GPU load.
    if (sec > 0.25) { this.n = this.sum = 0; return; }
    this.sum += Math.min(sec, 0.05); if (++this.n < 50) return;
    const ms = (this.sum / this.n) * 1000; this.n = this.sum = 0; this.ms = ms; if (this.fixed) return;
    if (ms > 18.6) { this.good = 0; if (++this.slow >= 2 && this.q > 0.62) { if (this.tried) this.locked = true; this.q = clamp(this.q * 0.87, 0.62, this.maxQ); this.slow = 0; this.size(); } }
    else { this.slow = 0; if (ms < 17.3 && this.q < this.maxQ && !this.locked && ++this.good > 10) { this.good = 0; this.tried = true; this.q = Math.min(this.maxQ, this.q * 1.12); this.size(); } }
  }
}
