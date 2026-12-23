// Starts the game, moves between dreams, and runs one frame after the other.
// For testing: /play/?dream=socks &beat=<id> &bot (plays by itself) &speed=3 &dpr=1 (fixed resolution) &igpu &stats &calm &title (stay on the title)
import * as T from 'three';
import { ASIDES, CAST, DREAMS, HINTS, ORDER, TOUR } from './dreams';
import type { Choice, Dream, Line } from './types';
import { Gfx } from './gfx/render';
import { PALETTES, applyPalette, U } from './gfx/ink';
import { Geo, V, clamp, ease, wrap } from './gfx/geo';
import { INK } from './gfx/ink';
import { Bed, type Wish } from './core/bed';
import { Camera } from './core/camera';
import { Input } from './core/input';
import { Story } from './core/story';
import { SAVE, keep } from './core/save';
import { sound, type Tune } from './core/audio';
import { Kit, type Scene, type StageDef } from './stages/kit';
import { souvenirs } from './core/souvenirs';
import { UI } from './ui/ui';

const STAGES = import.meta.glob('./stages/*/index.ts') as Record<string, () => Promise<{ default: StageDef }>>;
const hasStage = (id: string) => `./stages/${id}/index.ts` in STAGES;
const Q = new URLSearchParams(location.search), SPEED = Math.max(1, Math.min(8, Number(Q.get('speed')) || 1)), dreamOf = (id: string) => DREAMS.find((d) => d.id === id);

class Game {
  gfx: Gfx; inp: Input; cam: Camera; bed = new Bed(); ui: UI; story: Story; kit: Kit | null = null; scene: Scene | null = null; id = ''; t = 0; calm = false;
  private last = 0; private paused = false; private titled = true; private talking = false; private to: { x: number; z: number; r: number; done?: () => void; stuck: number; run: boolean; script?: boolean } | null = null; private fadeTo = 1; private turn = 0; private ring: T.Mesh; private shotBy = ''; private helping = false; private driving = 0; private statEl: HTMLElement | null = null; private holdT = 0; frames = 0;

  constructor(cv: HTMLCanvasElement) {
    this.gfx = new Gfx(cv, { dpr: Number(Q.get('dpr')) || undefined, igpu: Q.has('igpu'), timing: Q.has('stats') }); this.inp = new Input(cv); this.cam = new Camera(this.gfx); this.gfx.scene.add(this.bed.g, ...this.bed.zeds); this.gfx.lamps.push(this.bed.lamp); this.gfx.shades.push(this.bed.shade);
    const g = new Geo(); g.set('#ffc93c', 251, 5).lathe([[0.34, 0], [0.42, 0.03], [0.5, 0]], 26); this.ring = g.mesh(INK.solid); this.ring.visible = false; this.gfx.scene.add(this.ring);
    this.ui = new UI({ goto: (id) => (this.titled ? this.start(id) : void this.enter(id)), quilt: () => (this.titled ? this.start('hub') : void this.enter('hub')), next: (id) => { const i = ORDER.indexOf(id); return [...ORDER.slice(i + 1), ...ORDER.slice(0, i)].find((x) => !SAVE.done.includes(x)) ?? null; }, paused: (on, soft) => { this.paused = on && !soft; this.inp.live = !on && !this.titled; if (on) this.inp.clear(); }, restart: () => void this.enter(this.id), skip: () => { const d = dreamOf(this.id); if (d) { this.story.stop(); this.ui.hush(); this.cam.show(null); this.ui.result(d, () => void this.enter('hub')); } }, dreams: () => ORDER.map((id) => dreamOf(id)!).filter(Boolean), calm: (on) => this.setCalm(on, true), name: (w) => (CAST as Record<string, { name: string }>)[w]?.name ?? w });
    this.story = new Story({
      say: (l, b, stop, stay) => this.ui.say(l, b, stop, stay), choose: (c, stop) => this.ui.choose(c, stop), goal: (g, how) => this.ui.goal(g, how), hint: (t) => this.ui.hint(t), inside: (s) => !!this.kit?.world.inside(s, this.bed.x, this.bed.z),
      before: (b) => this.scene?.before?.(b.id), begin: (b) => { this.shotBy = ''; this.cam.show(null); this.scene?.beat?.(b.id); }, line: (l, i, b) => { this.scene?.line?.(l, i, b); }, pick: (b, i, c) => this.scene?.pick?.(b, i, c), pose: (w, p) => this.pose(w, p),
      talking: (on) => { this.talking = on; sound.duck(on); if (on) this.to = null; else if (this.shotBy === 'auto') { this.shotBy = ''; this.cam.show(null); } }, end: (d) => this.done(d),
    });
    this.inp.onAct = () => this.press(); this.inp.onPick = (i) => { if (!this.paused) this.ui.pick(i); }; this.inp.onEsc = () => { if (!this.ui.open && !this.titled) this.ui.pause(); }; this.inp.onTap = (x, y) => this.tap(x, y);
    this.bed.onStep = (x, z, k) => { sound.fx('step', 0.5 + 0.5 * k); if (k > 0.75 && !this.calm) this.kit?.puff(x, z, 1, 0.05); };
    addEventListener('visibilitychange', () => sound.pause(document.hidden)); if (Q.has('stats')) { this.statEl = document.createElement('div'); this.statEl.id = 'stats'; document.body.append(this.statEl); }
    this.setCalm(Q.has('calm') || (SAVE.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches), false);
  }
  setCalm(on: boolean, save: boolean) { this.calm = this.gfx.calm = this.cam.calm = this.bed.calm = this.ui.calm = on; if (this.kit) this.kit.calm = on; document.documentElement.classList.toggle('calm', on); if (save) { SAVE.calm = on; keep(); } }

