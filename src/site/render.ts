// The first page, written at build time from src/content/*. It is complete without JavaScript.
import { EDUCATION, EMAIL_OBFUSCATED, EXPERIENCE, LANGUAGES, PROFILE, SERVICES, SKILLS } from '../content/profile';
import { ALL_PROJECTS, FEATURES, PROJECTS, type Feature, type Project } from '../content/projects';
import { RESULTS, ordinal, type Result } from '../content/results';
import { a, esc, t } from './html';
import { SCENE } from './scene';

export const PDF = '/cv/Zitouni-Ouail-Imad-Eddine-CV.pdf';

export interface Site {
  /** is there a game at /play/ to link to */
  game: boolean;
  /** has the character picture been delivered */
  wael: boolean;
  /** has the CV been printed to PDF */
  pdf: boolean;
}

const codeLinks = (p: Project) => [{ label: 'Code', url: p.repo }, ...(p.extraLinks ?? [])];
const rank = (r: Result) => `<b>${r.rank}<sup>${ordinal(r.rank)}</sup></b> <span>of ${r.of.toLocaleString('en-US')}</span>`;

// ---- the first picture is a small stage: every layer has its place, in percent, in the wide and in the tall version

type Part = keyof typeof SCENE.wide;
const place = (k: Part) => {
  const [x, y, s] = SCENE.wide[k], [tx, ty, ts] = SCENE.tall[k];
  return `style="--x:${x};--y:${y};--s:${s};--tx:${tx};--ty:${ty};--ts:${ts}"`;
};
const inside = ([x, y, w]: readonly number[]) => `style="left:${x}%;top:${y}%;width:${w}%"`;
const size = (f: keyof typeof SCENE.size) => `width="${SCENE.size[f][0]}" height="${SCENE.size[f][1]}"`;
const one = (cls: string, f: keyof typeof SCENE.size, k: Part) => `<img class="l ${cls}" src="/art/${f}.webp" ${size(f)} ${place(k)} alt="" />`;
const two = (cls: string, f: 'front' | 'bed-legs' | 'bed-body' | 'bed-lamp', k: Part) =>
  `<picture><source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcset="/art/${f}-tall.webp" ${size(`${f}-tall`)} /><img class="l ${cls}" src="/art/${f}.webp" ${size(f)} ${place(k)} alt="" /></picture>`;
const big = (f: 'sky' | 'land') =>
  `<picture><source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcset="/art/${f}-tall.webp" ${size(`${f}-tall`)} /><source srcset="/art/${f}-1440.webp 1440w, /art/${f}-2560.webp 2560w" sizes="100vw" /><img class="l ${f}" src="/art/${f}-1440.webp" ${size(`${f}-1440`)} ${place(f)} fetchpriority="high" alt="" /></picture>`;
const Z = '<svg viewBox="0 0 30 30" aria-hidden="true"><path class="k" d="M7 7.5l15-1.5L8 23l15.5-.5" /><path d="M7 7.5l15-1.5L8 23l15.5-.5" /></svg>';

