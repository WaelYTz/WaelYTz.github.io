// Things the game needs and the job page does not: competitions as places, the Art of War, Technoblade.
// Final ranks for the job page live in results.ts.

export interface Competition {
  id: string;
  title: string;
  host: string;
  year: string;
  achievement: string;
  repo: string;
  repoLabel?: string; // link text when the code covers only part of the competition
}

export const COMPETITIONS: Competition[] = [
  {
    id: 'haick',
    title: 'HAICK 2026: the School of AI Algiers datathon',
    host: 'School of AI Algiers, ESI Algiers',
    year: '2026',
    achievement:
      'First of 11 teams, 77.90 points overall in five AI challenges: Rescue Run 93.6, GSM Visualization 83.0, Have We Met Before? 82.4, Oasis Desk 68.4, Token Diet 62.1.',
    repo: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place',
    repoLabel: 'Code for the Oasis Arena challenge',
  },
  {
    id: 'exai',
    title: 'EXAI 2026: National AI Datathon',
    host: 'ENSIA Tech Community',
    year: '2026',
    achievement:
      'Second of 22 teams (96.251, 0.21 behind first) in four days and seven AI challenges, one of them secret. First in Tarqim and in the secret challenge, Hamma Trees; third in Harvest, fifth in Pulse, sixth in Miniature, eighth in Blind Sky and DroneRescue.',
    repo: '',
  },
  {
    id: 'ieee',
    title: 'IEEE Big Data Cup 2026: TrafficFlowBench',
    host: 'Kaggle',
    year: '2026',
    achievement: '51st of 801, alone, with a forecasting pipeline that is tested not to look into the future, and a technical report.',
    repo: 'https://github.com/WaelYTz/trafficflowbench-2026',
  },
  {
    id: 'zindi',
    title: 'Zindi Bias Bounty: Mapping Equity Challenge',
    host: 'Zindi',
    year: '2026',
    achievement: 'Found and documented a hidden bias in the scored road map: 2.88 million residents live behind a single road link.',
    repo: 'https://github.com/WaelYTz/resist-one-road-out',
  },
  {
    id: 'vec',
    title: 'NeurIPS 2026 Virtual Embryo Challenge',
    host: 'NeurIPS',
    year: '2026',
    achievement: 'Built and published a dashboard that tells participants which metric to improve next.',
    repo: 'https://github.com/WaelYTz/vec-leaderboard-insights',
  },
];

// Sun Tzu, The Art of War, tr. Lionel Giles (1910), public domain. The notes are Wael's.
export const WAR: [string, string][] = [
  ['If you know the enemy and know yourself, you need not fear the result of a hundred battles.', 'Know the metric, know your validation set.'],
  ['All warfare is based on deception.', 'A leaderboard can lie. Trust the validation you built honestly.'],
  ['Let your plans be dark and impenetrable as night, and when you move, fall like a thunderbolt.', 'Ship quietly, strike once.'],
  ['The victorious strategist only seeks battle after the victory has been won.', 'Win on validation first. Submit second.'],
  ['He will win who knows when to fight and when not to fight.', 'Some metrics are identities. Know which levers not to pull.'],
];

export const TECHNO_MEMORIAL = 'In memory of Technoblade, 1999-2022';
