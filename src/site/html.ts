// Small helpers for the pages that are written at build time.
import type { Link } from '../content/projects';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Text for the page: safe, with typographic apostrophes and no lonely last word. */
export const t = (s: string) => {
  const e = esc(s).replace(/'/g, '&rsquo;');
  const i = e.lastIndexOf(' ');
  return i > 40 && e.length - i < 9 ? `${e.slice(0, i)}&nbsp;${e.slice(i + 1)}` : e;
};

export const a = (l: Link, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(l.url)}">${t(l.label)}</a>`;
