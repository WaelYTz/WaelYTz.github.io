// Everything that is text or a button: speech, choices, goals, the list of dreams, cards, pause.
import './ui.css';
import { PROFILE, emailAddress } from '../../content/profile';
import type { Choice, Dream, Line } from '../types';
import { UI as TX } from '../dreams';
import { SAVE, keep } from '../core/save';
import { sound } from '../core/audio';

type Kid = Node | string | null | undefined | false;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, a: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(a)) { if (v == null || v === false) continue; if (k === 'on') for (const [n, f] of Object.entries(v as Record<string, EventListener>)) e.addEventListener(n, f); else if (k === 'class') e.className = String(v); else if (k === 'text') e.textContent = String(v); else e.setAttribute(k, v === true ? '' : String(v)); }
  e.append(...kids.filter((k): k is Node | string => !!k)); return e;
}
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);
const link = (label: string, url: string, cls = 'btn') => { if (url === '#email') return el('a', { class: cls + ' gold', href: `mailto:${emailAddress()}` }, label); const u = url.startsWith(PROFILE.site) ? '/' + url.slice(PROFILE.site.length) : url, out = /^https?:/.test(u); return el('a', { class: cls, href: u, target: out ? '_blank' : null, rel: out ? 'noopener' : null }, label); };
const btn = (label: string, f: () => void, cls = 'btn') => el('button', { class: cls, type: 'button', on: { click: ((e: MouseEvent) => { if (e.detail > 0) (e.currentTarget as HTMLElement).blur(); f(); }) as EventListener } }, label);

/** a stamp with a sleeping pig, and a postmark */
const STAMP = `<svg viewBox="0 0 210 96" width="210" height="96"><g fill="none" stroke="#6b46d6" stroke-width="2.6" opacity=".75"><circle cx="52" cy="50" r="33"/><circle cx="52" cy="50" r="24"/><path d="M88 34q9-7 18 0t18 0 18 0M88 46q9-7 18 0t18 0 18 0M88 58q9-7 18 0t18 0 18 0M88 70q9-7 18 0t18 0 18 0"/></g><text x="52" y="47" font-size="11" font-weight="800" text-anchor="middle" fill="#6b46d6">DREAM</text><text x="52" y="60" font-size="11" font-weight="800" text-anchor="middle" fill="#6b46d6">3:12</text><g transform="rotate(4 168 48)"><rect x="130" y="4" width="76" height="88" fill="#fff" stroke="#1b0e45" stroke-width="3" stroke-dasharray="5 4.2"/><rect x="137" y="11" width="62" height="74" fill="#8f7bf0"/><circle cx="168" cy="54" r="21" fill="#ffb0cb" stroke="#1b0e45" stroke-width="2.6"/><ellipse cx="168" cy="60" rx="9" ry="6.5" fill="#ff8fb4" stroke="#1b0e45" stroke-width="2.2"/><path d="M165 58v4M171 58v4M153 50q4 4 8 0M175 50q4 4 8 0" stroke="#1b0e45" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M155 35l-3-15 9 7 7-10 7 10 9-7-3 15z" fill="#ffc93c" stroke="#1b0e45" stroke-width="2.6" stroke-linejoin="round"/><text x="194" y="82" font-size="10" font-weight="800" text-anchor="end" fill="#fff">5 zZ</text></g></svg>`;

export interface UIHooks { goto(id: string): void; quilt(): void; next(id: string): string | null; /** soft: the world goes on behind the card, but nobody can steer */ paused(on: boolean, soft?: boolean): void; restart(): void; skip(): void; dreams(): Dream[]; calm(on: boolean): void; name(who: string): string }

export class UI {
  readonly root = $('#ui')!; touch = matchMedia('(pointer:coarse)').matches; calm = false; tour = false;
  private bub: HTMLElement; private tail: SVGSVGElement; private A: HTMLElement; private Bb: HTMLElement; private cl: HTMLElement; private mean: HTMLButtonElement; private nx: HTMLButtonElement; private who: HTMLElement; private live: HTMLElement;
  private cur: { l: Line; blocking: boolean; stop: () => boolean; stay: boolean; res: () => void; n: number; t: number; wait: number; done: boolean } | null = null;
  private pk: { box: HTMLElement; stop: () => boolean; res: (i: number) => void } | null = null; private bx: number | null = null; private by = 0; private goalEl: HTMLElement; private act: HTMLButtonElement; private actLabel = ''; private actF: () => void = () => {}; private snd: HTMLButtonElement; private skipB: HTMLButtonElement; private dlg: HTMLDialogElement | null = null;
  /** who is speaking right now, for mouths and the camera */
  get speaker() { return this.cur && !this.cur.done && this.cur.n < this.cur.l.text.length ? this.cur.l.who : null; }
  get talker() { return this.cur?.l.who ?? null; }
  get open() { return !!this.dlg; }
  get choosing() { return !!this.pk; }
  get picksHeight() { return this.pk ? this.pk.box.offsetHeight / innerHeight : 0; }