const scene = () => `
    <div class="scene" role="img" aria-label="A purple dream landscape at night, drawn in ink. Wael stands on the path: messy black hair, a smirk, headphones round the neck, a striped T-shirt. Next to him waits a bed on four wooden legs with red slippers and a crowned pig asleep in it, under a sleeping moon.">
      <div class="stage">
        <div class="far">
          ${big('sky')}
          ${[[52, 9], [63, 24], [71, 6], [94, 13], [97, 38], [45, 17]].map(([x, y], i) => `<i class="tw" style="left:${x}%;top:${y}%;--d:${-i * 1.3}s"></i>`).join('')}
          ${one('star', 'star', 'star')}${one('moon', 'moon', 'moon')}${one('c1', 'cloud-a', 'c1')}${one('c2', 'cloud-b', 'c2')}
        </div>
        <div class="near">
          ${big('land')}
          ${two('legs', 'bed-legs', 'legs')}
          <div class="bob">${two('body', 'bed-body', 'body')}<i class="l glow" ${place('glow')}></i>${two('lamp', 'bed-lamp', 'lamp')}<span class="l zz" ${place('zz')}>${Z}${Z}${Z}</span></div>
          <div class="wael" style="aspect-ratio:${SCENE.wael.ratio}">
            <img class="torso" src="/art/wael-body.webp" ${size('wael-body')} ${inside(SCENE.wael.body)} alt="" />
            <div class="head"><div class="turn">
              <img src="/art/wael-face.webp" ${size('wael-face')} ${inside(SCENE.wael.face)} alt="" />
              <span class="eyes" style="left:${SCENE.wael.eyes[0]}%;top:${SCENE.wael.eyes[1]}%;width:${SCENE.wael.eyes[2]}%;height:${SCENE.wael.eyes[3]}%"><img src="/art/wael-iris.webp" ${size('wael-iris')} ${inside(SCENE.wael.iris)} alt="" /></span>
              <img class="lid half" src="/art/wael-half.webp" ${size('wael-half')} ${inside(SCENE.wael.half)} alt="" /><img class="lid shut" src="/art/wael-shut.webp" ${size('wael-shut')} ${inside(SCENE.wael.shut)} alt="" />
            </div></div>
          </div>
          ${two('front', 'front', 'front')}
        </div>
      </div>
    </div>`;

/** What Wael says asleep. The plain fact always stands right next to it. Five on the whole page, not more. */
const mumble = (s: string) => `<q class="mumble"><span class="sr">Wael talks in his sleep: </span>${t(s)}</q>`;

function hero(s: Site): string {
  const L = PROFILE.links;
  return `
  <section class="hero" id="top" aria-labelledby="name">${scene()}
    <div class="intro">
      <div class="name">
        <h1 id="name">${PROFILE.nameLines.map((l) => `<span>${t(l)}</span>`).join(' ')}</h1>
        <p class="or">or just ${PROFILE.short}<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M60 5C48 29 24 32 6 17M6 17l3 11M6 17l11-2" /></svg></p>
      </div>
      <p class="does">${t(PROFILE.does)}</p>
      <p class="open">${t(PROFILE.open)}</p>
      <p class="who">${t(`Computer science at ${PROFILE.school}, fourth year of five.`)}</p>
      <ul class="go">
        <li><a class="btn gold" href="/resume/">Read my CV</a></li>
        <li><a class="btn" href="#contact" data-mail>Email me</a></li>
        ${s.game ? '<li><a class="btn night" href="/play/">Play the game</a></li>' : ''}
      </ul>
      <ul class="me">
        <li>${a({ label: 'GitHub', url: L.github })}</li>
        <li>${a({ label: 'LinkedIn', url: L.linkedin })}</li>
        <li>${a({ label: 'Kaggle', url: L.kaggle })}</li>
      </ul>
    </div>
  </section>`;
}

const wins = () => `
  <section class="wins" aria-labelledby="h-wins">
    <h2 id="h-wins" class="sr">Best results</h2>
    <ol>${RESULTS.filter((r) => r.top)
      .map((r) => `<li><p class="rank">${rank(r)}</p><p><strong>${t(r.event)}</strong> ${t(r.short)}</p>${r.id === 'exai' ? mumble('...second? fine. i was asleep.') : ''}</li>`)
      .join('')}</ol>
  </section>`;

// ---- the four big projects

/** Our score against the next best team: two pairs of bars, every value written next to its bar. */
const duel = () => {
  const row = (who: string, v: number, us: boolean) =>
    `<div class="${us ? 'us' : 'them'}"><dt>${who}</dt><dd style="--v:${v}"><i></i><span>${v.toFixed(3)}</span></dd></div>`;
  const pair = (title: string, us: number, them: number) =>
    `<div class="pair"><p>${title}</p><dl>${row('Us', us, true)}${row('Next best', them, false)}</dl></div>`;
  return `<figure class="duel"><figcaption>Final scores, out of 1</figcaption><div class="pairs">${pair('Overall', 0.684, 0.49)}${pair('Attack only', 0.7, 0.345)}</div></figure>`;
};

