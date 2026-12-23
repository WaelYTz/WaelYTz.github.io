import type { Dream, Line } from '../types';

const robots: Dream = {
  id: 'robots',
  project: 'swarm',
  title: 'Three Sleepy Robots',
  place: 'A messy room as big as a town',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'A wooden duck is broken. Next to it, three small robots are asleep.' },
    { who: 'wael', text: "i'd fix it myself. i'm just very horizontal." },
  ],
  beats: [
    {
      id: 'wake',
      goal: 'Wake the three robots.',
      how: 'Tap a robot or walk over and wake it.',
      lines: [],
      win: 'count:awake=3',
    },
    {
      id: 'carry',
      goal: 'Ears, then Tape, then Hm.',
      how: 'Tap or follow the gold arrow.',
      lines: [{ who: 'narrator', text: 'Ears finds the problem. Tape fixes it. Hm tests it. You drive.' }],
      win: 'count:handed=3',
    },
    {
      id: 'let-go',
      goal: 'Let the robots take over.',
      how: 'Lie down to release the duck.',
      lines: [
        { who: 'wael', text: 'why are we carrying this. they have wheels.', means: 'The three agents hand the work to each other. Nobody has to stand in between.' },
      ],
      win: 'flag:lying',
    },
    {
      id: 'watch',
      auto: true,
      goal: 'Watch. That is all.',
      how: 'There is nothing to press. Really.',
      lines: [
        { who: 'ears', text: 'Found wheels. On the roof.' },
        { who: 'tape', text: 'Fixed it! Wheels down. And a bow.' },
        { who: 'hm', text: 'Hm. No quack.' },
        { who: 'ears', text: 'Found the beak. Upside down.' },
        { who: 'tape', text: 'Fixed it!' },
        { who: 'narrator', text: 'Hm pushes the duck. The duck says quack.' },
        { who: 'hm', text: 'Hm!' },
      ],
      win: 'talk',
    },
  ],
  end: [
    { who: 'ears', text: 'Found one engineer. Recharging.' },
    { who: 'tape', text: 'I put a heart on the bed. For morale.' },
    { who: 'hm', text: 'Hm. Still asleep. Back to Tape.' },
    { who: 'wael', text: 'scheduled maintenance. come back in eight hours.', means: 'One agent finds problems in Python code, one fixes them, one tests the fix. A failed test goes back for another round.' },
  ],
  clean: {
    result: 'Three AI agents that find, fix and test problems in Python code',
    part: 'On a team of five, Wael built the LangGraph workflow and the Auditor agent, and improved the Fixer.',
    what: [
      'The first agent reads the code with a checker (Pylint) and a language model and lists the problems.',
      'The second rewrites the code. The third writes tests and runs them.',
      'If a test fails, the work goes back to the second agent, up to a set number of rounds.',
      'Built with LangGraph, LangChain and Gemini.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/WaelYTz/Refactoring-Swarm-El-equipe' }],
  },
};
export default robots;

export const asides: Record<string, Line[]> = {
  'awake:ears': [{ who: 'ears', text: 'Found one bed, one pig and one broken duck.' }],
  'awake:tape': [{ who: 'tape', text: 'Fixed it! What was it?' }],
  'awake:hm': [{ who: 'hm', text: 'Hm.' }],
  'handed:ears': [{ who: 'ears', text: 'Missing wheels. Missing quack.' }],
  'handed:tape': [{ who: 'tape', text: 'Fixed it! Wheels on. On top.' }],
  'handed:hm': [{ who: 'hm', text: 'Hm. No.' }],
  'wrong:order': [{ who: 'ears', text: 'Try the robot with the gold arrow.' }],
  'duck': [{ who: 'narrator', text: 'The duck opens its beak. Somewhere, a floorboard squeaks.' }],
  'ball': [{ who: 'wael', text: 'put it back exactly where it was. i have a system.' }],
};
export const hints: Record<string, string[]> = {
  wake: ['One of them is still snoring.', 'Stand next to the robot with the closed eyes and press the button.'],
  carry: ['Ears first, then Tape, then Hm.', 'Walk to the robot with the arrow over its head.'],
  'let-go': ['You can stop now.', 'Press the button. The bed lies down.'],
};
