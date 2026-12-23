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
      id: 'chair',
      goal: 'Find socks for the chair.',
      how: 'Read the tags and pick one.',
      lines: [{ who: 'chair', text: 'Sorry. Four feet. A loud floor. The neighbours write letters. Sorry.' }],
      choices: [
        {
          text: 'The grey one. "Everybody takes me."',
          effect: 'retry pose:grey:proud',
          reply: [
            { who: 'grey', text: 'Everybody takes me. Everybody.' },
            { who: 'chair', text: 'Thank you. I already have nine of these. Sorry.' },
            { who: 'wael', text: "popular isn't the same as right.", means: 'A plain list of popular courses even won one test, because most had been sent to everybody. The report says so.' },
          ],
        },
        {
          text: 'Four felt ones. "For feet that make noise."',
          effect: 'fitted+1 pose:chair:happy',
          reply: [
            { who: 'narrator', text: 'The chair walks up and down. You cannot hear a thing.' },
            { who: 'chair', text: 'Oh. Sorry. I mean: thank you.' },
          ],
        },
        {
          text: 'A long one. "For one cold leg."',
          effect: 'retry',
          reply: [{ who: 'chair', text: 'One. For four feet. They could take turns. Sorry.' }],
        },
      ],
      win: 'choice',
    },
    {
      id: 'flamingo',
      goal: 'Next foot: the flamingo.',
      how: 'Read the tags and pick one.',
      lines: [{ who: 'flamingo', text: 'I need one sock. One. Every shop sells me two.' }],
      choices: [
        {
          text: 'A lovely pair. "For two feet."',
          effect: 'retry',
          reply: [{ who: 'flamingo', text: 'Look at me. Count.' }],
        },
        {
          text: 'A long one. "For one cold leg."',
          effect: 'fitted+1 pose:flamingo:happy',
          reply: [
            { who: 'flamingo', text: 'One. Finally. Somebody looked at the leg.' },
            { who: 'wael', text: 'read the foot first. then the sock.', means: 'The recommender compares what 1,059 job positions need with what 10,765 courses teach.' },
          ],
        },
        {
          text: 'The grey one. "Everybody takes me."',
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
      how: 'Read the tags and pick one. Or do not.',
      lines: [
        { who: 'snake', text: 'I heard there are sssocks.' },
        { who: 'narrator', text: 'The snake has no feet. The snake knows.' },
      ],
      choices: [
        {
          text: 'The longest one, for sure.',
          effect: 'retry pose:snake:sock',
          reply: [
            { who: 'snake', text: 'It isss dark in here.' },
            { who: 'narrator', text: 'The snake is now inside the sock. This is not better.' },
          ],
        },
        {
          text: "I'm not sure. Let's ask a person.",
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
      goal: 'The last customer has four feet and walked all night.',
      how: 'It is you. Take the ones you like.',
      lines: [{ who: 'narrator', text: 'The bed looks at its own feet. Nobody has ever asked.' }],
      choices: [
        { text: 'Soft slippers. "For feet that walked enough."', effect: 'fitted+1 pose:bed:slippers', reply: [{ who: 'narrator', text: 'From now on the bed makes no sound at all. It is very proud of that.' }] },
        { text: 'Stripy socks. "For when nobody is looking."', effect: 'fitted+1 pose:bed:stripes', reply: [{ who: 'narrator', text: 'Somebody is always looking. The stripes are excellent.' }] },
      ],
      win: 'choice',
    },
  ],
  end: [
    { who: 'wael', text: 'every sock came with a reason. "because i said so" is for home.', means: 'Internship at Ooredoo Algérie: three courses for every position, each with a reason in plain words.' },
  ],
  clean: {
    result: 'The right training course for each of 1,059 job positions, with a reason',
    part: "Wael's AI internship at Ooredoo Algérie, September to October 2026. Not an official product.",
    what: [
      'Compares 1,059 positions with 10,765 courses in English and French and suggests the best three.',
      'Every suggestion says why in plain words. Doubtful ones are marked for a person to check.',
      'Three language models were compared before one was picked. A few courses that got suggested to everybody were found and held back.',
      'Everything runs on one computer, so employee data never leaves it.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/WaelYTz/ooredoo-training-recommender' }],
  },
};
export default socks;

export const asides: Record<string, Line[]> = {
  line: [{ who: 'narrator', text: 'The wind reads every tag, one after the other.' }],
  grey: [{ who: 'grey', text: 'You know me. Everybody knows me.' }],
};
export const hints: Record<string, string[]> = {
  chair: ['What is the problem: cold feet, or noise?', 'The felt ones are made for feet that make noise.'],
  flamingo: ['Count the feet.', 'The long one is made for one leg.'],
  snake: ['Maybe none of these is right.', 'Ask a person.'],
};
