// Music (three tunes) and small sounds made on the spot. Silent until the player asks for it.
import calm from '../assets/audio/1-asleep.mp3?url';
import odd from '../assets/audio/2-memory.mp3?url';
import grand from '../assets/audio/3-ego.mp3?url';
import { SAVE, keep } from './save';

export type Tune = 'calm' | 'odd' | 'grand';
const URLS: Record<Tune, string> = { calm, odd, grand };
export type Sound = 'step' | 'pop' | 'bump' | 'bell' | 'paper' | 'cup' | 'creak' | 'yes' | 'no' | 'win' | 'open' | 'hop' | 'whoosh' | 'thud';

class Audio_ {
  private ac: AudioContext | null = null; private out!: GainNode; private tracks: Partial<Record<Tune, HTMLAudioElement>> = {}; private tune: Tune = 'calm'; private noise!: AudioBuffer; private hold = false; private quiet = 1;
  get music() { return SAVE.music; }
  get sound() { return SAVE.sound; }
  set(what: 'music' | 'sound', on: boolean) { SAVE[what] = on; keep(); if (on) this.wake(); if (what === 'music') this.play(this.tune); }
  /** may only be called from a click or a key */
  wake() {
    if (!SAVE.music && !SAVE.sound) return;
    if (!this.ac) { const a = (this.ac = new AudioContext()); this.out = a.createGain(); this.out.gain.value = 0.8; this.out.connect(a.destination); this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    void this.ac.resume(); this.play(this.tune);
  }
  play(t: Tune) {
    this.tune = t; if (!SAVE.music) return; let a = this.tracks[t]; if (!a) { a = this.tracks[t] = new Audio(URLS[t]); a.loop = true; a.volume = 0; a.preload = 'auto'; } if (!this.hold && a.paused) a.play().catch(() => {});
  }
  /** softer while somebody speaks */
  duck(on: boolean) { this.quiet = on ? 0.55 : 1; }
  pause(on: boolean) { this.hold = on; if (on) for (const a of Object.values(this.tracks)) a?.pause(); else if (SAVE.music && this.ac) this.play(this.tune); }
  update(dt: number) {
    for (const [k, a] of Object.entries(this.tracks) as [Tune, HTMLAudioElement][]) { const g = SAVE.music && k === this.tune ? 0.6 * this.quiet : 0, d = g - a.volume; a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * Math.min(Math.abs(d), dt * 0.5))); if (!a.paused && a.volume < 0.004 && g === 0) a.pause(); }
  }
  private tone(f: number, to: number, d: number, g: number, type: OscillatorType = 'triangle', at = 0, cut = 1800) {
    const a = this.ac; if (!a || !SAVE.sound || a.state !== 'running') return; const t = a.currentTime + at, o = a.createOscillator(), v = a.createGain(), l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(l).connect(v).connect(this.out); o.start(t); o.stop(t + d + 0.02);
  }
  private hiss(f: number, d: number, g: number, at = 0, type: BiquadFilterType = 'lowpass', q = 1) {
    const a = this.ac; if (!a || !SAVE.sound || a.state !== 'running') return; const t = a.currentTime + at, n = a.createBufferSource(), v = a.createGain(), l = a.createBiquadFilter(); n.buffer = this.noise; l.type = type; l.frequency.value = f; l.Q.value = q;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(1e-4, t + d); n.connect(l).connect(v).connect(this.out); n.start(t, Math.random() * 0.5, d + 0.05);
  }
  fx(s: Sound, k = 1) {
    if (!SAVE.sound) return; const r = 0.94 + Math.random() * 0.12;
    if (s === 'step') { this.hiss(420 * r, 0.075, 0.13 * k); this.tone(92 * r, 58, 0.08, 0.10 * k, 'sine'); }
    else if (s === 'pop') this.tone(420 * r, 760, 0.09, 0.16 * k, 'sine'); else if (s === 'hop') this.tone(300 * r, 520, 0.12, 0.09 * k, 'sine');
    else if (s === 'bump') { this.tone(150 * r, 70, 0.14, 0.22 * k, 'sine'); this.hiss(700, 0.05, 0.08 * k); } else if (s === 'thud') { this.tone(90 * r, 42, 0.26, 0.34 * k, 'sine'); this.hiss(260, 0.16, 0.14 * k); }
    else if (s === 'bell') { this.tone(1320, 1310, 0.9, 0.09 * k, 'sine', 0, 6000); this.tone(2640, 2620, 0.5, 0.04 * k, 'sine', 0, 8000); } else if (s === 'paper') { this.hiss(3200, 0.16, 0.07 * k, 0, 'bandpass', 0.7); this.hiss(2400, 0.12, 0.05 * k, 0.09, 'bandpass', 0.7); }
    else if (s === 'cup') { this.tone(1900 * r, 1880, 0.16, 0.07 * k, 'sine', 0, 6000); this.hiss(900, 0.22, 0.05 * k); } else if (s === 'creak') { this.tone(210 * r, 330, 0.22, 0.05 * k, 'sawtooth', 0, 900); this.tone(330, 250, 0.12, 0.04 * k, 'sawtooth', 0.2, 900); }
    else if (s === 'yes') { this.tone(523, 523, 0.14, 0.11 * k, 'triangle'); this.tone(784, 784, 0.2, 0.11 * k, 'triangle', 0.09); } else if (s === 'no') { this.tone(330, 300, 0.16, 0.1 * k, 'triangle'); this.tone(247, 230, 0.24, 0.1 * k, 'triangle', 0.13); }
    else if (s === 'win') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.42, 0.12 * k, 'triangle', i * 0.1, 3000)); else if (s === 'open') { this.tone(392, 392, 0.12, 0.08 * k, 'triangle'); this.tone(587, 587, 0.18, 0.08 * k, 'triangle', 0.07); } else if (s === 'whoosh') this.hiss(900, 0.4, 0.09 * k, 0, 'bandpass', 0.6);
  }
  /** one soft note, such as 'D4', 'F#4', 'A3'; pluck is short, held is long. In tune with the music: D E F# A B for calm and odd, D F G A C for grand */
  note(n: string, o: { len?: number; loud?: number; at?: number } = {}) { const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return; const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]]! + (m[2] ? 1 : 0) + 12 * (+m[3] + 1), f = 440 * 2 ** ((k - 69) / 12), g = 0.11 * (o.loud ?? 1), len = o.len ?? 0.7; this.tone(f, f, len, g, 'triangle', o.at ?? 0, 2600); this.tone(f * 2, f * 2, len * 0.6, g * 0.35, 'sine', o.at ?? 0, 5000); }
  /** one syllable of somebody's voice */
  voice(who: string, c: number) {
    if (!SAVE.sound) return; const n = (c * 37) % 60;
    const V: Record<string, () => void> = { wael: () => this.tone(150 + n, 138 + n, 0.09, 0.09, 'triangle', 0, 900), monster: () => { this.tone(78 + n * 0.35, 66, 0.11, 0.17, 'triangle', 0, 700); this.hiss(320, 0.03, 0.04); }, ghost: () => this.tone(760 + n * 4, 860 + n * 4, 0.1, 0.05, 'sine'), shadow: () => this.tone(56 + n * 0.2, 48, 0.14, 0.2, 'sawtooth', 0, 340), twin: () => this.tone(171 + n, 150 + n, 0.1, 0.08, 'square', 0, 700) };
    if (who === 'narrator' || who === 'pig') return; (V[who] ?? (() => { const h = [...who].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 997, 7); this.tone(130 + (h % 9) * 38 + n, 120 + (h % 9) * 38 + n, 0.09, 0.08, h % 2 ? 'triangle' : 'sine', 0, 1200); }))();
  }
}
export const sound = new Audio_();
