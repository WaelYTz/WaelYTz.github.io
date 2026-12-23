import type { Dream, Line } from '../types';

const sea: Dream = {
  id: 'sea',
  project: 'umud',
  title: 'The Sea You Can Only Hear',
  place: 'A black sea without a moon',
  mood: 'grand',
  intro: [
    { who: 'narrator', text: 'The bed floats. This is news to the bed.' },
    { who: 'wael', text: "can't see anything. good. eyes are overrated." },
  ],
  beats: [
    {
      id: 'knock',
      goal: 'Knock on the water.',
      how: 'Knock three times to see what the echoes find.',
      lines: [],
      win: 'count:knocks=3',
    },
    {
      id: 'island',
      goal: 'Somebody out there is humming.',
      how: 'Follow the gold arrow. Knock to light the water.',
      lines: [{ who: 'narrator', text: 'Far away there is one low note. It sounds cold.' }],
      win: 'reach:island',
    },
    {
      id: 'cold',
      goal: 'Listen.',
      how: 'Read, then carry on.',
      lines: [
        { who: 'narrator', text: 'A small round island. You lean on it for a moment.' },
        { who: 'big', text: 'my. blanket. is. too. small.' },
        { who: 'wael', text: 'then we measure. hold still. whatever you are.', means: 'I worked with my team to measure muscles in ultrasound images, which are pictures made of echoes.' },
      ],
      win: 'talk',
    },
    {
      id: 'measure',
      goal: 'Measure it in the dark, three times.',
      how: 'Go to each glowing buoy and knock there.',
      lines: [],
      win: 'count:measured=3',
    },
    {
      id: 'blanket',
      goal: 'Let the blanket down.',
      how: 'Read, then look around.',
      lines: [
        { who: 'narrator', text: 'A blanket as wide as a harbour comes down. It fits to the centimetre.' },
        { who: 'big', text: 'warm.' },
        { who: 'narrator', text: 'The whole sea lights up from below. The island opens one eye.' },
      ],
      win: 'talk',
    },
  ],
  end: [{ who: 'wael', text: '22nd of 689. with my eyes closed.', means: '22nd of 689 teams in the UMUD Challenge on Kaggle, with team BlackWater.' }],
  clean: {
    result: '22nd of 689 teams in the UMUD Challenge on Kaggle',
    part: 'With team BlackWater.',
    what: [
      'Our team measured three features of muscle architecture in ultrasound images.',
      'Two buoys mark the length and angle of a bundle of muscle fibres. The third marks the thickness of the muscle.',
      'The knocks mimic the way ultrasound uses echoes to form a picture.',
    ],
    links: [
      { label: 'Leaderboard', url: 'https://www.kaggle.com/competitions/umud-challenge-muscle-architecture-in-ultrasound-data/leaderboard' },
      { label: 'Competition', url: 'https://www.kaggle.com/competitions/umud-challenge-muscle-architecture-in-ultrasound-data' },
    ],
  },
};
export default sea;

export const asides: Record<string, Line[]> = {
  'knock:1': [{ who: 'narrator', text: 'The echo draws a teacup.' }],
  'knock:2': [{ who: 'narrator', text: 'Three rocks. One of them is a boot.' }],
  'measured:length': [{ who: 'wael', text: 'long. very long. write that down.', means: 'One measurement was the length of a bundle of muscle fibres.' }],
  'measured:thickness': [{ who: 'wael', text: "thick. don't tell it i said that.", means: 'Another measurement was the thickness of the muscle.' }],
  'measured:lean': [{ who: 'wael', text: 'and it leans. a little to the left. like me.', means: 'We measured the angle at which the bundles lean.' }],
};
export const hints: Record<string, string[]> = {
  knock: ['The water is waiting for a knock.', 'Press the button three times.'],
  island: ['The hum gets louder as you get closer.', 'Knock and steer towards the round shape.'],
  measure: ['The buoys blink slowly, one after the other.', 'Go to a glowing buoy and press the button.'],
};