  constructor(private h: UIHooks) {
    const R = this.root;
    R.append(el('nav', { id: 'bar', 'aria-label': 'Always here' }, btn(TX.list, () => this.list()), link('CV', PROFILE.site + 'resume/'), btn('Contact', () => this.contact()), link('Job page', PROFILE.site), el('button', { class: 'btn', id: 'stop', type: 'button', 'aria-label': 'Pause and settings', on: { click: () => this.pause() } }, el('i'))));
    this.goalEl = el('div', { id: 'goal', hidden: true, role: 'status' }); this.act = el('button', { class: 'btn gold', id: 'act', type: 'button', hidden: true, on: { click: ((e: MouseEvent) => { if (e.detail > 0) this.act.blur(); this.actF(); }) as EventListener } });
    this.snd = btn('', () => { const on = !(SAVE.music || SAVE.sound); sound.set('music', on); sound.set('sound', on); this.sound(); this.toast(on ? TX.soundOn : TX.soundOff); }); this.skipB = btn('Skip', () => this.h.skip()); this.skipB.title = TX.skip; this.skipB.hidden = true;
    this.bub = el('div', { id: 'bub', hidden: true, role: 'group', 'aria-label': 'Speech' }); this.live = el('div', { class: 'sr', 'aria-live': 'polite' });
    this.who = el('span', { class: 'who' }); this.A = el('span', { class: 'a' }); this.Bb = el('span', { class: 'b' }); this.cl = el('p', { class: 'cl', hidden: true });
    this.mean = btn(TX.means, () => { SAVE.means = !SAVE.means; keep(); this.means(); }, 'btn gold mean'); this.nx = el('button', { class: 'btn next', type: 'button', 'aria-label': 'Go on', on: { click: () => this.advance() } }, el('i'));
    this.bub.append(this.who, el('p', { class: 'txt', 'aria-hidden': 'true' }, this.A, this.Bb), this.cl, el('div', { class: 'row' }, this.mean, this.nx));
    this.bub.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) this.advance(); });
    this.tail = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.tail.id = 'tail'; this.tail.setAttribute('aria-hidden', 'true'); this.tail.innerHTML = '<path d="M2 -3 C8 8 6 14 1 19 C12 17 22 10 24 -3"/>'; this.tail.style.display = 'none';
    R.append(this.goalEl, el('div', { id: 'low' }, this.snd, this.skipB), this.act, this.bub, this.tail, this.live); this.sound();
  }
  sound() { const on = SAVE.music || SAVE.sound; this.snd.textContent = on ? 'Sound on' : 'Sound off'; this.snd.setAttribute('aria-pressed', String(on)); }
  canSkip(on: boolean) { this.skipB.hidden = !on; }

  goal(g: string | null, how = '') { const e = this.goalEl; e.hidden = !g; if (!g) return; e.classList.remove('hint'); e.replaceChildren(el('b', { text: g }), el('span', { text: how })); this.again(e); }
  hint(t: string) { const s = this.goalEl.querySelector('span'); if (!s) return; s.textContent = t; this.goalEl.classList.add('hint'); this.again(this.goalEl); sound.fx('open', 0.6); }
  private again(e: HTMLElement) { e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); }
  toast(t: string) { $('#say')?.remove(); const e = el('div', { id: 'say', role: 'status', text: t }); this.root.append(e); setTimeout(() => e.remove(), 4200); }
  /** the one game button */
  action(a: { label: string; sub?: string; act: () => void } | null) { const l = (a?.label ?? '') + (a?.sub ?? ''); if (a) this.actF = a.act; if (l === this.actLabel) return; this.actLabel = l; this.act.hidden = !a; if (a) { this.act.replaceChildren(a.sub ? el('span', {}, a.label, el('small', { text: a.sub })) : a.label, el('kbd', { text: 'space', 'aria-hidden': 'true' })); this.again(this.act); } }
  press() { if (!this.act.hidden) { this.actF(); return true; } return false; }

  say(l: Line, blocking: boolean, stop: () => boolean, stay: boolean): Promise<void> {
    const cap = l.who === 'narrator', b = this.bub; this.who.textContent = this.h.name(l.who); this.who.hidden = cap || !this.who.textContent; b.classList.toggle('cap', cap); b.classList.toggle('loud', l.text === l.text.toUpperCase() && /[A-Z]{3}/.test(l.text));
    this.A.textContent = ''; this.Bb.textContent = l.text; this.mean.hidden = !l.means || this.tour; this.cl.textContent = l.means ?? ''; this.nx.hidden = stay; this.nx.classList.remove('go'); b.hidden = false; this.bx = null; this.live.textContent = `${this.who.textContent ? this.who.textContent + ': ' : ''}${l.text}`; this.means();
    return new Promise((res) => { this.cur = { l, blocking, stop, stay, res, n: this.calm ? 1e9 : 0, t: 0, wait: 0, done: false }; if (this.calm) this.letters(); });
  }
  private means() { const m = !!this.cl.textContent && (SAVE.means || this.tour); this.cl.hidden = !m; this.mean.setAttribute('aria-pressed', String(m)); }
  /** next line, or the whole line at once while it is still being written */
  advance(): boolean { const c = this.cur; if (!c || c.done) return false; if (c.n < c.l.text.length) { c.n = 1e9; this.letters(); return true; } if (c.stay) return false; this.finish(); return true; }
  private finish() { const c = this.cur; if (!c || c.done) return; c.done = true; if (!c.stay || c.stop()) { this.bub.hidden = true; this.tail.style.display = 'none'; this.cur = null; } c.res(); }
  private letters() { const c = this.cur!, k = Math.min(c.n, c.l.text.length); this.A.textContent = c.l.text.slice(0, k); this.Bb.textContent = c.l.text.slice(k); }
  hush() { if (this.cur) { this.cur.stay = false; this.finish(); } this.bub.hidden = true; this.tail.style.display = 'none'; this.cur = null; }
  /** at: where the speaker's mouth is on the screen, or null */
  update(dt: number, at: { x: number; y: number } | null) {
    const c = this.cur;
    if (c && !c.done) {
      if (c.stop()) this.finish();
      else if (c.n < c.l.text.length) { c.t -= dt; while (c.t <= 0 && c.n < c.l.text.length) { const ch = c.l.text[c.n++]; c.t += /[.!?]/.test(ch) ? 0.11 : ch === ',' ? 0.08 : 0.029; if (/[a-z0-9]/i.test(ch) && c.n % 3 === 1) sound.voice(c.l.who, ch.charCodeAt(0)); } this.letters(); }
      else { c.wait += dt; if (c.stay) { if (c.wait > 0.15) this.finish(); } else { this.nx.classList.add('go'); if (!c.blocking && c.wait > 1.3 + c.l.text.length * 0.034 + (SAVE.means && c.l.means ? c.l.means.length * 0.045 : 0)) this.finish(); } }
    }
    if (this.pk?.stop()) { this.pk.box.remove(); this.pk = null; }
    if (this.bub.hidden) return;
    const b = this.bub, w = b.offsetWidth, h = b.offsetHeight, W = innerWidth, H = innerHeight, small = W <= 900, top = small ? (this.goalEl.hidden ? 62 : this.goalEl.offsetTop + this.goalEl.offsetHeight + 8) : 66, low = H - 14 - (this.pk ? this.pk.box.offsetHeight + 12 : small ? 74 : 10); let gx: number, gy: number, tail = false;
    if (b.classList.contains('cap') || !at) { gx = (W - w) / 2; gy = Math.max(top, low - h - (this.pk ? 0 : small ? 8 : 34)); }
    else { gx = Math.max(12, Math.min(W - w - 12, at.x - Math.min(70, w * 0.3))); gy = at.y - h - 26; tail = true; if (gy < top) { gy = top; if (at.y < top + h + 8) tail = false; } if (gy + h > low) { gy = Math.max(top, low - h); tail = at.y > gy + h + 6; } }
    if (this.bx === null || this.calm) { this.bx = gx; this.by = gy; } else { const k = Math.min(1, dt * 9); if (Math.abs(gx - this.bx) > 1) this.bx += (gx - this.bx) * k; if (Math.abs(gy - this.by) > 1) this.by += (gy - this.by) * k; }
    b.style.transform = `translate(${Math.round(this.bx)}px,${Math.round(this.by)}px)`; this.tail.style.display = tail ? '' : 'none'; if (tail && at) this.tail.style.transform = `translate(${Math.round(Math.max(this.bx + 26, Math.min(this.bx + w - 54, at.x - 14)))}px,${Math.round(this.by + h - 3)}px)`;
  }
  choose(list: Choice[], stop: () => boolean): Promise<number> {
    this.pk?.box.remove(); return new Promise((res) => {
      const box = el('div', { id: 'picks', role: 'group', 'aria-label': 'Choose' }), done = (i: number) => { if (this.pk?.box !== box) return; box.remove(); this.pk = null; this.hush(); res(i); };
      list.forEach((c, i) => box.append(el('button', { class: 'btn pick', type: 'button', on: { click: () => done(i) } }, el('kbd', { text: String(i + 1), 'aria-hidden': 'true' }), el('span', { text: c.text }))));
      box.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const B = [...box.querySelectorAll('button')], k = B.indexOf(document.activeElement as HTMLButtonElement); B[(k + d + B.length) % B.length].focus(); });
      this.root.append(box); this.pk = { box, stop, res: done }; if (!this.touch) (box.firstElementChild as HTMLElement).focus({ preventScroll: true });
    });
  }
  pick(i: number) { if (this.pk && i < this.pk.box.children.length) this.pk.res(i); }

  private show(kids: Kid[], foot: Kid[], o: { label: string; onClose?: () => void; soft?: boolean }) {
    this.shut(); const d = el('dialog', { 'aria-label': o.label }), x = el('button', { class: 'btn x', type: 'button', 'aria-label': 'Close', on: { click: () => d.close() } }, '×');
    d.append(x, el('div', { class: 'in', tabindex: '-1', autofocus: true }, ...kids)); if (foot.some(Boolean)) d.append(el('div', { class: 'foot' }, ...foot));
    d.addEventListener('close', () => { const mine = this.dlg === d; d.remove(); if (mine) { this.dlg = null; this.h.paused(false); o.onClose?.(); } }); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); this.dlg = d; if (o.soft) d.classList.add('side'); this.h.paused(true, o.soft); d.showModal(); sound.fx('open');
  }
  shut() { const d = this.dlg; if (!d) return; this.dlg = null; d.close(); d.remove(); this.h.paused(false); }
  private facts(d: Dream) { const c = d.clean; return [el('p', { class: 'stamp', text: c.result }), el('p', {}, el('b', { text: TX.cardPart + ': ' }), c.part), el('ul', {}, ...c.what.map((w) => el('li', { text: w }))), c.links.length ? el('div', { class: 'links' }, ...c.links.map((l) => link(l.label, l.url))) : null]; }
  /** the end of a dream */
  result(d: Dream, on: () => void) { const nx = this.h.next(d.id); this.show([el('h2', {}, el('small', { text: TX.card }), d.title), ...this.facts(d)], [nx ? btn(TX.cardNext, () => { this.shut(); this.h.goto(nx); }, 'btn gold') : null, btn(TX.cardBack, () => { this.shut(); this.h.quilt(); }), btn(TX.list, () => this.list())], { label: `${d.title}: ${TX.card}`, onClose: on, soft: true }); this.dlg!.dataset.dialog = 'result'; sound.fx('win'); }
  /** a dream that is only a postcard: the picture is the running game, seen through a hole in the card */
  postcard(d: Dream, lines: Line[], on: () => void) {
    this.shut(); const pic = el('div', { class: 'pic', 'aria-hidden': 'true' }), dl = el('dialog', { class: 'card', 'aria-label': `Postcard: ${d.title}` }), mail = el('div', { class: 'mail', 'aria-hidden': 'true' }); mail.innerHTML = STAMP;
    const said = lines.map((l, i) => { const n = l.who === 'narrator' || l.who === 'wael' ? '' : this.h.name(l.who); return el('div', { class: 'say', style: `animation-delay:${this.calm ? 0 : 0.35 + i * 0.7}s` }, el('p', {}, n ? el('b', { text: n + ': ' }) : null, l.text), l.means ? el('p', { class: 'cl', text: l.means }) : null); });
    dl.append(pic, el('div', { class: 'back', tabindex: '-1', autofocus: true }, mail, el('h2', {}, el('small', { text: 'Greetings from' }), d.place), el('div', { class: 'says' }, ...said, el('p', { class: 'by', text: 'Wael (asleep)' })), el('div', { class: 'links' }, btn(TX.card, () => { this.shut(); this.result(d, on); }, 'btn gold'), btn(TX.cardBack, () => dl.close()))));
    dl.addEventListener('close', () => { const mine = this.dlg === dl; dl.remove(); if (mine) { this.dlg = null; this.h.paused(false); on(); } }); document.body.append(dl); this.dlg = dl; this.pic = pic; dl.dataset.dialog = 'postcard'; this.h.paused(true, true); dl.showModal(); sound.fx('paper');
  }
  private pic: HTMLElement | null = null;
  /** how far the middle of the picture moves to the left while a card stands at the right side */
  get aside() { const d = this.dlg; return d?.classList.contains('side') && innerWidth >= 1000 ? d.getBoundingClientRect().left / innerWidth - 1 : 0; }
  get hole() { if (!this.pic?.isConnected) return null; const r = this.pic.getBoundingClientRect(); return { x: ((r.left + r.width / 2) / innerWidth) * 2 - 1, y: 1 - ((r.top + r.height / 2) / innerHeight) * 2, h: r.height / innerHeight, a: r.width / r.height }; }
  /** the facts without playing */
  clean(d: Dream) { this.show([el('h2', {}, el('small', { text: d.place }), d.title), ...this.facts(d)], [btn('Play this dream', () => { this.shut(); this.h.goto(d.id); }, 'btn gold'), btn(TX.list, () => this.list())], { label: d.title }); }
  list() {
    this.show([el('h2', { text: TX.list }), el('p', { text: 'Every dream is one real project. Play it, or just read the facts.' }), el('ul', { class: 'list' }, ...this.h.dreams().map((d) => el('li', {}, el('b', {}, d.title, SAVE.done.includes(d.id) ? ' ★' : ''), el('span', { text: d.clean.result }), el('div', { class: 'two' }, btn(TX.listPlay, () => { this.shut(); this.h.goto(d.id); }, 'btn gold'), btn(TX.listCard, () => this.clean(d))))))], [link('CV', PROFILE.site + 'resume/'), link('Job page', PROFILE.site), btn('Contact', () => this.contact())], { label: TX.list });
  }
  contact() {
    const m = emailAddress(), ok = el('span', { role: 'status' }), copy = btn('Copy the address', () => { navigator.clipboard?.writeText(m).then(() => (ok.textContent = TX.copied), () => (ok.textContent = m)); });
    this.show([el('h2', { text: 'Write to Wael' }), el('p', { text: 'Open to internships and to remote freelance work in AI.' }), el('div', { class: 'links' }, el('a', { class: 'btn gold', href: `mailto:${m}` }, m), copy), el('p', {}, ok), el('div', { class: 'links' }, link('LinkedIn', PROFILE.links.linkedin), link('GitHub', PROFILE.links.github), link('Kaggle', PROFILE.links.kaggle), link('CV', PROFILE.site + 'resume/'))], [btn(TX.resume, () => this.shut())], { label: 'Contact' });
  }
  pause() {
    if (this.dlg) return; const sw = (label: string, get: () => boolean, set: (on: boolean) => void) => { const b = btn('', () => { set(!get()); paint(); }), paint = () => { b.textContent = get() ? 'on' : 'off'; b.setAttribute('aria-pressed', String(get())); b.setAttribute('aria-label', `${label}: ${get() ? 'on' : 'off'}`); }; paint(); return el('div', { class: 'sw' }, el('span', { text: label }), b); };
    const how = this.touch ? [TX.controlsTouch, 'Two fingers turn the view. Pinch to zoom.'] : [TX.controlsKeys, 'A click on the ground also walks there. Shift runs.', 'Drag with the mouse to turn the view, use the wheel to zoom. J and L turn it too.', 'Number keys pick an answer.'];
    this.show([el('h2', { text: TX.paused }), sw('Music', () => SAVE.music, (on) => { sound.set('music', on); this.sound(); }), sw('Sounds', () => SAVE.sound, (on) => { sound.set('sound', on); this.sound(); }), sw('Less movement', () => this.calm, (on) => this.h.calm(on)), sw('Always show what it means', () => SAVE.means, (on) => { SAVE.means = on; keep(); this.means(); }), el('h3', { text: 'How to play' }), el('ul', {}, ...how.map((t) => el('li', { text: t })))], [btn(TX.resume, () => this.shut(), 'btn gold'), btn(TX.list, () => this.list()), btn('Start this dream again', () => { this.shut(); this.h.restart(); }), document.fullscreenEnabled ? btn('Full screen', () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen(); }) : null], { label: 'Pause' });
  }
}
