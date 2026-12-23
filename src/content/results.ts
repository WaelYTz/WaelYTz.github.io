// Final ranks only, each checked on the live board on 2026-12-23. Boards that are not public are listed without a link.

export interface Result {
  id: string;
  event: string;
  what: string;
  /** a few words for the strip under the first screen */
  short: string;
  rank: number;
  of: number;
  note: string;
  /** what follows the name on the CV */
  cv: string;
  solo?: boolean;
  url?: string;
  /** shown in the first screen */
  top?: boolean;
}

export const RESULTS: Result[] = [
  {
    id: 'haick',
    event: 'HAICK 2026',
    what: 'School of AI Algiers datathon, five challenges',
    short: 'datathon, five AI challenges',
    rank: 1,
    of: 11,
    note: 'With team BlackWater, 77.90 points against 74.81 for second place',
    cv: 'School of AI Algiers datathon, with team BlackWater',
    url: 'https://haick.leaderboard.soai-algiers.me/#private',
    top: true,
  },
  {
    id: 'exai',
    event: 'EXAI 2026',
    what: 'National AI datathon, seven challenges in four days',
    short: 'national AI datathon, 0.21 points behind first',
    rank: 2,
    of: 22,
    note: 'With team BlackWater, 0.21 points behind first place, and first in two of the seven challenges',
    cv: 'national AI datathon, with team BlackWater',
    top: true,
  },
  {
    id: 'umud',
    event: 'UMUD challenge',
    what: 'Measuring muscles in ultrasound images, on Kaggle',
    short: 'muscles in ultrasound images, on Kaggle',
    rank: 22,
    of: 689,
    note: 'With team BlackWater',
    cv: 'Kaggle, ultrasound images, with team BlackWater',
    url: 'https://www.kaggle.com/competitions/umud-challenge-muscle-architecture-in-ultrasound-data/leaderboard',
    top: true,
  },
  {
    id: 'tfb',
    event: 'IEEE Big Data Cup',
    what: 'TrafficFlowBench, on Kaggle',
    short: 'traffic forecasting on Kaggle, alone',
    rank: 51,
    of: 801,
    note: 'Alone',
    cv: 'Kaggle, TrafficFlowBench, alone',
    solo: true,
    url: 'https://www.kaggle.com/competitions/2026-ieee-big-data-traffic-flow-bench/leaderboard',
    top: true,
  },
  {
    id: 'finstress',
    event: 'Financial Stress',
    what: 'Zindi, beginner track',
    short: 'gold medal on Zindi, beginner track',
    rank: 9,
    of: 208,
    note: 'Gold medal',
    cv: 'Zindi, beginner track, gold medal',
    top: true,
  },
  {
    id: 'filament',
    event: 'Solar Filament Segmentation',
    what: 'Finding filaments in pictures of the Sun, on Kaggle',
    short: '',
    rank: 187,
    of: 1458,
    note: 'Alone',
    cv: 'Kaggle, alone',
    solo: true,
    url: 'https://www.kaggle.com/competitions/filament-segmentation-2026/leaderboard',
  },
  {
    id: 'climate',
    event: 'Climate Risk and Health',
    what: 'Zindi',
    short: '',
    rank: 115,
    of: 917,
    note: 'Bronze medal',
    cv: 'Zindi, bronze medal',
  },
];

export const ordinal = (n: number): string => {
  const t = n % 100;
  if (t > 10 && t < 14) return 'th';
  return ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
};
