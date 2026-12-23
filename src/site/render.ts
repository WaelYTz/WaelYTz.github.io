// The first page, written at build time from src/content/*. It is complete without JavaScript.
import { EDUCATION, EMAIL_OBFUSCATED, EXPERIENCE, LANGUAGES, PROFILE, SERVICES, SKILLS } from '../content/profile';
import { ALL_PROJECTS, FEATURES, PROJECTS, type Feature, type Project } from '../content/projects';
import { RESULTS, ordinal, type Result } from '../content/results';
import { a, esc, t } from './html';
import { DREAM_FOR, dreamLink } from '../content/night';
import { illustration, nightSky } from './illustrations';
import { pin, sunrise, garland, plane, icon, line } from './daylight';
import { SCENE, portraitLayer } from './scene';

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
const linksFor = (p: Project) => codeLinks(p).map(l =>
  l.label === 'Code' ? `<a href="${esc(l.url)}" aria-label="Code for ${esc(p.title)}">Code</a>` : a(l),
).join('')+`<a href="#contact" data-mail data-subject="${esc(p.title)}" aria-label="Email Wael about ${esc(p.title)}">Ask me ↗</a>`;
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
    <div class="scene" role="group" aria-label="Wael stands with his arms folded beside a walking bed and a sleeping moon.">
      <div class="stage">
        <div class="far">
          ${big('sky')}<div class="peach"></div>
          ${[[52, 9], [63, 24], [71, 6], [94, 13], [97, 38], [45, 17]].map(([x, y], i) => `<i class="tw" style="left:${x}%;top:${y}%;--d:${-i * 1.3}s"></i>`).join('')}
          ${one('star', 'star', 'star')}${one('moon', 'moon', 'moon')}<div class="l morning-sun" ${place('moon')}>${sunrise}</div>${one('c1', 'cloud-a', 'c1')}${one('c2', 'cloud-b', 'c2')}
        </div>
        <div class="near">
          ${big('land')}${plane}
          ${two('legs', 'bed-legs', 'legs')}
          <div class="bob">${two('body', 'bed-body', 'body')}<i class="l glow" ${place('glow')}></i>${two('lamp', 'bed-lamp', 'lamp')}<span class="l zz" ${place('zz')}>${Z}${Z}${Z}</span></div>
          <div class="wael" style="aspect-ratio:${SCENE.wael.ratio}">
            <div class="head"><div class="turn">
              <img src="${portraitLayer('nape')}" ${size('wael-nape')} ${inside(SCENE.wael.face)} alt="" />
            </div></div>
            <img class="torso" src="${portraitLayer('body')}" ${size('wael-body')} ${inside(SCENE.wael.body)} alt="" />
            <div class="head"><div class="turn">
              <img src="${portraitLayer('face')}" ${size('wael-face')} ${inside(SCENE.wael.face)} alt="" />
              <span class="eyes"><img src="/art/wael-iris.webp" ${size('wael-iris')} ${inside(SCENE.wael.iris)} alt="" /></span>
              <img hidden class="reaction" src="${portraitLayer('face')}" width="704" height="1100" alt="" />
              <img class="lid half" src="${portraitLayer('half')}" ${size('wael-half')} ${inside(SCENE.wael.half)} alt="" /><img class="lid shut" src="${portraitLayer('shut')}" ${size('wael-shut')} ${inside(SCENE.wael.shut)} alt="" />
            </div></div>
            <button type="button" hidden data-expression aria-label="Change Wael’s expression" title="Tap Wael"></button>
            <span role="status" data-mood class="sr"></span><span class="quip" aria-hidden="true"></span>
          </div>
          ${two('front', 'front', 'front')}
          <button class="l sky-switch" type="button" hidden ${place('moon')}><span aria-hidden="true"></span></button>
        </div>
      </div>
      ${nightSky}${garland}
    </div>`;

/** What Wael says asleep. The plain fact always stands right next to it. Five on the whole page, not more. */
const mumble = (s: string) => `<q class="mumble"><span class="sr">Wael talks in his sleep: </span>${t(s)}</q>`;

function hero(s: Site): string {
  const L = PROFILE.links;
  return `
  <section class="hero" id="top" aria-labelledby="name">${scene()}
    <div class="intro">
      <div class="name">
        <h1 id="name">${PROFILE.nameLines.map((l) => `<span>${t(l)}</span>`).join(' ')}${line}</h1>
        <p class="or">or just ${PROFILE.short}<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M60 5C48 29 24 32 6 17M6 17l3 11M6 17l11-2" /></svg></p>
      </div>
      <p class="does">${t(PROFILE.does)}</p>
      <p class="open">${PROFILE.open.split(' · ').map(x=>`<span>${t(x)}</span>`).join(' ')}</p>
      <p class="who">CS at ${PROFILE.school} · Python, PyTorch and LangGraph</p>
      <a class="internship" href="#ooredoo">Ooredoo <span>internship </span>· Courses for 1,059 roles</a>
      <a class="pocket-wins" href="#results" aria-label="View all competition results">
        ${RESULTS.slice(0,2).map(r => `<span><b>${r.rank}${ordinal(r.rank)}</b> ${r.event}</span>`).join('')}
      </a>
      <ul class="go">
        <li><a class="btn gold" href="/resume/">${icon("cv")}Read my CV</a></li>
        <li><a class="btn" href="#contact" data-mail>${icon("mail")}Email me</a></li>
        ${s.game ? `<li><a class="btn night" data-bedtime href="/play/?sleep">${icon("play")}Play the game</a></li>` : ''}
      </ul>
      <ul class="me">
        <li><button data-summary type="button" hidden aria-haspopup="dialog">30-sec overview</button></li>
        <li>${a({ label: 'GitHub', url: L.github })}</li>
        <li>${a({ label: 'LinkedIn', url: L.linkedin })}</li>
        <li>${a({ label: 'Kaggle', url: L.kaggle })}</li>
        ${s.game ? '<li class="quick-tour"><a href="/play/?tour">1-min tour</a></li>' : ''}
      </ul>
    </div>
  </section>`;
}

function summary() {
  return `<dialog class="brief" aria-labelledby="brief-title">
    <form method="dialog"><button class="btn" aria-label="Close overview" autofocus>×</button></form>
    <p class="eyebrow">Wael · 30 seconds</p>
    <h2 id="brief-title">I’m looking for an AI/ML job.</h2>
    <p>Fourth-year computer science student at ESI Algiers. Expected graduation in June 2028. I also welcome internships and remote freelance work.</p>
    <p class="tools">Python · PyTorch · LangGraph · scikit-learn</p>
    <ul>
      <li><a href="#ooredoo">Recommendations</a> At Ooredoo Algérie, I ranked 10,765 courses for 1,059 roles and explained the top three picks.</li>
      <li><a href="#oasis">AI agents</a> My team BlackWater won HAICK 2026. We tested four fine-tuned alternatives before picking a 290-token prompt for one agent.</li>
      <li><a href="#gpt">Training</a> I built checkpoint recovery and data checks for a 97.7M-parameter GPT with a teammate.</li>
      <li><a href="#tfb">Forecasting</a> I placed 51st of 801 solo. Removing future readings left predictions unchanged across 160 test windows.</li>
    </ul>
    <div><a class="btn gold" href="/resume/">Read my CV</a><a href="#contact" data-mail class="btn">Email me</a></div>
  </dialog>`;
}

const wins = () => `
  <section class="wins" aria-labelledby="h-wins">
    <h2 id="h-wins" class="sr">Best results</h2>
    <ol>${RESULTS.filter((r) => r.top)
      .map((r,i) => `<li><p class="rank">${pin(i)}${rank(r)}</p><p><strong><a class="medal" href="#result-${r.id}">${t(r.event)}</a></strong> ${t(r.short)}</p>${r.id === 'exai' ? mumble('two perfect scores. next dream.') : ''}</li>`)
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

// Show one factor in V4 with all other inputs held constant. No employee or course data.
const courseDemo = () => `
  <figure class="course-demo" id="course-demo" aria-labelledby="bonus-title">
    <figcaption id="bonus-title">What if the course teaches the wrong subject?</figcaption>
    <p>Imagine a course in the right language, at the right level and in the right format. How much should those three matches help?</p>
    <div class="experiment" data-demo hidden>
      <label for="topic">Topic match <span data-match>50%</span></label>
      <input id="topic" type="range" min="0" max="100" step="1" value="50" aria-describedby="bonus-scope" />
      <div class="scale" aria-hidden="true"><span>Unrelated</span><span>Exact match</span></div>
      <div class="bonus"><span>Bonus from the three matches</span><output for="topic">+0.111</output></div>
      <div class="gauge" aria-hidden="true"><i></i></div>
    </div>
    <p id="bonus-scope">In this example the bonus falls from +0.170 to +0.051 when the topic is unrelated. This is one part of the ranking score.</p>
    <a href="https://github.com/WaelYTz/ooredoo-training-recommender#how-it-works">See the full ranking formula</a>
  </figure>`;

function band(p: Feature, s: Site): string {
  const pic = PICS[p.id];
  const nums = p.numbers.length
    ? `<ul class="nums">${p.numbers.map((n) => `<li><b>${t(n.n)}</b> ${t(n.label)}</li>`).join('')}</ul>`
    : '';
  return `
  <article class="band ${p.id}" id="${p.id}" aria-labelledby="h-${p.id}">
    <div class="pic"><div class="artwork"><img src="/art/${p.id}.webp" width="${pic.w}" height="${pic.h}" loading="lazy" decoding="async" alt="${esc(pic.alt)}" />${illustration(p.id,pic.w,pic.h)}</div>${
      pic.says ? `<div class="note">${mumble(pic.says[0])}<p>${t(pic.says[1])}</p></div>` : ''
    }</div>
    <div class="in">
      <header>
        <p class="from"><strong><span aria-hidden="true" class="chapter">0${FEATURES.indexOf(p)+1}</span>${t(p.title)}</strong> ${t(p.context ?? '')}</p>
        <h3 id="h-${p.id}">${t(p.headline)}</h3>
      </header>
      <div class="say">
        <p class="lead">${t(p.problem)}</p>
        ${p.did.map((d) => `<p>${t(d)}</p>`).join('')}
        <details class="evidence">
          <summary>${t(p.evidence.question)}</summary>
          <p>${t(p.evidence.decision)}</p>
          <p>${t(p.evidence.test)}</p>
          ${a(p.evidence.proof)}
        </details>
      </div>
      <div class="facts">
        ${p.id === 'oasis' ? duel() : nums}
        ${p.part ? `<p class="part">${t(p.part)}</p>` : ''}
        <p class="links">${linksFor(p)}${s.game ? `<a class="dream" href="${dreamLink(p.id)}">Play ${t(p.dream)}</a>` : ''}</p>
      </div>
      ${p.id === 'ooredoo' ? courseDemo() : ''}
    </div>
  </article>`;
}

const more = (s: Site) => `
  <section class="more" aria-labelledby="h-more">
    <div class="wrap">
      <h2 id="h-more">More work</h2>
      <ul>${PROJECTS.map(
        (p) => `
        <li id="${p.id}">
          <div><h3>${t(p.title)}</h3>${p.context ? `<p>${t(p.context)}</p>` : ''}</div>
          <div><p>${t(p.short)}</p>${p.part ? `<p class="part">${t(p.part)}</p>` : ''}</div>
          <p class="links">${linksFor(p)}${s.game && DREAM_FOR[p.id] ? `<a class="dream" href="${dreamLink(p.id)}">Play the dream</a>` : ''}</p>
        </li>`,
      ).join('')}</ul>
    </div>
  </section>`;

const results = (s: Site) => `
  <section class="results" id="results" aria-labelledby="h-results">
    <div class="wrap">
      <h2 id="h-results">Competition results</h2>
      <table>
        <thead><tr><th scope="col">Rank</th><th scope="col">Competition</th><th scope="col">What it was</th></tr></thead>
        <tbody>${RESULTS.map(
          (r) => `
          <tr id="result-${r.id}"><td class="rank">${rank(r)}</td><th scope="row">${r.url ? a({ label: r.event, url: r.url }) : t(r.event)}</th><td>${t(r.what)}. ${t(r.note)}.${s.game && DREAM_FOR[r.id] ? ` <a class="dream" href="${dreamLink(r.id)}" aria-label="Play the dream for ${esc(r.event)}">Play</a>` : ''}</td></tr>`,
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
      <ul>${SERVICES.map((v) => `<li><h3>${t(v.title)}</h3><p>${t(v.text)}</p><p class="proof"><a href="${v.href}">${t(v.proof)}</a>${v.id==='prediction'?' · <a href="#ooredoo">Ooredoo recommender</a>':''}</p></li>`).join('')}</ul>
    </div>
  </section>`;

const contact = (s: Site) => `
  <section class="contact" id="contact" aria-labelledby="h-contact">
    <div class="wrap">
      <div>
        <h2 id="h-contact">Write to me</h2>
        <p class="available">${t(PROFILE.wants)}</p>
        <p class="mail"><a data-mail data-address>${esc(EMAIL_OBFUSCATED)}</a> <button class="btn small" type="button" data-copy hidden>Copy</button></p>
        <p class="sr" role="status" data-said></p>
        <ul class="go">
          <li><a class="btn gold" href="${s.pdf ? PDF : '/resume/'}">${s.pdf ? 'CV as a PDF' : 'My CV'}</a></li>
          <li>${a({ label: 'LinkedIn', url: PROFILE.links.linkedin }, 'btn')}</li>
          <li>${a({ label: 'GitHub', url: PROFILE.links.github }, 'btn')}</li>
          <li>${a({ label: 'Kaggle', url: PROFILE.links.kaggle }, 'btn')}
          ${a({ label: 'Zindi', url: PROFILE.links.zindi }, 'btn')}</li>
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
      <p><a class="btn gold" data-bedtime href="/play/?sleep">Play Don&rsquo;t Wake Wael</a> <a class="tour-foot" href="/play/?tour">1-min tour</a></p>
    </div>`
        : ''
    }
  </section>`;

export function renderHome(s: Site): string {
  return `
