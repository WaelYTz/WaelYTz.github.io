// What the browser remembers. If it is not allowed to, the game simply forgets.
export interface Saved { done: string[]; at: { dream: string; beat: string } | null; music: boolean; sound: boolean; musicGain: number; effectsGain: number; means: boolean; calm: boolean | null; seen: string[]; /** what the bed has on its feet */ wear: '' | 'slippers' | 'stripes' }
import { SAVE_KEY as KEY } from '../../content/night';
const fresh = (): Saved => ({ done: [], at: null, music: false, sound: false, musicGain: .56, effectsGain: .76, means: false, calm: null, seen: [], wear: '' });
// Older saves may contain postcards. Those can still be replayed from the map.
export const SAVE: Saved = (() => {
  const save = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
    const strings = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))] : [];
    save.done = strings(old.done);
    save.seen = strings(old.seen);
    if (typeof old.at?.dream === 'string' && typeof old.at.beat === 'string') save.at = old.at;
    for (const key of ['sound','music','means','calm'] as const) if (typeof old[key] === 'boolean') save[key] = old[key]!;
    for (const key of ['musicGain','effectsGain'] as const) {
      const v = old[key];
      if (typeof v === 'number' && Number.isFinite(v)) save[key] = Math.max(0, Math.min(1, v));
    }
    if (old.wear === 'slippers' || old.wear === 'stripes') save.wear = old.wear;
  } catch { /* storage might be blocked */ }
  return save;
})();
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch { /* private window */ } }
export function forget() { Object.assign(SAVE, { done: [], at: null, seen: [], wear: '' }); keep(); }
