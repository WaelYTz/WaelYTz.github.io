import type { Dream, Line } from '../types';

const crossing: Dream = {
  id: 'crossing',
  project: 'chowk',
  title: 'You Are the Traffic Light',
  place: 'A crossing where everybody is waiting',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'Four roads meet here. In the middle there is a round stand, exactly as big as a bed.' },
    { who: 'tock', text: 'Thirty for them. Thirty for you. Thirty for nobody. I do not look.' },
    { who: 'wael', text: "there's nobody there. you're being polite to a road.", means: 'A fixed-time traffic light follows a timetable, whether anyone is waiting or not.' },
  ],
  beats: [
    { id: 'stand', goal: 'Step onto the round stand.', how: 'Walk to the middle of the crossing.', lines: [], win: 'reach:stand' },
    {
      id: 'turn',
      goal: 'Let the carts through. You can see who is waiting.',
      how: 'Press the button to turn. The road you face may go.',
      lines: [{ who: 'wael', text: 'see, this is the trick. eyes.', means: 'ChowkPilot decides from what a roadside camera would count: queues, waiting time and full exits.' }],
      win: 'count:through=12',
    },
    {
      id: 'lamp',
      goal: 'The small one with the blue lamp goes first.',
      how: 'Turn until you face it.',
      lines: [
        { who: 'narrator', text: 'At the back of a queue, a very small cart with a blue lamp says excuse me.' },
        { who: 'wael', text: 'everyone else can dream a bit longer.', means: 'In simulation, ambulances lost 67% less time than with fixed-time lights.' },
      ],
      win: 'flag:lamp-through',
    },
    {
      id: 'fifth',
      goal: 'A fifth road. Same idea.',
      how: 'Press the button to turn. The road you face may go.',
      lines: [
        { who: 'narrator', text: 'A fifth road unrolls itself and joins in.' },
        { who: 'tock', text: 'That was not there. I have no number for that.' },
        { who: 'wael', text: 'never seen it before. still know it.', means: 'Tested on three real parts of Hyderabad that it had never seen in training.' },
      ],
      win: 'count:through=20',
    },
  ],
  end: [
    { who: 'tock', text: 'You looked at them. I never thought of looking.' },
    { who: 'wael', text: "fifty-nine percent less waiting. you're welcome.", means: 'Average delay was 59% lower than with fixed-time lights. Over lights with sensors the gain was too small to count.' },
  ],
  clean: {
    result: 'A traffic light that looks: 59% less waiting than a fixed timetable, in simulation',
    part: "With AbderrahmaneTB, for NeuralStorm 2026. Wael's part: the GPU training runs, the time-gap features and choosing the final version.",
    what: [
      'ChowkPilot picks the next green light every five seconds, from what a roadside camera can count.',
      'Tested on three real areas of Hyderabad that it never saw in training.',
      'Average delay 59% lower and ambulance delay 67% lower than with fixed-time lights.',
      'Against modern lights with sensors, the difference was too small to be sure of.',
    ],
    links: [
      { label: 'Project page', url: 'https://abderrahmanetb.github.io/chowkpilot/' },
      { label: 'Video', url: 'https://www.youtube.com/watch?v=ymLgzVjIqkI' },
      { label: 'Code', url: 'https://github.com/AbderrahmaneTB/chowkpilot' },
    ],
  },
};
export default crossing;

export const asides: Record<string, Line[]> = {
  'through:1': [{ who: 'narrator', text: 'The first cart rolls past and nods.' }],
  'through:8': [{ who: 'tock', text: 'Nine. Ten. Why is it quiet.' }],
  'turned:empty': [{ who: 'wael', text: 'empty. we just waved at a road.' }],
  tock: [{ who: 'tock', text: 'Please do not talk to me. I am at seventeen.' }],
};
export const hints: Record<string, string[]> = {
  stand: ['The round stand is in the middle.', 'Walk onto the round stand.'],
  turn: ['One road has a longer queue than the others.', 'Press the button until you face the longest queue.'],
  lamp: ['Look for the blue light.', 'Press the button until you face the blue lamp.'],
  fifth: ['The new road counts too.', 'Press the button until you face the longest queue.'],
};