/** says: a remark, and what it means */
const PICS: Record<string, { w: number; h: number; alt: string; says?: [string, string] }> = {
  oasis: { w: 1000, h: 1000, alt: 'A round mint-green monster with sleepy eyes, hugging a golden key.', says: ['no. you can\'t have the key. ...still no.', 'The monster is our Guardian. It says no all day.'] },
  gpt: { w: 1350, h: 900, alt: 'A playground slide shaped like a falling loss curve, with a crowned pig on the way down.', says: ['it\'s going down... goooood... don\'t touch it...', 'The slide is its loss curve: down means the model is learning.'] },
  tfb: { w: 2600, h: 575, alt: 'A long line of beds in red slippers, waiting at a red traffic light.', says: ['every bed is stuck... i could\'ve predicted this...', 'I did, 30 minutes ahead.'] },
  ooredoo: { w: 2600, h: 415, alt: 'Odd socks on a clothesline. Only the two in the middle match.' },
};

function band(p: Feature, s: Site): string {
  const pic = PICS[p.id];
  const nums = p.numbers.length
    ? `<ul class="nums">${p.numbers.map((n) => `<li><b>${t(n.n)}</b> ${t(n.label)}</li>`).join('')}</ul>`
    : '';
  return `
  <article class="band ${p.id}" id="${p.id}" aria-labelledby="h-${p.id}">
    <div class="pic"><img src="/art/${p.id}.webp" width="${pic.w}" height="${pic.h}" loading="lazy" decoding="async" alt="${esc(pic.alt)}" />${
      pic.says ? `<div class="note">${mumble(pic.says[0])}<p>${t(pic.says[1])}</p></div>` : ''
    }</div>
    <div class="in">
      <header>
        <p class="from"><strong>${t(p.title)}</strong> ${t(p.context ?? '')}</p>
        <h3 id="h-${p.id}">${t(p.headline)}</h3>
      </header>
      <div class="say">
        <p class="lead">${t(p.problem)}</p>
        ${p.did.map((d) => `<p>${t(d)}</p>`).join('')}
      </div>
      <div class="facts">
        ${p.id === 'oasis' ? duel() : nums}
        ${p.part ? `<p class="part">${t(p.part)}</p>` : ''}
        <p class="links">${codeLinks(p).map((l) => a(l)).join('')}${s.game ? `<a href="/play/#${p.id}">In the game: ${t(p.dream)}</a>` : ''}</p>
      </div>
    </div>
  </article>`;
}

const more = () => `
  <section class="more" aria-labelledby="h-more">
    <div class="wrap">
      <h2 id="h-more">More work</h2>
      <ul>${PROJECTS.map(
        (p) => `
        <li id="${p.id}">
          <div><h3>${t(p.title)}</h3>${p.context ? `<p>${t(p.context)}</p>` : ''}</div>
          <div><p>${t(p.short)}</p>${p.part ? `<p class="part">${t(p.part)}</p>` : ''}</div>
          <p class="links">${codeLinks(p).map((l) => a(l)).join('')}</p>
        </li>`,
      ).join('')}</ul>
    </div>
  </section>`;

const results = () => `
  <section class="results" id="results" aria-labelledby="h-results">
    <div class="wrap">
      <h2 id="h-results">Every result</h2>
      <table>
        <thead><tr><th scope="col">Rank</th><th scope="col">Competition</th><th scope="col">What it was</th></tr></thead>
        <tbody>${RESULTS.map(
          (r) => `
          <tr><td class="rank">${rank(r)}</td><th scope="row">${r.url ? a({ label: r.event, url: r.url }) : t(r.event)}</th><td>${t(r.what)}. ${t(r.note)}.</td></tr>`,
        ).join('')}</tbody>
      </table>
      <p class="also">Also on the team that came first in MCTF, a cybersecurity competition.</p>
      <div class="facts3">
        <section aria-labelledby="h-exp"><h3 id="h-exp">Experience</h3>${EXPERIENCE.map(
          (e) => `<p><strong>${t(e.what)}</strong>, ${t(e.where)}${e.when ? `<br /><span>${t(e.when)}</span>` : ''}</p><p>${t(e.text)}</p>`,
        ).join('')}</section>
        <section aria-labelledby="h-edu"><h3 id="h-edu">Education</h3>${EDUCATION.map(
          (e) => `<p><strong>${t(e.what)}</strong>, ${t(e.where)}<br /><span>${t(e.when ?? '')}</span></p><p>${t(e.text)}</p>`,
        ).join('')}<h3>Languages</h3><p>${LANGUAGES.join(', ')}</p></section>
        <section aria-labelledby="h-skills"><h3 id="h-skills">Tools</h3><dl>${SKILLS.map(
          (g) => `<div><dt>${t(g.group)}</dt><dd>${g.items.map(t).join(', ')}</dd></div>`,
        ).join('')}</dl></section>
      </div>
    </div>
  </section>`;

