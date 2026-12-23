import type { Dream, Line } from '../types';

const road: Dream = {
  id: 'road',
  project: 'road',
  title: 'The Neighbourhood With One Way Out',
  place: 'A tidy little town behind a hedge',
  mood: 'calm',
  intro: [
    { who: 'heron', text: 'One road in. One road out. This is the cleanest map in the country.' },
    { who: 'wael', text: "clean isn't the same as right.", means: 'The map layer in the challenge leaves out service roads and footpaths, so some exits do not show on it.' },
  ],
  beats: [
    {
      id: 'find',
      goal: 'Find two ways out that are not on the map.',
      how: 'Walk through the gaps. Your foot draws a chalk line behind you.',
      lines: [{ who: 'letterbox', text: "I'm not saying there is a path behind the bakery. I'm saying the postman smells of bread." }],
      win: 'count:paths=2',
    },
    {
      id: 'button',
      goal: 'Now check Button Street.',
      how: 'Walk to the very end of it.',
      lines: [],
      win: 'reach:button-end',
    },
    {
      id: 'mark',
      goal: 'Button Street has no second way out.',
      how: 'Decide what goes on the map.',
      lines: [{ who: 'narrator', text: 'A wall, a hedge, a wall. You look twice. There is nothing here.' }],
      choices: [
        {
          text: 'Draw a road anyway. It looks better.',
          effect: 'retry',
          reply: [
            { who: 'heron', text: 'A road that is not there? People would run to it.' },
            { who: 'wael', text: 'right. erase it.' },
          ],
        },
        {
          text: 'Hang a lantern here. These people go first.',
          effect: 'flag:lantern-hung',
          reply: [{ who: 'wael', text: "now nobody can say they didn't know.", means: 'The result is a public list of 5,095 places with one exit and high wildfire hazard, sorted by county.' }],
        },
      ],
      win: 'choice',
    },
    {
      id: 'evening',
      goal: 'Lead them out. No running.',
      how: 'Walk to the bridge. The little lights follow you.',
      lines: [
        { who: 'narrator', text: 'The sky behind the hills turns orange. It is time to go.' },
        { who: 'narrator', text: 'Nobody runs. Everybody knows the way, and Button Street is already in front.' },
      ],
      win: 'reach:bridge',
    },
  ],
  end: [
    { who: 'heron', text: 'My map is not tidy any more.' },
    { who: 'wael', text: 'good. tidy maps forget people.', means: '2.88 million people in the study live in 13,775 places with a single road out.' },
  ],
  clean: {
    result: 'Who has only one road out, and who does the map forget?',
    part: 'With team resist, for the Zindi Bias Bounty.',
    what: [
      '2.88 million residents (7.1%) live in 13,775 places that hang on one single road.',
      'For 17.5% of those in the areas with the highest wildfire hazard, a second exit exists, but only on small roads the challenge map leaves out.',
      'Checked against OpenStreetMap and the US public-road inventory. The result is a list of 5,095 high-hazard places.',
      'One script checks all 107 numbers in the report again.',
    ],
    links: [
      { label: 'Code and data', url: 'https://github.com/WaelYTz/resist-one-road-out' },
      { label: 'Findings', url: 'https://github.com/WaelYTz/resist-one-road-out/blob/main/discovery/FINDINGS.md' },
    ],
  },
};
export default road;

export const asides: Record<string, Line[]> = {
  'path:bakery': [
    { who: 'heron', text: 'A path. Behind the ovens. Since when?' },
    { who: 'letterbox', text: 'Since the ovens.' },
    { who: 'wael', text: "it was always there. you just didn't draw it.", means: 'For 17.5% of these residents in the highest-hazard areas, a second exit exists only on roads the map leaves out.' },
  ],
  'path:lamps': [
    { who: 'heron', text: 'Another one, behind the lamps. There is chalk on my gloves now.' },
  ],
  'gap:closed': [{ who: 'narrator', text: 'Only a hedge. A very good hedge.' }],
  letterbox: [{ who: 'letterbox', text: "I hear everything. I'm mostly a mouth." }],
};
export const hints: Record<string, string[]> = {
  find: ['Follow the smell of bread, then look behind the street lamps.', 'Walk through the gap next to the bakery, then the one behind the last lamp.'],
  button: ['Button Street has round windows.', 'Walk down the street with the round windows, to the wall.'],
  evening: ['The bridge has two lights.', 'Follow your chalk line to the bridge.'],
};
