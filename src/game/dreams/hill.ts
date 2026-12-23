import type { Dream, Line } from '../types';

const hill: Dream = {
  id: 'hill',
  project: 'technoblade',
  title: 'The Quiet Hill',
  place: 'A hill with one small fire',
  mood: 'calm',
  intro: [{ who: 'wael', text: 'shh.' }],
  beats: [
    {
      id: 'up',
      goal: 'Walk up. There is no hurry.',
      how: 'Follow the small white flowers.',
      lines: [],
      win: 'reach:top',
    },
    {
      id: 'still',
      goal: 'Stay for a while.',
      how: 'Nothing to press. The stars come out when you stand still.',
      lines: [
        { who: 'narrator', text: 'There is a crown on a cushion, next to the fire.' },
        { who: 'narrator', text: 'The pig climbs down, takes off its own crown and sits beside it.' },
      ],
      win: 'count:stars=7',
    },
    {
      id: 'crown',
      goal: 'Stay as long as you like.',
      how: 'Carry on when you are ready.',
      lines: [
        { who: 'wael', text: 'that one stays here. nobody touches the crown.' },
        { who: 'narrator', text: 'The fire will still be on tomorrow. Somebody always brings wood.' },
      ],
      win: 'talk',
    },
  ],
  end: [{ who: 'wael', text: 'ok. the pig gets the good pillow tonight.' }],
  clean: {
    result: 'In memory of Technoblade, 1999-2022',
    part: 'Not a project. A thank you.',
    what: ['For the jokes, the patience and a great many potatoes.'],
    links: [{ label: 'His videos', url: 'https://www.youtube.com/@Technoblade' }],
  },
};
export default hill;

export const asides: Record<string, Line[]> = {
  flowers: [{ who: 'narrator', text: 'Potato flowers. Somebody planted a great many of them.' }],
  crown: [{ who: 'narrator', text: 'It is a little too big for everybody else.' }],
};
export const hints: Record<string, string[]> = {
  up: ['The flowers go all the way up.', 'Follow the white flowers to the fire.'],
  still: ['You do not have to do anything.', 'Let go of the keys, or take your finger off the screen.'],
};