<a class="skip" href="#main">Skip to the content</a>
<header class="bar">
  <div class="reading" aria-hidden="true"><i></i></div>
  <a class="home" href="#top"><img src="/icon-96.webp" width="40" height="40" alt="" />${t(PROFILE.short)}</a>
  <nav aria-label="Page" id="shortcuts">
    <a href="#work">Work</a><a href="#results">Results</a><a href="#freelance">Freelance</a><a href="#contact">Contact</a>
  </nav>
  <p class="do"><button class="motion" type="button" aria-label="Pause animation" title="Pause animation" aria-pressed="false" data-motion hidden><i></i><span>Motion on</span></button>${s.pdf ? `<a class="btn small pdf" href="${PDF}" aria-label="Download CV as a PDF" download>CV <span>PDF</span></a>` : '<a class="btn small" href="/resume/">CV</a>'}<a class="btn small gold" href="#contact" data-mail>Email</a>
  <button class="sections btn small" type="button" aria-label="Page sections" aria-controls="shortcuts" aria-expanded="false" hidden>☰</button></p>
</header>
<main id="main">
  <div class="first">${hero(s)}${wins()}</div>
  <section id="work" aria-labelledby="h-work"><h2 id="h-work" class="sr">Work</h2>
    <nav aria-label="Jump to a project" class="project-index">
      ${FEATURES.map((p,i)=>`<a href="#${p.id}"><small>0${i+1}</small> ${t(p.title)}</a>`).join('')}
      <a href="#h-more">More work ↓</a>
    </nav>${FEATURES.map((p) => band(p, s)).join('')}</section>
  ${more(s)}
  ${results(s)}
  ${freelance()}
  ${contact(s)}
  ${night(s)}