  private fade(k: number) { this.fadeTo = k; return new Promise<void>((r) => { const f = () => (Math.abs(this.gfx.fade - k) < 0.02 ? r() : setTimeout(f, 16)); f(); }); }
  /** build the place; the story is not touched. false: somebody went somewhere else in the meantime */
  private async place(id: string, my: number, card = '') {
    const def = (await STAGES[`./stages/${id}/index.ts`]()).default; if (my !== this.turn) return false; this.kit?.clear(); this.scene?.dispose?.(); this.scene = null; const b = this.bed;
    const k = new Kit(this.gfx, b, this.cam, this.story); k.calm = this.calm; k.from = this.id; k.visit = (x) => void this.enter(x); k.walk = (x, z, r, run) => this.go(x, z, r, run, true);
    k.become = async (x, colour) => { const now = this.turn; this.talking = true; this.gfx.cover(colour); await this.fade(0); if (now === this.turn && (await this.place(x, now))) { void this.fade(1).then(() => this.gfx.cover()); this.talking = false; } };
    b.pose = 'stand'; b.corners = null; b.who = 'asleep'; b.pig.g.visible = b.pig.crown.visible = true; b.lamp.on = 1; b.walk = 4.3; b.run = 7; b.wear(SAVE.wear); this.cam.roof = 1e9; U.uBed.value.w = 1; this.cam.show(null);
    const mood = dreamOf(id)?.mood ?? 'calm', p = def.palette ?? mood; applyPalette(typeof p === 'string' ? PALETTES[p] : typeof p === 'function' ? p(card) : p); this.kit = k; k.card = card; this.arrive(); const s = await def.build(k); await k.ready(); if (my !== this.turn) return false; this.scene = s; this.gfx.scene.add(k.root); this.id = card || id; b.put(...s.start, k.world); this.keepsakes(); this.cam.behind(b); sound.play((def.tune ?? mood) as Tune); return true;
  }
  /** small things the bed brought home */
  private kept: T.Group | null = null;
  private keepsakes() { this.kept?.removeFromParent(); this.kept = souvenirs(SAVE.done); this.bed.body.add(this.kept); }
  /** go into a dream; without a stage of its own it plays as a postcard in the hub */
  async enter(id: string, beat?: string, quiet = false) {
    const my = ++this.turn, from = this.id, card = !hasStage(id) && id !== 'hub' ? id : '', d = dreamOf(id)!; if (!this.titled) { document.body.classList.add('play'); this.inp.live = true; }
    this.story.stop(); this.ui.hush(); this.ui.tour = false; this.driving = 0; this.to = null; this.talking = true; this.ui.action(null); this.gfx.cover(); if (this.kit) await this.fade(0); if (my !== this.turn) return;
    if (!(await this.place(card ? 'postcard' : id, my, card))) return; this.ui.canSkip(!!d && id !== 'hub' && !card && !this.titled); this.gfx.fade = 0; this.talking = false; if (this.titled) { this.fadeTo = 1; return; }
    if (card) { await this.postcard(d, my); return; } void this.fade(1); if (!quiet) this.tell(id, beat ?? (id === 'hub' && from && from !== 'hub' && from !== 'opening' ? d.beats[0].id : undefined));
  }
  private tell(id: string, beat?: string) { void this.story.play({ default: dreamOf(id)!, asides: ASIDES[id], hints: HINTS[id] }, beat); }
  private async postcard(d: Dream, my: number) {
    void this.fade(1); this.talking = true; await new Promise((r) => setTimeout(r, 500)); if (my !== this.turn) return; if (!SAVE.done.includes(d.id)) SAVE.done.push(d.id); keep();
    this.ui.postcard(d, [...d.intro, ...d.end], () => void this.enter('hub'));
  }
  private done(d: Dream) { if (d.id === 'hub') return; if (d.id === 'opening') { if (this.id === 'hub') { this.ui.canSkip(false); this.tell('hub'); } else void this.enter('hub'); return; } this.ui.result(d, () => void this.enter('hub')); }
  private pose(who: string, p: string) { if (who === 'bed') { if (p === 'up') this.bed.pose = 'stand'; else if (p === 'down') this.bed.pose = 'lie'; else if (p === 'slippers' || p === 'stripes') { SAVE.wear = p; keep(); this.bed.wear(p); } } const a = this.kit?.actors[who]; if (a) a.pose = p; this.scene?.pose?.(who, p); }

