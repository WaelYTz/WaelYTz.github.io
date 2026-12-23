import type { Dream, Line } from '../types';

const morning: Dream = {
  id: 'morning',
  project: 'wael',
  title: 'Why Is the Bed Outside?',
  place: 'A real street, 7:58 in the morning',
  mood: 'calm',
  intro: [
    { who: 'narrator', text: 'The birds here are real. So is the street.' },
    { who: 'wael', text: 'mmh. why is it windy.' },
  ],
  beats: [
    {
      id: 'innocent',
      goal: 'Look innocent.',
      how: 'Press the button. The bed folds its legs.',
      lines: [{ who: 'wael-awake', text: '...Why is my bed outside.' }],
      win: 'flag:lying',
    },
    {
      id: 'ask',
      goal: 'Say something.',
      how: 'Pick an answer.',
      lines: [
        { who: 'narrator', text: 'The bed is furniture. The bed has always been furniture.' },
        { who: 'wael-awake', text: 'I dreamed about work again. Did I say anything?' },
      ],
      choices: [
        {
          text: 'You said you came first.',
          effect: 'retry',
          reply: [{ who: 'wael-awake', text: 'Oh. That part is true.', means: '1st of 11 teams at HAICK 2026, with team BlackWater.' }],
        },
        {
          text: 'You snored.',
          effect: 'retry',
          reply: [{ who: 'wael-awake', text: "I don't snore. I compute." }],
        },
        {
          text: "Can we talk when you're dressed?",
          effect: 'flag:contact',
          reply: [{ who: 'wael-awake', text: 'Yes. Write to me. Give me five minutes and a comb.', means: 'Seeking an AI/ML job. I’m open to internships and remote freelance work too. The email is on the card.' }],
        },
      ],
      win: 'choice',
    },
  ],
  end: [
    { who: 'narrator', text: 'Wael lies down again, just for a second.' },
    { who: 'narrator', text: 'The bed waits until nobody is looking. Then it tiptoes home.' },
  ],
  clean: {
    result: 'Seeking an AI/ML job, an internship or remote freelance work',
    part: 'Zitouni Ouail Imad Eddine, or just Wael. Computer science student at ESI Algiers, in the fourth of five years.',
    what: [
      'AI agents and chatbots that work with your own documents and follow your rules.',
      'Small models, tuned for one job, that run on a single GPU.',
      'Forecasts and recommendations from your data, with reasons and honest tests.',
    ],
    links: [
      { label: 'Write an email', url: '#email' },
      { label: 'CV', url: 'https://waelytz.github.io/resume/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/zitouni-ouailimadeddine/' },
      { label: 'GitHub', url: 'https://github.com/WaelYTz' },
      { label: 'Kaggle', url: 'https://www.kaggle.com/waelyt' },
      { label: 'Zindi', url: 'https://zindi.world/users/Wa_el' },
    ],
  },
};
export default morning;

export const asides: Record<string, Line[]> = {
  // one line, depending on what the bed brought home
  'souvenirs:few': [{ who: 'wael-awake', text: 'Did my bed go souvenir shopping?' }],
  'souvenirs:many': [{ who: 'wael-awake', text: 'I went to sleep with one pig. How did the whole gift shop get here?' }],
  bird: [{ who: 'narrator', text: 'A bird looks at the bed. The bed looks at the bird. Nobody says anything.' }],
};
export const hints: Record<string, string[]> = {
  innocent: ['Quick. Beds do not stand like that.', 'Press the button. The bed lies down.'],
};
