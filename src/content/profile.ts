// Single source of truth for who Wael is. Used by the first page, the CV, llms.txt, profile.json and the game.

export const PROFILE = {
  /** the real name, always written in this order */
  name: 'Zitouni Ouail Imad Eddine',
  nameLines: ['Zitouni Ouail', 'Imad Eddine'],
  short: 'Wael',
  otherNames: ['Wael Zitouni', 'WaelYTz'],
  school: 'ESI Algiers',
  schoolFull: "École nationale Supérieure d'Informatique (ESI), Algiers",
  headline: 'Machine learning and AI agents',
  /** What Wael does, in one breath. */
  does: 'I build AI agents and recommendation systems.',
  /** What Wael wants. No start date until it is decided. */
  open: 'Seeking an AI/ML job · Open to internships and remote freelance work',
  /** The same as a full sentence, for the game. */
  wants: 'I’m looking for an AI/ML job. I’m also open to internships and remote freelance work.',
  summary:
    'I’m a fourth-year computer science student at ESI Algiers. At Ooredoo Algérie, I built a course recommender for 1,059 roles. ' +
    'With BlackWater, I placed first at HAICK 2026 and second at EXAI 2026. ' +
    'I placed 51st of 801 solo in the IEEE Big Data Cup. I’m looking for an AI/ML job. I’m also open to internships and remote freelance work.',
  site: 'https://waelytz.github.io/',
  links: {
    github: 'https://github.com/WaelYTz',
    kaggle: 'https://www.kaggle.com/waelyt',
    linkedin: 'https://www.linkedin.com/in/zitouni-ouailimadeddine/',
    zindi: 'https://zindi.world/users/Wa_el',
  },
  githubUser: 'WaelYTz',
} as const;

// The email is never written in plain text in the HTML or in this bundle.
// It is stored reversed in two halves and only assembled in the visitor's browser.
const E = ['zd.ise', 'inuotiz_on'];
export function emailAddress(): string {
  const [domain, user] = E.map((s) => s.split('').reverse().join(''));
  return `${user}${String.fromCharCode(64)}${domain}`;
}
/** Human-readable but scraper-unfriendly form, safe to render anywhere. */
export const EMAIL_OBFUSCATED = 'no_zitouni [at] esi [dot] dz';

export interface Step {
  id: string;
  what: string;
  where: string;
  when?: string; // left out when it is not known for certain
  text: string;
  /** the same on the CV, when it is said differently there */
  cv?: string;
}

export const EXPERIENCE: Step[] = [
  {
    id: 'ooredoo',
    what: 'AI Intern',
    where: 'Ooredoo Algérie, HR department',
    when: 'Sep to Oct 2026',
    text: 'Built a system that ranks 10,765 courses and explains its top three picks for each of 1,059 positions.',
  },
  {
    id: 'cse',
    what: 'AI team member',
    where: "Club Scientifique de l'ESI",
    text: 'Student club at ESI Algiers.',
  },
];

export const EDUCATION: Step[] = [
  {
    id: 'esi',
    what: 'Computer science',
    where: 'ESI Algiers',
    when: 'Sep 2023 to Jun 2028 (expected)',
    text: "Now in the fourth of five years at the École nationale Supérieure d'Informatique.",
    cv: 'Computer science, five-year programme, now in the fourth year (2CS).',
  },
];

/** What freelance clients can ask for. Each one points at the project that backs it up. */
export const SERVICES = [
  {
    id: 'agents',
    title: 'AI agents and chatbots on your data',
    text: 'Assistants that answer from your own documents, use your tools and follow your rules, with tests for how they handle conflicting requests.',
    proof: 'Oasis Arena, 1st of 11',
    href: '#oasis',
  },
  {
    id: 'small-models',
    title: 'Small models, tuned for one job',
    text: 'Open models adapted to your task that run on a single GPU, or on your own machine when the data has to stay with you.',
    proof: 'Qwen2.5-3B and the published adapter',
    href: '#qlora',
  },
  {
    id: 'prediction',
    title: 'Predictions and recommendations',
    text: 'Forecasts from time series and rankings from your data, with tests for future data leakage and explanations for recommendations.',
    proof: 'TrafficFlowBench, 51st of 801 solo',
    href: '#tfb',
  },
] as const;

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Machine learning', items: ['Python', 'PyTorch', 'scikit-learn', 'XGBoost', 'LightGBM', 'CatBoost'] },
  { group: 'Language models', items: ['Transformers', 'LoRA and QLoRA (PEFT)', 'LangGraph', 'LangChain', 'embeddings', 'Hugging Face Hub'] },
  { group: 'Data', items: ['pandas', 'NumPy', 'DuckDB'] },
  { group: 'Apps and tools', items: ['TypeScript', 'Next.js', 'Streamlit', 'Gradio', 'Git', 'GitHub Actions'] },
];

export const LANGUAGES = ['Arabic', 'English'];
