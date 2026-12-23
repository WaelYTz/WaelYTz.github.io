import type { Dream, Line } from '../types';

const traffic: Dream = {
  id: 'traffic',
  project: 'tfb',
  title: 'Beds Stuck in Traffic',
  place: 'A long road at night, with a curtain at the end',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'Every car is a bed. Every bed is stuck. A cat is asleep in the road.' },
    { who: 'wael', text: 'nobody honks. finally, a good traffic jam.' },
  ],
  beats: [
    {
      id: 'curtain',
      goal: 'Go and meet the curtain.',
      how: 'Walk along the queue to the end of the road.',
      lines: [],
      win: 'reach:curtain',
    },
    {
      id: 'later',
      goal: 'Listen to the curtain.',
      how: 'Read, then carry on.',
      lines: [
        { who: 'later', text: 'I am Later. Everything that has not happened yet is behind me.' },
        { who: 'later', text: 'At every bell I let more beds out. The last one always stops with a bump.' },
        { who: 'wael', text: "so we put a pillow there first. i don't need to peek.", means: 'The task: say where the queue will be 30 minutes ahead, using only what has already happened.' },
      ],
      win: 'talk',
    },
    {
      id: 'pillows',
      goal: 'Put a pillow where the queue will end.',
      how: 'Chalk marks show the last bells. Press the button to drop a pillow.',
      lines: [],
      win: 'count:pillows=2',
    },
    {
      id: 'gap',
      goal: 'One chalk mark is gone. Work it out.',
      how: 'Look at the marks around the gap, then drop the pillow.',
      lines: [
        { who: 'narrator', text: 'It has rained on the chalk.' },
        { who: 'wael', text: 'they hid one. cute.', means: 'Part of the task: rebuild sensor readings that were blanked out.' },
      ],
      win: 'count:pillows=3',
    },
    {
      id: 'pull',
      goal: 'Pull the curtain down.',
      how: 'Walk straight into it.',
      lines: [
        { who: 'later', text: 'Three pillows, three soft landings. You peeked.' },
        { who: 'wael', text: 'then go away. see if they move.' },
      ],
      win: 'flag:curtain-down',
    },
    {
      id: 'check',
      goal: 'Look at the pillows.',
      how: 'Read, then carry on.',
      lines: [
        { who: 'narrator', text: 'Behind the curtain there is nothing at all. The pillows are where you left them.' },
        { who: 'wael', text: 'not one millimetre.', means: 'The check: delete everything after the moment of the forecast and run again. All 160 test windows stayed identical.' },
        { who: 'narrator', text: 'The cat gets up, stretches and leaves. The beds roll home, yawning in tune.' },
      ],
      win: 'talk',
    },
  ],
  end: [
    { who: 'later', text: 'I never liked surprises either.' },
    { who: 'wael', text: '51st of 801. alone. in pyjamas.', means: '51st of 801 teams in the 2026 IEEE Big Data Cup on Kaggle, working alone.' },
  ],
  clean: {
    result: '51st of 801 teams in the 2026 IEEE Big Data Cup on Kaggle',
    part: 'Alone. One of the models starts from a public recipe, as the write-up says.',
    what: [
      'Ten simulated motorways: rebuild missing sensor readings and forecast traffic queues 30 minutes ahead.',
      'The forecast never sees the future. With everything after that moment deleted, all 160 test windows came out identical.',
      'The final model mixes boosted trees (XGBoost, LightGBM, CatBoost) with small convolutional networks.',
      'Traffic habits changed between the months, and the public ranking could not show it. The second entry was picked for that case, and it was the one that counted.',
    ],
    links: [
      { label: 'Code', url: 'https://github.com/WaelYTz/trafficflowbench-2026' },
      { label: 'Report (PDF)', url: 'https://github.com/WaelYTz/trafficflowbench-2026/blob/main/report/TrafficFlowBench_WaelYT_report.pdf' },
      { label: 'Competition', url: 'https://www.kaggle.com/competitions/2026-ieee-big-data-traffic-flow-bench' },
    ],
  },
};
export default traffic;

export const asides: Record<string, Line[]> = {
  'pillow:right': [{ who: 'narrator', text: 'Pomf.' }],
  'pillow:right:2': [{ who: 'wael', text: 'soft landing. again. yawn.' }],
  'pillow:early': [{ who: 'wael', text: 'the queue is longer than that. they always are.' }],
  'pillow:late': [{ who: 'wael', text: 'too far. nobody is that tired.' }],
  peek: [{ who: 'later', text: 'Ah. No.' }, { who: 'wael', text: "wasn't peeking. was leaning.", means: 'No forecast may use anything that happens after the moment it is made.' }],
  cat: [{ who: 'narrator', text: 'Nobody wants to be the one who wakes the cat.' }],
};
export const hints: Record<string, string[]> = {
  curtain: ['The curtain is red and very tall.', 'Walk along the road, past the last bed.'],
  pillows: ['The chalk marks are evenly spaced.', 'Drop the pillow one step past the last mark.'],
  gap: ['The rain took the mark in the middle. The steps did not change.', 'Drop the pillow one normal step past the last mark.'],
  pull: ['Curtains are not very strong.', 'Walk into the red curtain and keep walking.'],
};
