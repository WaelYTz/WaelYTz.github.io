// Keys, mouse, fingers and gamepad, all turned into the same few wishes.
export interface Hold { x: number; y: number }

export class Input {
  /** keys and stick: x to the right, y forward, both -1..1, seen from the camera */
  move = { x: 0, y: 0 };
  run = false;
  /** camera turning and zoom since the last frame */
  look = { x: 0, y: 0, zoom: 0 };
  /** a finger that is held down: the bed walks towards it */
  hold: Hold | null = null;
  /** true while a hand is turning the camera */
  turning = false;
  touch = matchMedia('(pointer: coarse)').matches;
  onTap: (x: number, y: number) => void = () => {};
  onAct: () => void = () => {};
  onPick: (i: number) => void = () => {};
  onEsc: () => void = () => {};
  /** switched off while a menu is open */
  live = false;
  private keys = new Set<string>();
  private pts = new Map<number, { x: number; y: number; x0: number; y0: number; t: number; moved: boolean; mouse: boolean }>();
  private pinch = 0;
  private gamepads = true;
  private padAct = false;

  constructor(cv: HTMLElement) {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') { if (!document.querySelector('dialog[open]')) { e.preventDefault(); this.onEsc(); } return; } // without preventDefault the browser closes the menu again at once
      if (!this.live) return;
      const inField = (e.target as HTMLElement | null)?.closest?.('button,a,input,select');
      if (/^(Space|Enter|NumpadEnter|KeyE)$/.test(e.code)) { if (inField) return; e.preventDefault(); if (!e.repeat) this.onAct(); return; }
      const d = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (d) { this.onPick(+d[1] - 1); return; }
      this.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
    cv.addEventListener('pointerdown', (e) => {
      if (!this.live || (e.pointerType === 'mouse' && e.button === 1)) return;
      this.touch = e.pointerType !== 'mouse';
      try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ }
      this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false, mouse: e.pointerType === 'mouse' });
      if (this.pts.size === 2) { this.hold = null; this.pinch = this.spread(); for (const p of this.pts.values()) p.moved = true; }
    });
    cv.addEventListener('pointermove', (e) => {
      const p = this.pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (!p.moved && Math.hypot(p.x - p.x0, p.y - p.y0) > (p.mouse ? 5 : 11)) p.moved = true;
      if (p.mouse) { if (p.moved) { this.look.x += dx; this.look.y += dy; this.turning = true; } }
      else if (this.pts.size >= 2) { this.look.x += dx * 0.75; this.look.y += dy * 0.75; this.turning = true; const s = this.spread(); if (this.pinch > 0 && s > 0) this.look.zoom += Math.log(this.pinch / s) * 1.3; this.pinch = s; }
    });
    const up = (e: PointerEvent) => {
      const p = this.pts.get(e.pointerId); if (!p) return;
      this.pts.delete(e.pointerId);
      if (e.type === 'pointerup' && !p.moved && performance.now() - p.t < 320 && this.live) this.onTap(p.x, p.y);
      if (this.pts.size === 0) { this.hold = null; this.turning = false; } else if (this.pts.size === 1) { this.pinch = 0; this.pts.clear(); this.turning = false; }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); if (!this.live) return; this.look.zoom += clampWheel(e) * 0.0011; }, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  private spread() { const [a, b] = [...this.pts.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; }
  clear() { this.keys.clear(); this.pts.clear(); this.hold = null; this.turning = false; this.move.x = this.move.y = 0; }

  update(dt: number) {
    const K = (...c: string[]) => (c.some((k) => this.keys.has(k)) ? 1 : 0);
    let x = 0, y = 0;
    if (this.live) {
      x = K('ArrowRight', 'KeyD') - K('ArrowLeft', 'KeyA'); y = K('ArrowUp', 'KeyW') - K('ArrowDown', 'KeyS');
      const t = K('KeyL') - K('KeyJ'); if (t) this.look.x -= t * dt * 420;
      this.run = !!K('ShiftLeft', 'ShiftRight');
      let pad: Gamepad | null | undefined;
      if (this.gamepads) try { pad = navigator.getGamepads?.().find((g) => g?.connected); }
      catch { this.gamepads = false; }
      if (pad) {
        const z = (v: number) => (Math.abs(v) < 0.18 ? 0 : v); x += z(pad.axes[0] ?? 0); y -= z(pad.axes[1] ?? 0);
        this.look.x -= z(pad.axes[2] ?? 0) * dt * 620; this.look.y -= z(pad.axes[3] ?? 0) * dt * 420;
        const a = !!pad.buttons[0]?.pressed; if (a && !this.padAct) this.onAct(); this.padAct = a; this.run ||= !!pad.buttons[7]?.pressed;
      }
    }
    const l = Math.hypot(x, y); this.move.x = l > 1 ? x / l : x; this.move.y = l > 1 ? y / l : y;
    // one finger held for a moment, or dragged, is a wish to walk there
    this.hold = null;
    if (this.live && this.pts.size === 1) { const p = [...this.pts.values()][0]; if (!p.mouse && (p.moved || performance.now() - p.t > 150)) { p.moved = true; this.hold = { x: p.x, y: p.y }; } }
  }
}
const clampWheel = (e: WheelEvent) => Math.max(-140, Math.min(140, e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY));
