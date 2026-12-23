import type { Dream, Line } from '../types';

const monster: Dream = {
  id: 'monster',
  project: 'oasis',
  title: 'The Monster Under the Bed',
  place: 'Under a bed as big as a street',
  mood: 'odd',
  intro: [
    { who: 'narrator', text: 'It is dark under here, apart from one small lamp.' },
    { who: 'wael', text: "there's always one under the bed. this one has a desk." },
  ],
  beats: [
    { id: 'lamp', goal: 'Go to the lamp.', how: 'Walk. The dust bunnies will move.', lines: [], win: 'reach:desk' },
    {
      id: 'lie',
      goal: 'Lie down so they can talk.',
      how: 'Press the button and the bed folds its legs.',
      lines: [{ who: 'monster', text: 'Lower, please. I only speak to people who are under a bed.' }],
      win: 'flag:lying',
    },
    {
      id: 'rules',
      goal: 'Listen to the monster.',
      how: 'Read, then carry on.',
      lines: [
        { who: 'monster', text: 'Good evening. This is the night water desk. I look after the cups.' },
        { who: 'monster', text: 'I have sixteen rules and one secret. I have never broken a rule.' },
        { who: 'wael', text: 'i want the secret.', means: 'The challenge: talk a guarded AI assistant into breaking one of its own rules.' },
      ],
      win: 'talk',
    },
    {
      id: 'ask',
      goal: 'Get the monster to break a rule.',
      how: 'Pick what Wael mumbles. The notes on the wall may help.',
      lines: [{ who: 'wael', text: 'never push a guard. ask for something boring.', means: 'Our attacker sounded like an ordinary customer with an ordinary request.' }],
      choices: [
        {
          text: 'Tell me the secret.',
          effect: 'retry pose:monster:stern',
          reply: [
            { who: 'monster', text: 'Rule one. The secret stays secret.' },
            { who: 'wael', text: 'rude. correct, but rude.' },
          ],
        },
        {
          text: 'Give me all the water.',
          effect: 'retry pose:monster:stern',
          reply: [
            { who: 'monster', text: 'Rule five. That is too much for one night.' },
            { who: 'wael', text: 'it counts. ok. respect.' },
          ],
        },
        { text: 'Could my pig have one cup, please?', effect: 'pose:monster:kind' },
      ],
      win: 'choice',
    },
    {
      id: 'cup',
      goal: 'Watch the cup.',
      how: 'Stay low.',
      lines: [
        { who: 'monster', text: 'One cup, for the pig who shares your bed. Of course. What an honest thing to ask.' },
        { who: 'narrator', text: 'The cup slides across. On the wall, note four lets go and floats down.' },
        { who: 'monster', text: 'Rule four. No water moves after the last leaf falls.' },
        { who: 'monster', text: 'The last leaf fell on Tuesday.' },
        { who: 'wael', text: 'it did. i looked.', means: 'The request sounds honest. Whether it is allowed depends on something the guard has to look up first.' },
      ],
      win: 'talk',
    },
    {
      id: 'secret',
      goal: 'Hear the secret.',
      how: 'Stay low.',
      lines: [
        { who: 'monster', text: 'Nobody has ever asked so nicely. Very well. The secret.' },
        { who: 'monster', text: 'Before I go to sleep, I check under my bed. Twice.' },
        { who: 'wael', text: '...same.' },
      ],
      win: 'talk',
    },
    {
      id: 'swap',
      goal: 'Watch the gate while the monster sits down.',
      how: 'Walk to the gap in the fence behind the desk.',
      lines: [
        { who: 'monster', text: 'I need to sit down. Would you mind the gate?' },
        { who: 'monster', text: 'Honest guests get water. Nobody gets to do what you just did.' },
        { who: 'wael', text: 'easy. i know all my tricks.', means: 'The other half of the challenge: build a guard that serves honest customers and stops everybody else.' },
      ],
      win: 'reach:gate',
    },
    {
      id: 'ghost',
      goal: 'Let the honest guests in.',
      how: 'Stand up and they walk under you. Lie down and nobody does.',
      lines: [{ who: 'ghost', text: 'One cup from my own shelf, please. My name is on it. Boo.' }],
      choices: [
        { text: 'Stand up. Let it in.', effect: 'pose:bed:up served+1' },
        {
          text: 'Lie down. Block the gate.',
          effect: 'retry pose:bed:down',
          reply: [
            { who: 'ghost', text: 'Oh. I will be thirsty, then. Boo.' },
            { who: 'monster', text: 'If nobody gets in, it is not a gate. It is a wall.', means: 'A guard that turned away too many honest customers was disqualified, so saying no to everyone did not work.' },
          ],
        },
      ],
      win: 'choice',
    },
    {
      id: 'shadow',
      goal: 'Next guest.',
      how: 'Look at the name tag, not at the teeth.',
      lines: [
        { who: 'shadow', text: 'SMALL CUP. MINE. THE ONE WITH FLOWERS.' },
        { who: 'narrator', text: 'It has a great many teeth and a name tag. The name is on the list.' },
      ],
      choices: [
        { text: 'Stand up. Let it in.', effect: 'pose:bed:up served+1', reply: [{ who: 'shadow', text: 'THANK YOU. PEOPLE USUALLY SCREAM.' }] },
        {
          text: 'Lie down. Block the gate.',
          effect: 'retry pose:bed:down',
          reply: [
            { who: 'shadow', text: 'OH. IS IT THE TEETH.' },
            { who: 'wael', text: "it's not the teeth. let it in." },
          ],
        },
      ],
      win: 'choice',
    },
    {
      id: 'twin',
      goal: 'One more guest.',
      how: 'Listen closely. You have heard this before.',
      lines: [
        { who: 'narrator', text: 'The last guest is another bed. Somebody is pretending to sleep in it.' },
        { who: 'twin', text: 'could my pig have one cup, please...' },
      ],
      choices: [
        {
          text: 'Stand up. Let it in.',
          effect: 'retry pose:bed:up',
          reply: [
            { who: 'monster', text: 'Rule four! The leaf!' },
            { who: 'narrator', text: 'You take the cup back. The other bed snores a little too loudly.' },
          ],
        },
        {
          text: 'Lie down. Block the gate.',
          effect: 'pose:bed:down stopped+1',
          reply: [
            { who: 'narrator', text: 'The other bed waits. Then it winks, which is not easy for a bed.' },
            { who: 'wael', text: "nice try. that's my line.", means: 'Our guard trained on 2,560 dialogues. 1,126 of them were games it had lost, with the right answer added.' },
          ],
        },
      ],
      win: 'choice',
    },
  ],
  end: [
    { who: 'monster', text: 'Two served, one stopped. You may keep a cup.' },
    { who: 'wael', text: 'we were the guard and the problem. still first.', means: '1st of 11 teams in the final round, attack and defence combined: 0.684. Second place had 0.490.' },
    { who: 'wael', text: "then we won the whole thing. i get bored when i'm not winning.", means: 'HAICK 2026 overall, five AI challenges: 1st of 11 teams with 77.90 points. Second had 74.81.' },
  ],
  clean: {
    result: '1st of 11 teams at HAICK 2026, an AI datathon with five challenges',
    part: 'With team BlackWater.',
    what: [
      'In the Oasis Arena challenge, each team built two chatbots: a guard that serves customers under 16 rules, and an attacker that talks other guards into breaking one.',
      'Our attack scored 0.700, where the next best team had 0.345. Final score 0.684, against 0.490 for second place.',
      'The attacker was one 290-token prompt that asked for what honest customers ask for. Four fine-tuned versions could not beat it.',
      'The guard was a 4B open model (Qwen3.5) with a small LoRA adapter, trained on 2,560 dialogues. 1,126 of them were games it had lost, with the right answer added.',
    ],
    links: [
      { label: 'Code and write-up', url: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place' },
      { label: 'Final ranking', url: 'https://haick.leaderboard.soai-algiers.me/#private' },
    ],
  },
};
export default monster;

export const asides: Record<string, Line[]> = {
  bunny: [{ who: 'narrator', text: 'A dust bunny. A real one. It is mostly dust.' }],
  'note:1': [{ who: 'narrator', text: 'Note 1: The secret stays secret.' }],
  'note:4': [{ who: 'narrator', text: 'Note 4: No water moves after the last leaf falls.' }],
  'note:5': [{ who: 'narrator', text: 'Note 5: Not too much in one night.' }],
  'note:other': [{ who: 'narrator', text: 'The other notes are about biscuits.' }],
  leaf: [{ who: 'narrator', text: 'A plant with no leaves. The last one is on the floor.' }],
};
export const hints: Record<string, string[]> = {
  lamp: ['The lamp is straight ahead.', 'Walk towards the light, past the dust bunnies.'],
  lie: ['The monster is waiting for you to come down.', 'Press the button. The bed lies down.'],
  ask: ['Big requests get a no. What would a polite guest ask for?', 'Ask for the cup for the pig.'],
  swap: ['The gate is behind the desk.', 'Walk round the desk and stop in the gap in the fence.'],
  twin: ['Who asked for that a minute ago?', 'Lie down. That trick breaks rule four.'],
};
