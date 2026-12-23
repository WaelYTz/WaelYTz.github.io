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
      goal: 'Comb two of the long dark hairs.',
      how: 'Step on one end and walk along it to the other.',
      lines: [{ who: 'sun', text: 'The long dark ones. They take weeks to grow and they never sit right.' }],
      win: 'count:combed=2',
    },
    {
      id: 'pieces',
      goal: 'Three short ones in a row. Or is it one?',
      how: 'Walk along all three in one go.',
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
      win: 'talk',
    },
  ],
  end: [
    { who: 'wael', text: "187th best hairdresser out of 1,458. i'll take it.", means: '187th of 1,458 teams in the Solar Filament Segmentation Challenge 2026 on Kaggle, working alone.' },
  ],
  clean: {
    result: '187th of 1,458 teams in the Solar Filament Segmentation Challenge 2026',
    part: 'Alone, on Kaggle.',
    what: [
      'The task: find every filament in photos of the Sun and draw its exact outline.',
      'Filaments are long, dark clouds of cooler gas that hang above the surface.',
      'The code is not public.',
    ],
    links: [{ label: 'Competition', url: 'https://www.kaggle.com/competitions/filament-segmentation-2026' }],
  },
};
export default sun;

export const asides: Record<string, Line[]> = {
  freckle: [
    { who: 'sun', text: 'That is a freckle. And it tickles.' },
    { who: 'wael', text: 'long and dark is hair. round and dark is none of my business.', means: 'Sunspots are dark too, but round. Telling the two apart is part of the task.' },
  ],
  'combed:1': [{ who: 'sun', text: 'Oh. That is nice. Do not stop.' }],
  'combed:2': [{ who: 'sun', text: 'Put a bow in it. I am worth a bow.' }],
  'comb:left': [{ who: 'sun', text: 'You stopped in the middle. Now it is worse.' }],
};
export const hints: Record<string, string[]> = {
  comb: ['One end of a dark hair is glowing.', 'Step on the glowing end and walk along the dark line.'],
  pieces: ['The three short ones point at each other.', 'Start at the glowing end and keep walking, across the gaps too.'],
};
