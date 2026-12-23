import type { Dream, Line } from '../types';

const exam: Dream = {
  id: 'exam',
  project: 'exai',
  title: 'The Exam You Forgot',
  place: 'A classroom with the lights off',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'Six very small desks. One clock, looking at you.' },
    { who: 'wael', text: 'what exam.' },
    { who: 'tick', text: 'The exam.' },
  ],
  beats: [
    { id: 'late', goal: 'Find out what you are late for.', how: 'Go and see the clock.', lines: [], win: 'reach:clock' },
    {
      id: 'papers',
      goal: 'Listen to the clock.',
      how: 'Read, then carry on.',
      lines: [
        { who: 'tick', text: 'Seven papers. Four candles. When the last candle is out, you stop.', means: 'EXAI 2026: seven AI challenges in four days.' },
        { who: 'wael', text: 'i count six desks.', means: 'One of the seven challenges was kept secret.' },
        { who: 'tick', text: 'Yes.' },
        { who: 'wael', text: "...it's not going to explain, is it." },
      ],
      win: 'talk',
    },
    {
      id: 'team',
      goal: 'Put a little bed at every desk.',
      how: 'Little beds follow you. Stop beside a desk and one climbs in.',
      lines: [{ who: 'wael', text: "wake the others. i don't do exams alone.", means: 'A team effort, with team BlackWater.' }],
      win: 'count:desks=6',
    },
    {
      id: 'dark',
      goal: 'Six papers done. One is missing.',
      how: 'Press the button to close your lantern.',
      lines: [
        { who: 'tick', text: 'Last candle.' },
        { who: 'wael', text: 'you said seven...' },
      ],
      win: 'flag:lantern-closed',
    },
    {
      id: 'glow',
      goal: 'Sit down where it glows.',
      how: 'Walk to the back of the room.',
      lines: [{ who: 'narrator', text: 'Without the lantern, the back of the room is not dark at all.' }],
      win: 'reach:seventh-desk',
    },
    {
      id: 'tree',
      goal: 'Look up.',
      how: 'No hurry. The clock is looking the other way.',
      lines: [
        { who: 'narrator', text: 'A tree grows out of the seventh desk. It takes its time.' },
        { who: 'wael', text: 'the secret one... got that one too.', means: '1st of 22 in the secret challenge, Hamma Trees, with the full 100 points.' },
      ],
      win: 'talk',
    },
  ],
  end: [
    { who: 'tick', text: 'Pens down. Second place. By this much.' },
    { who: 'narrator', text: 'The clock holds its hands almost together.' },
    { who: 'wael', text: '0.21... i have sneezed further than that.', means: '2nd of 22 teams: 96.251 points, 0.21 behind first.' },
  ],
  clean: {
    result: '2nd of 22 teams at EXAI 2026, the National AI Datathon',
    part: 'With team BlackWater.',
    what: [
      'Seven AI challenges in four days, one of them kept secret. Organised by ENSIA Tech Community.',
      '1st in Tarqim and in the secret challenge, Hamma Trees, with 100 points each.',
      '3rd in Harvest, 5th in Pulse, 6th in Miniature, 8th in Blind Sky and in DroneRescue.',
      'Total 96.251 points, 0.21 behind first place. The boards are private, so there is nothing to link.',
    ],
    links: [],
  },
};
export default exam;

/** desk:* plays when a little bed climbs into that desk. What pops up is only a picture of the name. */
export const asides: Record<string, Line[]> = {
  'bed:follows': [{ who: 'narrator', text: 'A little bed. It was asleep. Now it is yours.' }],
  'desk:tarqim': [{ who: 'wael', text: 'that one is perfect. frame it.', means: '1st of 22 in Tarqim, with the full 100 points.' }],
  'desk:harvest': [{ who: 'wael', text: "third. somebody else's corn was taller.", means: '3rd of 22 in Harvest.' }],
  'desk:pulse': [{ who: 'wael', text: 'fifth. my heart was in it. look, there it is.', means: '5th of 22 in Pulse.' }],
  'desk:miniature': [{ who: 'wael', text: 'sixth. in my defence, it was tiny.', means: '6th of 22 in Miniature.' }],
  'desk:blindsky': [{ who: 'wael', text: 'eighth. it was dark.', means: '8th of 22 in Blind Sky.' }],
  'desk:drone': [{ who: 'wael', text: 'eighth. the drone is fine. thank you for asking.', means: '8th of 22 in DroneRescue.' }],
  'clock:again': [{ who: 'tick', text: 'I am not allowed to help. That desk is empty, by the way.' }],
};
export const hints: Record<string, string[]> = {
  late: ['Somebody is ticking.', 'Go to the big clock at the front of the room.'],
  team: ['Some of the little beds are under the coats.', 'Walk past a little bed, then stop next to an empty desk.'],
  dark: ['Your lantern is very bright.', 'Press the button to close the lantern.'],
  glow: ['Something is glowing at the back.', 'Walk away from the clock, to the back of the room.'],
};