const freelance = () => `
  <section class="freelance" id="freelance" aria-labelledby="h-free">
    <div class="fur" aria-hidden="true"></div>
    <div class="wrap">
      <h2 id="h-free">What I can do for you</h2>
      <ul>${SERVICES.map((v) => `<li><h3>${t(v.title)}</h3><p>${t(v.text)}</p><p class="proof">Done before: <a href="${v.href}">${t(v.proof)}</a></p></li>`).join('')}</ul>
    </div>
  </section>`;

const contact = (s: Site) => `
  <section class="contact" id="contact" aria-labelledby="h-contact">
    <div class="wrap">
      <div>
        <h2 id="h-contact">Write to me</h2>
        <p class="mail"><a data-mail data-address>${esc(EMAIL_OBFUSCATED)}</a> <button class="btn small" type="button" data-copy hidden>Copy</button></p>
        <p class="sr" role="status" data-said></p>
        <ul class="go">
          <li><a class="btn gold" href="${s.pdf ? PDF : '/resume/'}">${s.pdf ? 'CV as a PDF' : 'My CV'}</a></li>
          <li>${a({ label: 'LinkedIn', url: PROFILE.links.linkedin }, 'btn')}</li>
          <li>${a({ label: 'GitHub', url: PROFILE.links.github }, 'btn')}</li>
          <li>${a({ label: 'Kaggle', url: PROFILE.links.kaggle }, 'btn')}</li>
        </ul>
      </div>
      <div class="nap">${mumble("don't wake me up. ...unless it's a job.")}<img src="/art/bed.webp" ${size('bed')} loading="lazy" decoding="async" alt="Wael asleep in the bed, hugging a crowned pig." /></div>
    </div>
  </section>`;

const night = (s: Site) => `
  <section class="walk"${s.game ? ' id="game" aria-labelledby="h-game"' : ''}>
    <div class="ground" role="img" aria-label="The bed walks through the dream with Wael asleep in it, past lamps, alarm clocks and a giant slide.">
      <picture>
        <source media="(max-width: 760px)" srcset="/art/walk-tall.webp" width="1000" height="1000" />
        <source srcset="/art/walk-1440.webp 1440w, /art/walk-2560.webp 2560w" sizes="100vw" />
        <img src="/art/walk-1440.webp" width="2560" height="1227" loading="lazy" decoding="async" alt="" />
      </picture>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="/art/bed-still.webp" />
        <img class="l walker" src="/art/bed-walk.webp" ${size('bed-walk')} ${place('walk')} loading="lazy" decoding="async" alt="" />
      </picture>
    </div>
    ${
      s.game
        ? `<div class="wrap">
      <h2 id="h-game">Take my bed for a walk</h2>
      <p>The same projects, as places in a dream. I sleep, you steer the bed.</p>
      <p><a class="btn gold" href="/play/">Play Don&rsquo;t Wake Wael</a></p>
    </div>`
        : ''
    }
  </section>`;

export function renderHome(s: Site): string {
  return `
<a class="skip" href="#main">Skip to the content</a>
<header class="bar">
  <a class="home" href="#top"><img src="/icon-96.webp" width="40" height="40" alt="" />${t(PROFILE.short)}</a>
  <nav aria-label="Page">
    <a href="#work">Work</a><a href="#results">Results</a><a href="#freelance">Freelance</a><a href="#contact">Contact</a>
  </nav>
  <p class="do"><a class="btn small" href="/resume/">CV</a><a class="btn small gold" href="#contact" data-mail>Email</a></p>
</header>
<main id="main">
  <div class="first">${hero(s)}${wins()}</div>
  <section id="work" aria-labelledby="h-work"><h2 id="h-work" class="sr">Work</h2>${FEATURES.map((p) => band(p, s)).join('')}</section>
  ${more()}
  ${results()}
  ${freelance()}
  ${contact(s)}
  ${night(s)}
</main>
<footer class="end">
  <p>The crowned pig is for Technoblade, 1999 to 2022.</p>
  <p>${a({ label: 'Source code of this page', url: 'https://github.com/WaelYTz/WaelYTz.github.io' })}</p>
</footer>`;
}

