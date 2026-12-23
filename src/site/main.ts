// All the script the first page and the CV need. First: put the email address together in the visitor's browser.
import { emailAddress } from '../content/profile';

const address = emailAddress();
for (const el of document.querySelectorAll<HTMLAnchorElement>('a[data-mail]')) {
  el.href = `mailto:${address}`;
  if ('address' in el.dataset) el.textContent = address;
}
const said = document.querySelector('[data-said]');
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  b.hidden = false;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      b.textContent = 'Copied';
    } catch {
      b.textContent = 'Select it by hand';
    }
    if (said) said.textContent = b.textContent;
    setTimeout(() => (b.textContent = 'Copy'), 2500);
  });
}

// The first screen: Wael looks at the pointer, the layers follow it a little, and when nobody moves he nods off.
const hero = document.querySelector<HTMLElement>('.hero');
const turn = hero?.querySelector('.turn');
if (hero && turn && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const names = ['--px', '--py', '--gx', '--gy'];
  const now = [0, 0, 0, 0];
  const goal = [0, 0, 0, 0];
  let frame = 0;
  let last = performance.now();
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const step = () => {
    let far = 0;
    names.forEach((n, i) => {
      const d = goal[i] - now[i];
      now[i] += d * (i > 1 ? 0.15 : 0.07);
      far = Math.max(far, Math.abs(d));
      hero.style.setProperty(n, now[i].toFixed(3));
    });
    frame = far > 0.004 ? requestAnimationFrame(step) : 0;
  };
  const aim = (...to: number[]) => {
    to.forEach((v, i) => (goal[i] = clamp(v)));
    frame ||= requestAnimationFrame(step);
  };
  const wake = () => {
    last = performance.now();
    hero.classList.remove('dozy', 'asleep');
  };
  addEventListener('pointermove', (e) => {
    wake();
    if (e.pointerType === 'touch' || scrollY > innerHeight) return;
    const r = turn.getBoundingClientRect();
    aim(
      (e.clientX / innerWidth) * 2 - 1,
      (e.clientY / innerHeight) * 2 - 1,
      (e.clientX - r.left - r.width / 2) / (innerWidth * 0.3),
      (e.clientY - r.top - r.height * 0.32) / (innerHeight * 0.4),
    );
  }, { passive: true });
  for (const e of ['scroll', 'keydown', 'pointerdown']) addEventListener(e, wake, { passive: true });
  // no pointer to look at: he looks around by himself now and then
  setInterval(() => {
    const idle = performance.now() - last;
    hero.classList.toggle('dozy', idle > 15000);
    hero.classList.toggle('asleep', idle > 19000);
    if (idle > 3500 && idle < 15000 && Math.random() < 0.4) aim(now[0], now[1], Math.random() < 0.4 ? 0 : Math.random() * 1.8 - 0.9, Math.random() * 0.9 - 0.3);
  }, 1200);
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);
}
