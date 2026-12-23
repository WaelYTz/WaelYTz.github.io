import type { Dream, Line } from '../types';

const opening: Dream = {
  id: 'opening',
  project: 'wael',
  title: "Don't Wake Wael",
  place: "Wael's room, 3:12 at night",
  mood: 'calm',
  intro: [
    { who: 'narrator', text: 'Wael is asleep. Please keep it that way.' },
    { who: 'wael', text: 'mmf... first place... put it over there, with the others...', means: '1st of 11 teams at HAICK 2026, an AI datathon with five challenges, with team BlackWater.' },
    { who: 'narrator', text: 'The bed is awake. It has been awake for a while.' },
  ],
  beats: [
    {
      id: 'stand',
      goal: 'Help the bed stand up.',
      how: 'Press the button four times, once for each leg.',
      lines: [{ who: 'narrator', text: 'It has four legs and has never used one of them.' }],
      win: 'count:legs=4',
    },
    {
      id: 'door',
      goal: 'Walk out. Softly.',
      how: 'Move slowly. The floor creaks near the desk.',
      lines: [{ who: 'wael', text: 'where are we going... is there a leaderboard...', means: 'Wael enters AI competitions on Kaggle and Zindi.' }],
      win: 'reach:door',
    },
    {
      id: 'outside',
      goal: 'See what is behind the door.',
      how: 'Read, then keep walking.',
      lines: [
        { who: 'narrator', text: 'The corridor is gone. There is a quilt here instead, and it goes on for miles.' },
        { who: 'wael', text: 'oh good. the cool side.' },
      ],
      win: 'talk',
    },
  ],
  end: [{ who: 'wael', text: "if anyone asks... i'm working.", means: 'Looking for an AI/ML job, an internship or remote freelance work.' }],
  clean: {
    result: 'Zitouni Ouail Imad Eddine builds AI models and agents',
    part: 'Computer science student at ESI Algiers, 2023 to 2028, now in the fourth of five years.',
    what: [
      '1st of 11 teams at HAICK 2026 and 2nd of 22 at EXAI 2026, both with team BlackWater.',
      'On Kaggle in 2026: 22nd of 689 with BlackWater, and 51st of 801 alone.',
      'Open to AI/ML jobs, internships and remote freelance work.',
    ],
    links: [
      { label: 'CV', url: 'https://waelytz.github.io/resume/' },
      { label: 'GitHub', url: 'https://github.com/WaelYTz' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/zitouni-ouailimadeddine/' },
      { label: 'Kaggle', url: 'https://www.kaggle.com/waelyt' },
    ],
  },
};
export default opening;

/** small reactions, played once when their event happens */
export const asides: Record<string, Line[]> = {
  creak: [{ who: 'narrator', text: 'Creak.' }, { who: 'wael', text: '...i heard that.' }],
  idle: [{ who: 'wael', text: "you drive. i'm busy." }],
};
/** first hint after 20 seconds without progress, second after 45 */
export const hints: Record<string, string[]> = {
  stand: ['The bed is looking at the button.', 'Press the button. One press, one leg. Four legs.'],
  door: ['There is light under the door.', 'Walk to the door on the left, where the light comes in.'],
};
