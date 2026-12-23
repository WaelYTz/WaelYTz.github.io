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
      how: 'Press the button next to each one. The bed bounces.',
      lines: [],
      win: 'count:awake=3',
    },
    {
      id: 'carry',
      goal: 'Carry the duck to Ears, then Tape, then Hm.',
      how: 'Walk up to a robot and wait a moment.',
      lines: [{ who: 'narrator', text: 'Ears finds what is wrong. Tape fixes it. Hm tries it out. They load the duck onto the bed.' }],
      win: 'count:handed=3',
    },
    {
      id: 'let-go',
      goal: 'Put the duck down and let them do it.',
      how: 'Press the button to lie down.',
      lines: [
        { who: 'wael', text: 'why are we carrying this. they have wheels.', means: 'The three agents hand the work to each other. Nobody has to stand in between.' },
      ],
      win: 'flag:lying',
    },
    {
      id: 'watch',
      goal: 'Watch. That is all.',
      how: 'There is nothing to press. Really.',
      lines: [
        { who: 'ears', text: 'Found: wheels, on the roof.' },
        { who: 'tape', text: 'Fixed it! Wheels down. And a bow.' },
        { who: 'hm', text: 'Hm. No quack.' },
        { who: 'ears', text: 'Found: beak, upside down.' },
        { who: 'tape', text: 'Fixed it!' },
        { who: 'narrator', text: 'Hm pushes the duck. The duck says quack.' },
        { who: 'hm', text: 'Hm!' },
      ],
      win: 'talk',
    },
  ],
  end: [
    { who: 'ears', text: 'Found: one person. Not moving.' },
    { who: 'tape', text: 'I used tape. It helped a little.' },
    { who: 'hm', text: 'Hm. Still asleep. Back to Tape.' },
    { who: 'wael', text: "i'm not broken. i'm off.", means: 'One agent finds problems in Python code, one fixes them, one tests the fix. A failed test goes back for another round.' },
  ],
  clean: {
    result: 'Three AI agents that find, fix and test problems in Python code',
    part: "Team of five. Wael's part: the flow between the agents, and the two agents that find and fix.",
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
  'awake:ears': [{ who: 'ears', text: 'Found: one bed. Found: one pig. Found: one duck, broken.' }],
  'awake:tape': [{ who: 'tape', text: 'Fixed it! What was it?' }],
  'awake:hm': [{ who: 'hm', text: 'Hm.' }],
  'handed:ears': [{ who: 'ears', text: 'Found: no wheels. Found: no quack.' }],
  'handed:tape': [{ who: 'tape', text: 'Fixed it! Wheels on. On top.' }],
  'handed:hm': [{ who: 'hm', text: 'Hm. No.' }],
  'wrong:order': [{ who: 'ears', text: 'Found: wrong robot.' }],
};
export const hints: Record<string, string[]> = {
  wake: ['One of them is still snoring.', 'Stand next to the robot with the closed eyes and press the button.'],
  carry: ['Ears first, then Tape, then Hm.', 'Walk to the robot with the arrow over its head.'],
  'let-go': ['You can stop now.', 'Press the button. The bed lies down.'],
};