</main>
${summary()}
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
      sameAs: [L.github, L.linkedin, L.kaggle, L.zindi],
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
  L.push(`- GitHub: ${PROFILE.links.github}`, `- Kaggle: ${PROFILE.links.kaggle}`, `- LinkedIn: ${PROFILE.links.linkedin}`, `- Zindi: ${PROFILE.links.zindi}`, `- Email: ${EMAIL_OBFUSCATED}`, '');
  L.push('## Experience and education', '');
  [...EXPERIENCE, ...EDUCATION].forEach((e) => L.push(`- ${e.what}, ${e.where}${e.when ? ` (${e.when})` : ''}: ${e.text}`));
  L.push('', '## Results', '');
  RESULTS.forEach((r) => L.push(`- ${r.event}: ${r.rank}${ordinal(r.rank)} of ${r.of}. ${r.what}. ${r.note}.`));
  L.push('', '## Projects', '');
  for (const p of ALL_PROJECTS) {
    L.push(`### ${p.title}`, '', p.context ? `${p.context}. ${p.short}` : p.short, '');
    if ('did' in p) {
      const {did, evidence} = p as Feature;
      did.forEach(d => L.push(`- ${d}`));
      L.push(`- ${evidence.decision} ${evidence.test} [${evidence.proof.label}](${evidence.proof.url})`);
    }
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
