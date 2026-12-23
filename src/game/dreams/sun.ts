import type { Dream, Line } from '../types';

const sun: Dream = {
  id: 'sun',
  project: 'filament',
  title: 'The Sun Has Messy Hair',
  place: 'On the Sun, very early',
  mood: 'grand',
  intro: [
    { who: 'sun', text: 'No. No pictures. I have not done my hair.' },
    { who: 'wael', text: 'hold still, superstar.' },
  ],
  beats: [
    {
      id: 'comb',
      goal: 'Comb the two long hairs.',
      how: 'Walk along each dark line. Start at the gold comb.',
      lines: [{ who: 'sun', text: 'The long dark ones. They take weeks to grow and they never sit right.' }],
      win: 'count:combed=2',
    },
    {
      id: 'pieces',
      goal: 'Three short ones in a row. Or is it one?',
      how: 'Start at the comb and walk across the gaps.',
      lines: [{ who: 'wael', text: 'one hair, three pieces. it thinks it is being subtle.', means: 'A filament often looks broken in a picture, which makes it hard to outline.' }],
      win: 'count:combed=3',
    },
    {
      id: 'set',
      goal: 'Go down with the Sun.',
      how: 'Nothing to press. Enjoy the ride.',
      lines: [
        { who: 'sun', text: 'There. Now you may look at me. Briefly.' },
        { who: 'narrator', text: 'The Sun goes down slowly, with the bed on its shoulder. It hums.' },
      ],
      win: 'flag:sunset',
    },
  ],
  end: [
    { who: 'wael', text: 'the sun asked me for a second appointment.', means: 'I placed 187th of 1,458 teams in the Solar Filament Segmentation Challenge 2026 on Kaggle.' },
  ],
  clean: {
    result: 'Top 13% in Solar Filament Segmentation 2026',
    part: 'I competed solo and placed 187th of 1,458 teams on Kaggle.',
    what: [
      'My task was to trace the outlines of solar filaments in images of the Sun.',
      'Filaments are long, dark clouds of cooler gas that hang above the surface.',
      'I had to follow a filament across gaps and distinguish it from nearby sunspots, the freckles in this dream.',
    ],
    links: [
      { label: 'Leaderboard', url: 'https://www.kaggle.com/competitions/filament-segmentation-2026/leaderboard' },
      { label: 'Competition', url: 'https://www.kaggle.com/competitions/filament-segmentation-2026' },
    ],
  },
};
export default sun;

export const asides: Record<string, Line[]> = {
  freckle: [
    { who: 'sun', text: 'That is a freckle. And it tickles.' },
    { who: 'wael', text: 'long and dark is hair. round and dark is none of my business.', means: 'Sunspots are dark too, but round. Telling the two apart is part of the task.' },
  ],
  'combed:1': [{ who: 'sun', text: 'Oh. That is nice. Do not stop.' }],
  'comb:left': [{ who: 'sun', text: 'I left the comb right where you stopped.' }],
};
export const hints: Record<string, string[]> = {
  comb: ['The little comb marks your place.', 'Press the gold button to walk to the next section.'],
  pieces: ['The three short ones point at each other.', 'Start at the glowing end and keep walking, across the gaps too.'],
};
