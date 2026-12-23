import type { Dream, Line } from '../types';

const slide: Dream = {
  id: 'slide',
  project: 'gpt',
  title: 'The Slide That Learned to Talk',
  place: 'A slide that starts above the clouds',
  mood: 'grand',
  intro: [
    { who: 'narrator', text: 'You cannot see the bottom from up here.' },
    { who: 'wael', text: 'steep first. then boring. boring is where it gets good.', means: 'The slide has the shape of a training curve: fast progress first, then a long, slow stretch.' },
  ],
  beats: [
    {
      id: 'top',
      goal: 'Go to the edge.',
      how: 'Walk. Gravity does the rest.',
      lines: [
        { who: 'narrator', text: 'Something as small as a crumb is sitting there. It tries to say hello.' },
        { who: 'voice', text: 'kq. zzt. mmp.', means: 'A new language model knows nothing, so it starts with noise. We wrote these lines, the model did not.' },
      ],
      win: 'reach:edge',
    },
    {
      id: 'letters',
      goal: 'Catch letters for the small voice.',
      how: 'Lean left and right. The slide does the rest.',
      lines: [],
      win: 'count:letters=10',
    },
    {
      id: 'cut',
      goal: 'The slide has run out. Save your place.',
      how: 'Press the button to plant the flag.',
      lines: [
        { who: 'narrator', text: 'The slide stops in the middle of the sky. A sign says: 12 HOURS. TIME IS UP.' },
        { who: 'wael', text: "relax. that's what the flag is for.", means: 'Free GPU sessions end after 12 hours. The training saves its progress and picks up where it stopped.' },
      ],
      win: 'flag:saved',
    },
    {
      id: 'again',
      goal: 'Carry on from the flag.',
      how: 'Lean left and right, same as before.',
      lines: [{ who: 'narrator', text: 'Nothing is lost. The rest of the slide grows out of the flag.' }],
      win: 'count:letters=20',
    },
    {
      id: 'bottom',
      goal: 'Talk to the small voice.',
      how: 'Pick a question.',
      lines: [
        { who: 'voice', text: 'Hello. This morning I did not know any words.' },
        { who: 'wael', text: 'a billion little pieces of reading, and now it has manners.', means: 'Trained on about a billion tokens (pieces of words), on free Kaggle GPUs.' },
      ],
      choices: [
        { text: 'What is your favourite word?', effect: 'retry', reply: [{ who: 'voice', text: '"Blanket". It is long and it is warm.' }] },
        { text: 'Is there something you want to say?', reply: [{ who: 'voice', text: 'Good night. I was saving it.' }] },
      ],
      win: 'choice',
    },
  ],
  end: [
    { who: 'wael', text: "every part of it. we don't buy voices in this house.", means: 'Data pipeline, model, training loop and text generation, written by hand with AbderrahmaneTB.' },
    { who: 'wael', text: 'ninety-seven million, seven hundred thousand numbers. i tucked them all in.', means: 'The model has 97.7 million parameters: 12 layers, 12 heads and a context of 512 tokens.' },
  ],
  clean: {
    result: 'A 97.7-million-parameter GPT, built from scratch',
    part: "Wael and AbderrahmaneTB. Wael's part: the training loop and its restarts, checks on the data, text generation and tests.",
    what: [
      'Every stage of a small language model: data, tokenizer, model, training, sampling and a chat page.',
      'The model and the training loop are plain PyTorch. The tokenizer has 16,000 pieces.',
      'Trained on about a billion tokens on free Kaggle GPUs. It saves itself and carries on exactly where each 12-hour session stopped.',
      'The goal was learning how all of it works.',
    ],
    links: [{ label: 'Code', url: 'https://github.com/llm-lab-dz/llm-from-scratch' }],
  },
};
export default slide;

/** letters:N plays when the bed has caught N letters */
export const asides: Record<string, Line[]> = {
  'letters:3': [{ belowOnPhone: true, who: 'voice', text: 'th. th. the. the the the.' }],
  'letters:7': [{ belowOnPhone: true, who: 'voice', text: 'the bed is a bed is a bed.' }],
  'letters:8': [{ belowOnPhone: true, who: 'wael', text: 'it likes beds. good taste.' }],
  'letters:13': [{ belowOnPhone: true, who: 'voice', text: 'the bed is going down. the bed is happy.' }],
  'letters:17': [{ belowOnPhone: true, who: 'voice', text: 'I think the bed is going somewhere.' }],
  'letter:missed': [{ belowOnPhone: true, who: 'wael', text: "leave it. there's always more reading." }],
};
export const hints: Record<string, string[]> = {
  top: ['The edge is right there.', 'Walk to the end of the cloud.'],
  letters: ['The letters come in lines.', 'Steer into the wooden letters.'],
  cut: ['The flag is on the bed already.', 'Press the button to plant the flag.'],
  again: ['Same slide, new part.', 'Steer into the wooden letters.'],
};