// ---- the same facts for machines

export function jsonLd(): string {
  const L = PROFILE.links;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: PROFILE.name,
      alternateName: PROFILE.otherNames,
      url: PROFILE.site,
      description: PROFILE.summary,
      affiliation: { '@type': 'CollegeOrUniversity', name: "École nationale Supérieure d'Informatique, Algiers" },
      sameAs: [L.github, L.linkedin, L.kaggle],
      knowsAbout: SKILLS.flatMap((g) => g.items),
      knowsLanguage: LANGUAGES,
      award: RESULTS.filter((r) => r.top).map((r) => `${r.event}: ${r.rank}${ordinal(r.rank)} of ${r.of}`),
    },
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/** Plain text for language-model tools (https://llmstxt.org). */
export function llmsTxt(s: Site): string {
  const L: string[] = [`# ${PROFILE.name}`, '', `> ${PROFILE.summary}`, ''];
  L.push(`- Also known as: ${PROFILE.otherNames.join(', ')}`, `- CV: ${PROFILE.site}resume/`);
  if (s.pdf) L.push(`- CV as a PDF: ${PROFILE.site}${PDF.slice(1)}`);
  if (s.game) L.push(`- Game: ${PROFILE.site}play/`);
  L.push(`- GitHub: ${PROFILE.links.github}`, `- Kaggle: ${PROFILE.links.kaggle}`, `- LinkedIn: ${PROFILE.links.linkedin}`, `- Email: ${EMAIL_OBFUSCATED}`, '');
  L.push('## Experience and education', '');
  [...EXPERIENCE, ...EDUCATION].forEach((e) => L.push(`- ${e.what}, ${e.where}${e.when ? ` (${e.when})` : ''}: ${e.text}`));
  L.push('', '## Results', '');
  RESULTS.forEach((r) => L.push(`- ${r.event}: ${r.rank}${ordinal(r.rank)} of ${r.of}. ${r.what}. ${r.note}.`));
  L.push('', '## Projects', '');
  for (const p of ALL_PROJECTS) {
    L.push(`### ${p.title}`, '', p.context ? `${p.context}. ${p.short}` : p.short, '');
    if ('did' in p) (p as Feature).did.forEach((d) => L.push(`- ${d}`));
    if (p.part) L.push(`- ${p.part}`);
    L.push(`- Built with: ${p.stack.join(', ')}`, ...codeLinks(p).map((l) => `- ${l.label}: ${l.url}`), '');
  }
  L.push('## Tools', '', ...SKILLS.map((g) => `- ${g.group}: ${g.items.join(', ')}`), '', `Languages: ${LANGUAGES.join(', ')}`, '');
  return L.join('\n');
}

export const profileJson = () =>
  JSON.stringify(
    {
      name: PROFILE.name,
      alsoKnownAs: PROFILE.otherNames,
      summary: PROFILE.summary,
      email: EMAIL_OBFUSCATED,
      links: PROFILE.links,
      experience: EXPERIENCE,
      education: EDUCATION,
      languages: LANGUAGES,
      results: RESULTS.map(({ event, what, rank: r, of, note, url }) => ({ event, what, rank: r, of, note, url })),
      projects: ALL_PROJECTS.map(({ id, title, context, short, part, repo, extraLinks, stack }) => ({ id, title, context, short, part, repo, links: extraLinks, stack })),
      skills: SKILLS,
    },
    null,
    2,
  );

export const sitemap = (s: Site) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'resume/', ...(s.game ? ['play/'] : [])]
    .map((u) => `  <url><loc>${PROFILE.site}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
