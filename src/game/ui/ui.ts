// Everything that is text or a button: speech, choices, goals, the list of dreams, cards, pause.
import './ui.css';
import { PROFILE, emailAddress } from '../../content/profile';
import type { Choice, Dream, Line } from '../types';
import { UI as TX } from '../dreams';
import { sunriseCard } from './sunrise';
import { hangCharms } from './teatime';
import { hasGarland, hasSunrise, dreamLink } from '../../content/night';
import { patchArt } from './patches';
import { SAVE, keep, forget } from '../core/save';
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

export interface UIHooks { canHelp(): boolean; help(): void; goto(id: string): void; quilt(): void; next(id: string): string | null; /** soft: the world goes on behind the card, but nobody can steer */ paused(on: boolean, soft?: boolean): void; restart(): void; skip(): void; dreams(): Dream[]; calm(on: boolean): void; name(who: string): string }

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
    const pause = btn('', () => this.pause());
    pause.id = 'stop';
    pause.setAttribute('aria-label', 'Pause and settings');
    pause.append(el('i'));
    R.append(el('nav', { id: 'bar', 'aria-label': 'Always here' }, btn('Map', () => this.map()), btn(TX.list, () => this.list()), link('CV', PROFILE.site + 'resume/'), pause));
    this.goalEl = el('div', { id: 'goal', hidden: true, role: 'status' }); this.act = el('button', { class: 'btn gold', id: 'act', type: 'button', hidden: true, on: { click: ((e: MouseEvent) => { if (e.detail > 0) this.act.blur(); this.actF(); }) as EventListener } });
    this.snd = btn('', () => { const on = !(SAVE.music || SAVE.sound); sound.set('music', on); sound.set('sound', on); this.sound(); this.toast(on ? TX.soundOn : TX.soundOff); }); this.skipB = btn('Skip', () => this.h.skip()); this.skipB.title = TX.skip; this.skipB.hidden = true;
    this.bub = el('div', { id: 'bub', hidden: true, role: 'group', 'aria-label': 'Speech' }); this.live = el('div', { class: 'sr', 'aria-live': 'polite' });
    this.who = el('span', { class: 'who' }); this.A = el('span', { class: 'a' }); this.Bb = el('span', { class: 'b' }); this.cl = el('p', { class: 'cl', hidden: true });
    this.mean = btn(TX.means, () => { SAVE.means = !SAVE.means; keep(); this.means(); }, 'btn gold mean'); this.nx = btn('', () => this.advance(), 'btn next');
    this.nx.setAttribute('aria-label', 'Go on');
    this.nx.append(el('i'));
    this.bub.append(this.who, el('p', { class: 'txt', 'aria-hidden': 'true' }, this.A, this.Bb), this.cl, el('div', { class: 'row' }, this.mean, this.nx));
    this.bub.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) this.advance(); });
    this.tail = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.tail.id = 'tail'; this.tail.setAttribute('aria-hidden', 'true'); this.tail.innerHTML = '<path d="M2 -3 C8 8 6 14 1 19 C12 17 22 10 24 -3"/>'; this.tail.style.display = 'none';
    this.assist(false);
    this.low=el('div',{id:'low'},this.snd,this.skipB,this.helper);
    R.append(this.goalEl, this.low, this.act, this.bub, this.tail, this.live); this.sound();
  }
  sound() { const on = SAVE.music || SAVE.sound; this.snd.textContent = on ? 'Sound on' : 'Sound off'; this.snd.setAttribute('aria-pressed', String(on)); }
  decorateTitle() {
    hangCharms((scene, label) => {
      this.show([scene], [], { label });
      this.dlg!.classList.add('tea-secret');
    }, () => this.dlg?.close());
  }
  canSkip(on: boolean) { this.skipB.hidden = !on; }

  goal(g: string | null, how = '') { const e = this.goalEl; e.hidden = !g; if (!g) return; e.classList.remove('hint'); e.replaceChildren(el('b', { text: g }), el('span', { text: how })); this.again(e); }
  hint(t: string) { const s = this.goalEl.querySelector('span'); if (!s) return; s.textContent = t; this.goalEl.classList.add('hint'); this.again(this.goalEl); sound.fx('open', 0.6); }
  private again(e: HTMLElement) { e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); }
  toast(t: string) { $('#say')?.remove(); const e = el('div', { id: 'say', role: 'status', text: t }); this.root.append(e); setTimeout(() => e.remove(), 4200); }
  /** the one game button */
  action(a: { label: string; sub?: string; act: () => void } | null) { const l = (a?.label ?? '') + (a?.sub ?? ''); if (a) this.actF = a.act; if (l === this.actLabel) return; this.actLabel = l; this.act.hidden = !a; if (a) { this.act.replaceChildren(a.sub ? el('span', {}, a.label, el('small', { text: a.sub })) : a.label, el('kbd', { text: 'space', 'aria-hidden': 'true' })); this.again(this.act); } }
  press() { if (!this.act.hidden) { this.actF(); return true; } return false; }

  say(l: Line, blocking: boolean, stop: () => boolean, stay: boolean): Promise<void> {
    this.hush();
    this.bub.scrollTop = 0;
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
      else if (c.n < c.l.text.length) { const previous = c.n; c.t -= dt; while (c.t <= 0 && c.n < c.l.text.length) { const ch = c.l.text[c.n++]; c.t += /[.!?]/.test(ch) ? 0.11 : ch === ',' ? 0.08 : 0.029; if (/[a-z0-9]/i.test(ch) && c.n % 3 === 1) sound.voice(c.l.who, ch.charCodeAt(0)); } if (previous !== c.n) this.letters(); }
      else { c.wait += dt; if (c.stay) { if (c.wait > 0.15) this.finish(); } else { this.nx.classList.add('go'); if (!c.blocking && c.wait > 1.3 + c.l.text.length * 0.034 + (SAVE.means && c.l.means ? c.l.means.length * 0.045 : 0)) this.finish(); } }
    }
    if (this.pk?.stop()) this.pk.res(0);
    if (this.bub.hidden) return;
    const b = this.bub, w = b.offsetWidth, W = innerWidth, H = innerHeight, small = W <= 900, top = this.goalEl.hidden ? 66 : Math.max(66,this.goalEl.offsetTop + this.goalEl.offsetHeight + 8), low = H - 14 - (this.pk ? this.pk.box.offsetHeight + 12 : small ? Math.max(74, this.low.offsetHeight) + 9 : 10); let gx: number, gy: number, tail = false;
    b.style.maxHeight = Math.max(76,low - top) + 'px';
    const h = b.offsetHeight;
    if (this.tour || b.classList.contains('cap') || !at || (W < H && c?.l.belowOnPhone)) { gx = (W - w) / 2; gy = Math.max(top, low - h - (this.pk ? 0 : small ? 8 : 34)); }
    else { gx = Math.max(12, Math.min(W - w - 12, at.x - Math.min(70, w * 0.3))); gy = at.y - h - 26; tail = true; if (gy < top) { gy = top; if (at.y < top + h + 8) tail = false; } if (gy + h > low) { gy = Math.max(top, low - h); tail = at.y > gy + h + 6; } }
    if (this.bx === null || this.calm) { this.bx = gx; this.by = gy; } else { const k = Math.min(1, dt * 9); if (Math.abs(gx - this.bx) > 1) this.bx += (gx - this.bx) * k; if (Math.abs(gy - this.by) > 1) this.by += (gy - this.by) * k; }
    b.style.transform = `translate(${Math.round(this.bx)}px,${Math.round(this.by)}px)`; this.tail.style.display = tail ? '' : 'none'; if (tail && at) this.tail.style.transform = `translate(${Math.round(Math.max(this.bx + 26, Math.min(this.bx + w - 54, at.x - 14)))}px,${Math.round(this.by + h - 3)}px)`;
  }
  choose(list: Choice[], stop: () => boolean): Promise<number> {
    this.pk?.res(0); return new Promise((res) => {
      const box = el('div', { id: 'picks', role: 'group', 'aria-label': 'Choose' }), done = (i: number) => { if (this.pk?.box !== box) return; box.remove(); this.pk = null; this.hush(); res(i); };
      list.forEach((c, i) => box.append(el('button', { class: 'btn pick', type: 'button', on: { click: () => done(i) } }, el('kbd', { text: String(i + 1), 'aria-hidden': 'true' }), el('span', { text: c.text }))));
      box.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const B = [...box.querySelectorAll('button')], k = B.indexOf(document.activeElement as HTMLButtonElement); B[(k + d + B.length) % B.length].focus(); });
      this.root.append(box); this.pk = { box, stop, res: done }; if (!this.touch) (box.firstElementChild as HTMLElement).focus({ preventScroll: true });
    });
  }
  pick(i: number) { if (this.pk && i < this.pk.box.children.length) this.pk.res(i); }

  private show(kids: Kid[], foot: Kid[], o: { label: string; onClose?: () => void; soft?: boolean }) {
    this.shut(true); if(o.onClose) this.exitCard=o.onClose; const d = el('dialog', { 'aria-label': o.label }), x = el('button', { class: 'btn x', type: 'button', 'aria-label': 'Close', on: { click: () => d.close() } }, '×');
    d.append(x, el('div', { class: 'in', tabindex: '-1', autofocus: true }, ...kids)); if (foot.some(Boolean)) d.append(el('div', { class: 'foot' }, ...foot));
    d.addEventListener('close', () => { const mine = this.dlg === d; d.remove(); if (mine) { this.dlg = null; this.h.paused(false); const leave = this.exitCard; this.exitCard = undefined; leave?.(); } }); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); this.dlg = d; if (o.soft) d.classList.add('side'); this.h.paused(true, o.soft); d.showModal(); sound.fx('open');
  }
  shut(preserveExit=false) { if (!preserveExit) this.exitCard = undefined; const d = this.dlg; if (!d) return; this.dlg = null; d.close(); d.remove(); this.h.paused(false); }
  private exitCard?: () => void;
  private low: HTMLElement;
  private helper = btn('Bed assist', () => this.h.help(), 'btn help');
  assist(show: boolean) { if (this.helper.hidden === show) this.helper.hidden = !show; }

  stopCard(n:number,total:number,d:Dream,stop:()=>void) {
    const c = d.clean.links[0];
    this.goal('Tour · ' + n + ' / ' + total, d.title);
    this.goalEl.append(el('div',{class:'trip'}, c && link(c.label,c.url),btn(TX.driveStop,stop)));
  }

  private copyDream(d: Dream) {
    const url = new URL(dreamLink(d.id), location.origin).href;
    const copy = btn('Copy link', async () => {
      try {
        await navigator.clipboard.writeText(url);
        copy.textContent = 'Copied!';
        window.setTimeout(() => { copy.textContent = 'Copy link'; }, 2000);
      } catch {
        if (!copy.isConnected) return;
        const field = el('input', { class: 'dream-url', 'aria-label': 'Link to ' + d.title, readonly: true, value: url });
        copy.replaceWith(field);
        field.select();
      }
    });
    copy.title = 'Copy a link to ' + d.title;
    copy.setAttribute('aria-live','polite');
    return copy;
  }

  map() {
    const dreams = this.h.dreams();
    const grid = el('div',{class:'squares'});
    const night = dreams.filter(d=>d.id!=='morning');
    const count = night.filter(d=>SAVE.done.includes(d.id)).length;
    const initial = dreams.find(d=>d.id===SAVE.at?.dream) ?? dreams.find(d=>!SAVE.done.includes(d.id)) ?? dreams[0];
    const info = el('section',{class:'postit','aria-live':'polite'});
    const choose = (d:Dream) => {
      for (const tile of grid.children) tile.setAttribute('aria-pressed', String((tile as HTMLElement).dataset.dream === d.id));
      const done = SAVE.done.includes(d.id);
      info.replaceChildren(el('small',{text:done ? '★ Finished' : d.id==='morning' ? 'Finale' : d.place}),
        el('h3',{text:d.title}),el('p',{text:d.clean.result}),
        el('div',{class:'links'},btn(done ? 'Play again' : 'Play', () => { this.shut(); this.h.goto(d.id); },'btn gold'),
          this.copyDream(d),btn('Facts',()=>this.clean(d))));
    };
    for (const d of dreams) {
      const art = patchArt(d.id);
      const tile=btn('',()=>choose(d),'patch');
      const star=SAVE.done.includes(d.id);
      tile.style.backgroundColor=art.cloth;
      tile.dataset.dream=d.id;
      tile.setAttribute('aria-label',d.title+(star ? ', finished':''));
      tile.innerHTML=art.svg;
      tile.append(el('span',{text:art.name}));
      if(star) tile.append(el('b',{'aria-hidden':'true'},'★'));
      grid.append(tile);
    }
    choose(initial);
    this.show([el('h2',{},el('small',{text:'The quilt'}),'Dream map'),
      el('p',{class:'counter'},el('b',{text:count+' / '+night.length}), count===night.length ? ' Star garland earned!' : ' dreams complete.'),
      el('div',{class:'atlas'},grid,info)],
      [hasSunrise(SAVE.done) ? btn('See the ending',()=>this.sunrise(), 'btn gold') :
        hasGarland(SAVE.done) ? btn('Wake Wael',()=>{this.shut();this.h.goto('morning');},'btn gold') : null,
        btn('Quilt',()=>{this.shut(); this.h.quilt();}),btn('All facts',()=>this.list()),link('Portfolio','/')],{label:'Dream map'});
    this.dlg!.classList.add('quilt');
  }

  private reset() {
    this.show([el('h2',{text:'Start a new night?'}),el('p',{text:'This clears the dreams, keepsakes and footwear saved in this browser. Your sound and motion settings stay the same.'})],
      [btn('Keep this night',()=>this.shut(),'btn gold'),btn('Clear and restart',()=>{forget();this.shut();this.h.goto('opening');})], {label:'Reset progress'});
  }

  sceneError(id:string) {
    this.show([el('h2',{text:'The dream couldn’t open.'}),
      el('p',{text:'Your stars are still here. Try the scene again or pick another dream.'})],
      [link('Reopen scene',dreamLink(id),'btn gold'),btn('Dream map',()=>this.map()),link('Portfolio','/')],
      {label:'Dream unavailable',onClose:()=>this.h.quilt()});
  }

  private facts(d: Dream) { const c = d.clean; return [el('p', { class: 'stamp', text: c.result }), el('p', {}, el('b', { text: TX.cardPart, class:'credit' }), c.part), el('ul', {}, ...c.what.map((w) => el('li', { text: w }))), el('div', { class: 'links' }, ...c.links.map((l) => link(l.label, l.url)), this.copyDream(d))]; }
  /** A real win can complete the night in any order. Skipping still just opens the facts. */
  won(d:Dream, on:()=>void) {
    if (hasSunrise(SAVE.done) && !SAVE.seen.includes('sunrise')) {
      this.sunrise(on,d);
    } else this.result(d,on);
  }

  private sunrise(on?:()=>void,last?:Dream) {
    if(!SAVE.seen.includes('sunrise')) {SAVE.seen.push('sunrise');keep();}
    const art=el('div',{class:'sunrise-art'});
    art.innerHTML=sunriseCard(SAVE.done,!this.calm);
    const file=el('a',{class:'btn keepsake',download:'Waels-11-dreams.svg',
      href:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sunriseCard(SAVE.done))},'Save postcard');
    this.show([art,
      el('h2',{},'The bed made it home.'),
      el('p', {class:'letter'},'“I woke up with eleven stars sewn into my blanket. I asked the pig who did it. He pointed at you.”'),
      el('p',{class:'signed'},'Thanks for the ride.  — Wael'),
      el('p',{class:'route'},'Your patches hang in the order you earned them.')],
      [link('Portfolio at sunrise','/#sunrise','btn gold'),file,
        btn('Dream map',()=>this.map()), last ? btn('Project facts',()=>this.clean(last)) : null],
      {label:'The bed made it home',onClose:on});
    this.dlg!.classList.add('sunrise-end');
    this.dlg!.prepend(el('div',{class:'postmark',text:'★  11 dreams and a sunrise'}));
    this.dlg!.dataset.dialog='result';
    sound.fx('win');
  }

  result(d: Dream, on: () => void) {
    const dawn=hasGarland(SAVE.done) && !SAVE.done.includes('morning');
    const nx=dawn?'morning':this.h.next(d.id);
    this.show([dawn && el('p',{class:'last-star'},'★  11 of 11 dreams! Wake Wael to see the ending.'),
        el('h2', {}, el('small', { text: TX.card }), d.title), ...this.facts(d)],
      [nx ? btn(dawn?'Wake Wael':TX.cardNext, () => { this.shut(); this.h.goto(nx); }, 'btn gold') :
          hasSunrise(SAVE.done) ? btn('See the ending',()=>this.sunrise(on,d),'btn gold') : null,
        btn(TX.cardBack, () => { this.shut(); this.h.quilt(); }), btn(TX.list, () => this.list())],
      { label: d.title+' · '+TX.card, onClose: on, soft: true });
    this.dlg!.dataset.dialog = 'result';
    sound.fx('win');
  }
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
    this.show([el('h2', { text: TX.list }), el('p', { text: 'Jump into any dream or read the story behind it.' }), el('ul', { class: 'list' }, ...this.h.dreams().map((d) => el('li', {}, el('b', {}, d.title, SAVE.done.includes(d.id) ? ' ★' : ''), el('span', { text: d.clean.result }), el('div', { class: 'two' }, btn(TX.listPlay, () => { this.shut(); this.h.goto(d.id); }, 'btn gold'), btn(TX.listCard, () => this.clean(d))))))], [link('CV', PROFILE.site + 'resume/'), link('Portfolio', PROFILE.site), btn('Contact', () => this.contact())], { label: TX.list });
  }
  contact() {
    const m = emailAddress(), ok = el('span', { role: 'status' }), copy = btn('Copy the address', () => { if (!navigator.clipboard) { ok.textContent = m; return; } navigator.clipboard.writeText(m).then(() => (ok.textContent = TX.copied), () => (ok.textContent = m)); });
    this.show([el('h2', { text: 'Write to Wael' }), el('p', { text: PROFILE.wants }), el('div', { class: 'links' }, el('a', { class: 'btn gold', href: `mailto:${m}` }, m), copy), el('p', {}, ok), el('div', { class: 'links' }, link('LinkedIn', PROFILE.links.linkedin), link('GitHub', PROFILE.links.github), link('Kaggle', PROFILE.links.kaggle), link('CV', PROFILE.site + 'resume/'))], [btn('Close', () => this.dlg?.close())], { label: 'Contact' });
  }
  pause() {
    if (this.dlg) return; const sw = (label: string, get: () => boolean, set: (on: boolean) => void) => { const b = btn('', () => { set(!get()); paint(); }), paint = () => { b.textContent = get() ? 'on' : 'off'; b.setAttribute('aria-pressed', String(get())); b.setAttribute('aria-label', `${label}: ${get() ? 'on' : 'off'}`); }; paint(); return el('div', { class: 'sw' }, el('span', { text: label }), b); };
    const mixer = (channel: 'music' | 'sound') => {
      const music = channel === 'music';
      const key = music ? 'musicGain' : 'effectsGain';
      const label = music ? 'Music' : 'Effects';
      const level = Math.round(SAVE[key] * 100);
      const value = el('span', { class: 'level', text: level + '%', 'aria-hidden': true });
      const slider = el('input', { type: 'range', 'aria-label': label + ' volume', min: 0, max: 100, value: level });
      slider.addEventListener('input', () => {
        sound.setGain(key, slider.valueAsNumber / 100);
        value.textContent = slider.value + '%';
      });
      const controls = el('div', { class: 'mix', hidden: !SAVE[channel] }, slider, value);
      const row = sw(label, () => SAVE[channel], (on) => {
        sound.set(channel, on);
        controls.hidden = !on;
        this.sound();
      });
      if (music) row.firstElementChild!.append(el('small', { text: ' · ' + sound.trackName }));
      row.classList.add('channel');
      row.append(controls);
      return row;
    };
    const how = this.touch ? [TX.controlsTouch, 'Two fingers turn the view. Pinch to zoom.'] : [TX.controlsKeys, 'A click on the ground also walks there. Shift runs.', 'Drag with the mouse to turn the view, use the wheel to zoom. J and L turn it too.', 'Number keys pick an answer. M opens the map.'];
    const fullscreen = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        this.shut();
      } catch { this.shut(); this.toast('Full screen is unavailable here.'); }
    };
    this.show([
      el('h2', { text: TX.paused }),
      this.h.canHelp() && btn('Let the bed help with this step',()=>{this.shut();this.h.help();},'btn gold'),
      mixer('music'),
      sound.effectsAvailable && mixer('sound'),
      sw('Less movement', () => this.calm, (on) => this.h.calm(on)),
      sw('Always show what it means', () => SAVE.means, (on) => { SAVE.means = on; keep(); this.means(); }),
      el('h3', { text: 'How to play' }), el('ul', {}, ...how.map((t) => el('li', { text: t }))),
      el('div',{class:'links'},
        btn('Restart dream', () => { this.shut(); this.h.restart(); }),
        document.fullscreenEnabled ? btn(document.fullscreenElement?'Exit full screen':'Full screen',fullscreen) : null,
        btn('Contact',()=>this.contact()),link('Portfolio','/'),btn('Reset progress',()=>this.reset()))
    ], [btn(TX.resume, () => this.shut(), 'btn gold'), btn('Map',()=>this.map()), btn(TX.list, () => this.list())], { label: 'Pause' });
  }
}
