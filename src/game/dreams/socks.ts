import type { Dream, Line } from '../types';

const socks: Dream = {
  id: 'socks',
  project: 'ooredoo',
  title: 'The Right Sock for Every Foot',
  place: 'Under an endless washing line',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'A washing line from one end of the night to the other. Every sock has a tag.' },
    { who: 'wael', text: 'somebody has cold feet. somebody always has cold feet.' },
  ],
  beats: [
    {
      id: 'open',
      goal: 'Open the sock shop.',
      how: 'Tap the star or walk to it.',
      lines: [],
      win: 'flag:open',
    },
    {
      id: 'chair',
      goal: 'Four quiet feet, please.',
      how: 'Tap a sock or choose its tag.',
      lines: [],
      choices: [
        {
          text: 'Grey · "Best seller."',
          effect: 'retry pose:grey:proud',
          reply: [
            { who: 'grey', text: 'Everybody takes me. Everybody.' },
            { who: 'chair', text: 'Thank you. I already have nine of these. Sorry.' },
            { who: 'wael', text: 'the chair would like a second opinion. or four.', means: 'Wael combined five signals to match courses to the needs of each position. The app explains each recommendation.' },
          ],
        },
        {
          text: 'Felt ×4 · "Silent steps."',
          effect: 'fitted+1 pose:chair:happy',
          reply: [
            { who: 'narrator', text: 'The chair walks up and down. You cannot hear a thing.' },
            { who: 'chair', text: 'Oh. Sorry. I mean, thank you.' },
          ],
        },
        {
          text: 'Long · "One cold leg."',
          effect: 'retry',
          reply: [{ who: 'chair', text: 'One. For four feet. They could take turns. Sorry.' }],
        },
      ],
      win: 'choice',
    },
    {
      id: 'flamingo',
      goal: 'One long leg. Just one.',
      how: 'Tap a sock or choose its tag.',
      lines: [],
      choices: [
        {
          text: 'A pair · "Two feet."',
          effect: 'retry',
          reply: [{ who: 'flamingo', text: 'Look at me. Count.' }],
        },
        {
          text: 'Long · "One cold leg."',
          effect: 'fitted+1 pose:flamingo:happy',
          reply: [
            { who: 'flamingo', text: 'One. Finally. Somebody looked at the leg.' },
            { who: 'wael', text: 'read the foot first. then the sock.', means: 'The recommender compares what 1,059 job positions need with what 10,765 courses teach.' },
          ],
        },
        {
          text: 'Grey · "Best seller."',
          effect: 'retry pose:grey:proud',
          reply: [
            { who: 'grey', text: 'Everybody ta-' },
            { who: 'flamingo', text: 'No.' },
          ],
        },
      ],
      win: 'choice',
    },
    {
      id: 'snake',
      goal: 'Next foot. Wait.',
      how: 'Try a sock or ring for help.',
      lines: [],
      choices: [
        {
          text: 'The longest sock.',
          effect: 'retry pose:snake:sock',
          reply: [
            { who: 'snake', text: 'It isss dark in here.' },
            { who: 'narrator', text: 'The snake is now inside the sock. This is not better.' },
          ],
        },
        {
          text: 'Unsure. Ask a person.',
          effect: 'fitted+1 pose:snake:happy',
          reply: [
            { who: 'narrator', text: 'A person comes by with a scarf. Nobody else had thought of a scarf.' },
            { who: 'snake', text: 'Ssscarf.' },
            { who: 'wael', text: '"not sure" is an answer too.', means: 'Picks without enough evidence behind them are marked, so a person can check them.' },
          ],
        },
      ],
      win: 'choice',
    },
    {
      id: 'bed',
      goal: 'Last customer of the night.',
      how: 'It is you. Take your favourites.',
      lines: [],
      choices: [
        { text: 'Soft slippers · "For tired feet."', effect: 'fitted+1 pose:bed:slippers', reply: [{ who: 'narrator', text: 'Now its footsteps make no sound at all. The bed is very proud of that.' }] },
        { text: 'Stripes · "When nobody looks."', effect: 'fitted+1 pose:bed:stripes', reply: [{ who: 'narrator', text: 'Somebody is always looking. The stripes are excellent.' }] },
      ],
      win: 'choice',
    },
  ],
  end: [
    { who: 'wael', text: 'every sock came with a reason. "because i said so" is for home.', means: 'At Ooredoo Algérie, Wael built a tool that recommends three courses per position and explains each one.' },
  ],
  clean: {
    result: 'Three course recommendations for each of 1,059 job positions',
    part: 'Wael built this prototype during his AI internship at Ooredoo Algérie, September to October 2026.',
    what: [
      'The recommender searches a catalogue of 10,765 courses in English and French.',
      'Wael compared three ways to match text and used five signals to rank courses.',
      'The app explains each suggestion in plain language and flags uncertain matches for review.',
      'It runs locally to keep employee data on one computer.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/WaelYTz/ooredoo-training-recommender' }],
  },
};
export default socks;

export const asides: Record<string, Line[]> = {
  chair: [{ who: 'chair', text: 'Four feet. A loud floor. The neighbours write letters. Sorry.' }],
  flamingo: [{ who: 'flamingo', text: 'I need one sock. One. Every shop sells me two.' }],
  snake: [
    { who: 'snake', text: 'I heard there are sssocks.' },
    { who: 'narrator', text: 'The snake has no feet. The snake knows.' },
  ],
  bed: [{ who: 'narrator', text: 'The bed looks at its own feet. Nobody has ever asked.' }],
  line: [{ who: 'narrator', text: 'The wind reads every tag, one after the other.' }],
  grey: [{ who: 'grey', text: 'You know me. Everybody knows me.' }],
};
export const hints: Record<string, string[]> = {
  open: ['Follow the path to the gold button.', 'Tap the gold button to walk straight to it.'],
  chair: ['What keeps the neighbours awake?', 'The felt ones are made for feet that make noise.'],
  flamingo: ['Count the feet.', 'The long one is made for one leg.'],
  snake: ['Maybe none of these is right.', 'Ask a person.'],
};