  /** the title is over */
  start(id: string, beat?: string) { this.titled = false; this.bed.walk = 4.3; this.arrive(); document.body.classList.add('play'); sound.wake(); if (this.id === id && this.scene) { this.inp.live = true; this.ui.canSkip(id !== 'hub'); this.cam.show(null); this.to = null; this.tell(id, beat); } else void this.enter(id, beat); }
  private press() { if (this.paused || this.titled) return; if (this.driving) { this.stopTour(); return; } if (this.talking && this.ui.advance()) return; if (this.ui.choosing) return; if (this.ui.press()) return; this.ui.advance(); }
  private tap(x: number, y: number) {
    if (this.paused || this.titled || !this.kit) return; if (this.driving) { this.stopTour(); return; } if (this.talking && !this.ui.choosing) { this.ui.advance(); return; }
    let best: string | null = null, bd = 1e9; for (const n of this.kit.notices) { const s = this.screen(n.at); if (!s) continue; const d = Math.hypot(s.x - x, s.y - y), r = Math.max(34, (n.r * innerHeight) / (n.at.distanceTo(this.gfx.cam.position) * 0.7)); if (d < r && d < bd) { bd = d; best = n.key; } } if (best) { this.story.aside(best, true); sound.fx('pop'); return; } if (this.talking) return;
    const p = this.ground(x, y); if (p) { this.go(p.x, p.z, 0.5); this.ring.position.set(p.x, p.y + 0.06, p.z); this.ring.visible = true; this.ring.userData.t = 0; }
  }
  private ground(x: number, y: number) { const c = this.gfx.cam, d = V((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1, 0.5).unproject(c).sub(c.position).normalize(), p = c.position.clone(); for (let i = 0; i < 400; i++) { p.addScaledVector(d, 0.2); const h = this.kit!.world.H(p.x, p.z); if (p.y <= h) return V(p.x, h, p.z); } return null; }
  private screen(at: T.Vector3) { const p = at.clone().project(this.gfx.cam); return p.z < 1 ? { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight } : null; }
  private mouth(who: string | null) { if (!who || who === 'narrator') return null; if (who === 'wael' || who === 'wael-awake') return this.bed.face().add(V(0, 0.35, 0)); if (who === 'pig') return this.bed.face(); return this.kit?.actors[who]?.mouth() ?? null; }
  /** walk there by itself; script: nobody can stop it, not even a conversation */
  go(x: number, z: number, r = 0.6, run = false, script = false) { this.to?.done?.(); return new Promise<void>((done) => { this.to = { x, z, r, done, stuck: 0, run, script }; }); }
  /** behind the title: the bed takes a stroll */
  private lap = 0;
  private stroll() {
    const b = this.bed, L = [[2.4, -8], [7.6, -17.5], [2.6, -28], [-5.6, -22.6], [-5.4, -9.5]]; if (!this.calm && !this.to && this.id === 'hub') { b.walk = 2.7; const p = L[this.lap++ % L.length]; void this.go(p[0], p[1], 1.6, false, true); }
    const wide = innerWidth > innerHeight * 1.05, side = this.cam.right(); this.cam.show({ at: V(b.x + b.fx * b.v, b.y + (wide ? 1.5 : 3.9), b.z + b.fz * b.v).addScaledVector(side, wide ? -3 : 0), yaw: wrap(b.yaw + Math.PI + 0.62), pitch: 0.27, dist: wide ? 9.4 : 8.8, speed: 1 });
  }

  private wish(dt: number): Wish | null {
    const I = this.inp, m = I.move; if ((m.x || m.y || I.hold) && this.driving) this.stopTour(); const script = !!this.to?.script; if (!script && ((this.talking && !this.driving) || this.kit?.held)) return null;
    if (!script && (m.x || m.y)) { this.arrive(); const r = this.cam.right(), a = this.cam.ahead(); return { x: r.x * m.x + a.x * m.y, z: r.z * m.x + a.z * m.y, run: I.run }; }
    if (!script && I.hold) { this.arrive(); this.holdT += dt; const s = this.screen(V(this.bed.x, this.bed.y + 0.4, this.bed.z)); if (!s) return null; const dx = I.hold.x - s.x, dy = (s.y - I.hold.y) * 1.35, l = Math.hypot(dx, dy); if (l < 34) return null; const k = clamp((l - 30) / 70), r = this.cam.right(), a = this.cam.ahead(); return { x: ((r.x * dx + a.x * dy) / l) * k, z: ((r.z * dx + a.z * dy) / l) * k, run: l > 230 }; } this.holdT = 0;
    const g = this.to; if (!g) return null; let dx = g.x - this.bed.x, dz = g.z - this.bed.z; const l = Math.hypot(dx, dz); if (l < g.r) { this.arrive(); return null; }
    g.stuck = Math.abs(this.bed.v) < 0.5 ? g.stuck + dt : Math.max(0, g.stuck - dt); if (g.stuck > (this.driving || this.helping ? 12 : 2.2)) { this.arrive(); return null; } dx /= l; dz /= l; let ax = dx, az = dz;
    // steer round what stands in the way
    for (const s of this.kit!.world.solids) { if (s.off) continue; const sx = s.x - this.bed.x, sz = s.z - this.bed.z, f = sx * dx + sz * dz, q = sx * dz - sz * dx, R = s.r + 1.35; if (f < -0.3 || f > 5.5 + s.r || f > l + 0.5 || Math.abs(q) > R) continue; const k = (1 - f / (6 + s.r)) * (1 - Math.abs(q) / R) * 2.6, side = q >= 0 ? -1 : 1; ax += dz * side * k; az -= dx * side * k; }
    const n = Math.hypot(ax, az) || 1, k = clamp(l / 1.6, 0.35, 1); return { x: (ax / n) * k, z: (az / n) * k, run: g.run || (l > 9 && !!this.driving) };
  }
  private arrive() { const g = this.to; if (!g) return; this.to = null; this.ring.visible = false; g.done?.(); }

  // ---- "Let the bed drive": one minute, seven stops
  async tour() {
    this.titled = false; this.arrive(); document.body.classList.add('play'); sound.wake(); await this.enter('hub', undefined, true); const my = (this.driving = this.turn), live = () => this.driving === my && this.turn === my; this.talking = true; this.inp.live = true; this.ui.tour = true; this.cam.low = 0.36; this.ui.goal('Let the bed drive.', 'Press any key or touch to take over.');
    for (const s of TOUR) { const p = this.kit!.world.spots[s.dream] ?? this.kit!.world.spots.door; if (p) void this.go(p.x, p.z, 2.4, true); this.bed.run = Math.hypot(p.x - this.bed.x, p.z - this.bed.z) > 26 ? 9.5 : 7; const until = this.t + s.seconds; void this.ui.say(s.line, true, () => !live() || this.t > until, false); while (live() && this.t < until) await new Promise((r) => setTimeout(r, 50)); if (!live()) return; }
    this.stopTour(false); this.ui.contact();
  }
  private stopTour(toast = true) { if (!this.driving) return; this.driving = 0; this.cam.low = 0; this.ui.tour = false; this.ui.hush(); this.arrive(); this.talking = false; if (toast) this.ui.toast('You have the bed.'); this.tell('hub', 'choose'); }

  /** plays the current beat with the real controls: the test robot, and the help for people who are stuck */
  async help() {
    const b = this.story.now; if (!b || this.helping) return; this.helping = true; const same = () => this.story.now === b;
    try { const m = /^reach:([\w-]+)$/.exec(b.win); if (this.scene?.bot) await this.scene.bot(b.id); if (same() && m) { const s = this.kit?.world.spots[m[1]]; if (s) await this.go(s.x, s.z, Math.max(0.5, s.r * 0.5)); } else if (same() && !this.scene?.bot && !/^(talk|choice)$/.test(b.win)) for (let i = 0; i < 12 && same(); i++) { this.ui.press(); await new Promise((r) => setTimeout(r, 700)); } } finally { this.helping = false; }
  }
  /** the whole dream by itself; used by the tests */
  async bot() { let seen = ''; const tried = new Map<string, number>(); for (;;) { await new Promise((r) => setTimeout(r, 90)); if (this.ui.open || this.titled) { document.querySelector<HTMLButtonElement>('[data-dialog=postcard] .gold')?.click(); continue; } if (this.ui.choosing) { const k = this.story.beat, n = tried.get(k) ?? 0, c = this.story.choices; tried.set(k, n + 1); await new Promise((r) => setTimeout(r, 500)); this.ui.pick(n % Math.max(1, c.length)); continue; } if (this.talking) { this.ui.advance(); this.ui.advance(); continue; } if (this.story.now && (seen !== this.story.beat || !this.helping)) { seen = this.story.beat; void this.help(); } } }

  loop = (now: number) => {
    requestAnimationFrame(this.loop); const raw = this.last ? (now - this.last) / 1000 : 0.016; if (this.paused && raw < 0.2) return; this.last = now; const dt = this.paused ? 0 : Math.min(0.05, raw); this.t += SPEED > 1 ? 0 : dt; this.frames++; const { kit, scene } = this; sound.update(raw); if (!kit || !scene) return;
    if (this.paused && this.fadeTo > this.gfx.fade) this.gfx.fade = Math.min(this.fadeTo, this.gfx.fade + raw * 2.2);
    for (let i = 0; i < SPEED; i++) this.tick(dt);
    this.gfx.render(this.t); if (!this.paused) this.gfx.watch(raw); if (this.statEl && this.frames % 20 === 0) this.statEl.textContent = `${this.gfx.ms.toFixed(1)} ms  gpu ${this.gfx.gpu.toFixed(1)}\nq ${this.gfx.q.toFixed(2)}  ${this.gfx.canvas.width}x${this.gfx.canvas.height}\n${this.gfx.tris} tris ${this.gfx.calls} calls\n${this.id} ${this.story.beat}`;
  };
  private tick(dt: number) {
    const { bed, kit, scene } = this; if (!kit || !scene) return; if (SPEED > 1) this.t += dt; this.gfx.fade = this.gfx.fade + clamp(this.fadeTo - this.gfx.fade, -dt * 3.2, dt * 2.2);
    if (dt > 0) {
      if (this.titled) this.stroll(); this.gfx.hole = this.ui.hole; this.gfx.side += (this.ui.aside - this.gfx.side) * ease(3.5, dt); this.inp.update(dt); const sp = this.ui.speaker; bed.talk += ((sp === 'wael' || sp === 'wael-awake' ? 1 : 0) - bed.talk) * ease(12, dt); for (const a of Object.values(kit.actors)) a.talk += ((sp === a.id ? 0.35 + 0.65 * Math.abs(Math.sin(this.t * 11) * Math.sin(this.t * 7.1)) : 0) - a.talk) * ease(18, dt);
      bed.update(dt, this.t, this.wish(dt), kit.world, this.gfx.cam.position); kit.world.step(dt, bed.pushers()); scene.update?.(dt, this.t); kit.update(dt); this.story.update(dt); U.uBed.value.set(bed.x, bed.y + 1, bed.z, 1);
      for (const n of kit.notices) if (n.near && !n.seen && Math.hypot(n.at.x - bed.x, n.at.z - bed.z) < n.near) { n.seen = true; this.story.aside(n.key); }
      if (this.ring.visible) { this.ring.userData.t += dt; this.ring.scale.setScalar(1 + 0.12 * Math.sin(this.ring.userData.t * 6)); }
      this.frame(); this.cam.panel = this.ui.picksHeight; this.cam.update(dt, this.inp, bed, kit.world);
      const tk = this.ui.talker, at = this.mouth(tk); this.ui.update(dt, at ? this.screen(at) : null); const a = this.titled || this.driving || (this.talking && !this.ui.choosing) ? null : (scene.action?.() ?? kit.near); this.ui.action(a ?? (this.story.stuck && !this.talking && !this.helping ? { label: 'Let the bed do it', act: () => void this.help() } : null));
    }
  }
  /** when somebody speaks and the stage has no view of its own, show both of them */
  private frame() {
    if (!this.talking || this.driving || (this.cam.shot && this.shotBy !== 'auto')) return; const w = this.ui.talker, a = w ? this.kit!.actors[w] : null; if (!a) return; if (this.shotBy === 'auto:' + a.id) return;
    const dx = a.x - this.bed.x, dz = a.z - this.bed.z, l = Math.hypot(dx, dz), back = Math.atan2(-dx, -dz), tall = innerWidth / innerHeight < 0.8, off = tall ? 0.35 : 0.85, s = wrap(this.cam.yaw - back) >= 0 ? 1 : -1;
    this.cam.show({ at: V(this.bed.x + dx * 0.5, this.bed.y + 1.2 + a.head * 0.25, this.bed.z + dz * 0.5), yaw: wrap(back + off * s), pitch: 0.26, dist: 5.6 + l * 0.75 }); this.shotBy = 'auto';
  }
}

async function boot() {
  const go = document.querySelector<HTMLButtonElement>('#go')!, say = (t: string) => (go.textContent = t); const cv = document.querySelector<HTMLCanvasElement>('#c')!; let ok = false; try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch { /* no */ }
  if (!ok || Q.has('nogl')) { document.querySelector<HTMLElement>('#nogl')!.hidden = false; document.querySelector<HTMLElement>('#title')!.hidden = true; return; }
  const g = new Game(cv); (window as unknown as { game: Game }).game = g; const want = Q.get('dream') ?? location.hash.slice(1), first = SAVE.done.length || SAVE.at || !hasStage('opening') ? 'hub' : 'opening';
  requestAnimationFrame(g.loop); say('Fluffing the pillow... 60%'); await g.enter(want && hasStage(want) && !Q.has('title') ? want : 'hub'); say('Walk the bed'); go.removeAttribute('aria-disabled'); go.addEventListener('click', () => g.start(first)); document.querySelector('#drive')!.addEventListener('click', () => void g.tour()); document.querySelector('#facts')!.addEventListener('click', () => g.ui.list());
  if (want && dreamOf(want) && !Q.has('title')) g.start(want, Q.get('beat') ?? undefined); if (Q.has('bot')) void g.bot(); (window as unknown as { ready: number }).ready = 1;
}
void boot();
export type { Choice, Line };
