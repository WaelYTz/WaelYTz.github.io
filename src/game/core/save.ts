// What the browser remembers. If it is not allowed to, the game simply forgets.
export interface Saved { done: string[]; at: { dream: string; beat: string } | null; music: boolean; sound: boolean; means: boolean; calm: boolean | null; seen: string[]; /** what the bed has on its feet */ wear: '' | 'slippers' | 'stripes' }
const KEY = 'dont-wake-wael.1', fresh = (): Saved => ({ done: [], at: null, music: false, sound: false, means: false, calm: null, seen: [], wear: '' });
export const SAVE: Saved = (() => { try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>) }; } catch { return fresh(); } })();
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch { /* private window */ } }
export function forget() { Object.assign(SAVE, { done: [], at: null, seen: [] }); keep(); }
