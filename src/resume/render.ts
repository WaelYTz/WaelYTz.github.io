// The CV, written at build time from the same facts as the first page. One A4 page when printed.
import { EDUCATION, EMAIL_OBFUSCATED, EXPERIENCE, LANGUAGES, PROFILE, SKILLS } from '../content/profile';
import { FEATURES, projectById, type Project } from '../content/projects';
import { RESULTS, ordinal } from '../content/results';
import { PDF, type Site } from '../site/render';
import { a, esc, t } from '../site/html';

const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const bullets = (b: string[]) => `<ul>${b.map((x) => `<li>${t(x)}</li>`).join('')}</ul>`;
const entry = (title: string, where: string, when: string, body: string) =>
  `<article><header><h3>${title}</h3>${where ? `<p>${t(where)}</p>` : ''}${when ? `<p class="when">${t(when)}</p>` : ''}</header>${body}</article>`;
const project = (p: Project) => entry(a({ label: p.title, url: p.repo }), p.context ?? '', '', bullets(p.cv));

export function renderCv(s: Site): string {
  const L = PROFILE.links;
  const work = projectById('ooredoo');
  return `
<header class="tools">
  <a href="/">Back to the site</a>
  ${s.pdf ? `<a class="btn small gold" href="${PDF}">Download the PDF</a>` : ''}
</header>
<main class="sheet">
  <header class="who">
    <h1>${t(PROFILE.name)}</h1>
    <p class="full">Wael · Fourth-year computer science student at ESI Algiers</p>
    <p class="open">${t(PROFILE.open)}</p>
    <ul class="reach">
      <li><a data-mail data-address>${esc(EMAIL_OBFUSCATED)}</a></li>
      ${[PROFILE.site, L.github, L.kaggle, L.linkedin].map((u) => `<li><a href="${u}">${host(u)}</a></li>`).join('')}
    </ul>
  </header>

  <section aria-labelledby="c-exp"><h2 id="c-exp">Experience</h2>
    ${EXPERIENCE.map((e) =>
      entry(e.id === 'ooredoo' ? a({label: e.what, url: work.repo}) : t(e.what), e.where, e.when ?? '', e.id === 'ooredoo' ? bullets(work.cv) : ''),
    ).join('')}
  </section>

  <section aria-labelledby="c-edu"><h2 id="c-edu">Education</h2>
    ${EDUCATION.map((e) => entry(t(PROFILE.schoolFull), '', e.when ?? '', `<p>${t(e.cv ?? e.text)}</p>`)).join('')}
  </section>

  <section aria-labelledby="c-pro"><h2 id="c-pro">Selected projects</h2>
    ${FEATURES.filter((p) => p.id !== 'ooredoo').map(project).join('')}
    ${project(projectById('chowk'))}
    <div class="online">${['road', 'swarm'].map((id) => project(projectById(id))).join('')}</div>
  </section>

  <section aria-labelledby="c-res"><h2 id="c-res">Competition results</h2>
    <ul class="ranks">${RESULTS.map((r) => `<li${r.top ? '' : ' class="online"'}><strong>${r.rank}${ordinal(r.rank)} of ${r.of.toLocaleString('en-US')}</strong> ${t(r.event)}<span>, ${t(r.cv)}</span></li>`).join('')}<li class="online"><strong>1st</strong> MCTF, cybersecurity competition, as part of a team</li></ul>
  </section>

  <section aria-labelledby="c-ski"><h2 id="c-ski">Skills and languages</h2>
    <dl>${SKILLS.map((g) => `<div><dt>${t(g.group)}</dt><dd>${g.items.map(t).join(', ')}</dd></div>`).join('')}
    <div><dt>Languages</dt><dd>${LANGUAGES.join(', ')}</dd></div></dl>
  </section>
</main>`;
}
