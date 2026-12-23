import type { Dream, Line } from '../types';

const hub: Dream = {
  id: 'hub',
  project: 'wael',
  title: 'The Cool Side of the Pillow',
  place: 'A quilt as big as a country',
  mood: 'calm',
  intro: [
    { who: 'narrator', text: 'Every patch is a dream. The coloured threads lead to them.' },
    { who: 'wael', text: "pick one. they're all the good one.", means: 'The dreams retell my projects. The card at the end explains the work behind each one.' },
  ],
  beats: [
    {
      id: 'choose',
      goal: 'Follow a thread to any dream.',
      how: 'Walk onto a big sewn button, or open the list and jump.',
      lines: [],
      win: 'flag:dream-chosen',
    },
  ],
  end: [],
  clean: {
    result: 'Every project in one place',
    part: 'Eleven dreams. Each one ends with the result, who did what, and the link.',
    what: [
      'Jump to any project from the list, whenever you like.',
      'No time for a game? "Let the bed drive" shows the main results in one minute.',
      'The CV has the highlights and my contact details.',
    ],
    links: [
      { label: 'CV', url: 'https://waelytz.github.io/resume/' },
      { label: 'GitHub', url: 'https://github.com/WaelYTz' },
    ],
  },
};
export default hub;

/** small things on the quilt: four projects without a dream of their own, and what reacts when you touch it */
export const asides: Record<string, Line[]> = {
  // a weathercock with a scoreboard
  'spot:vec': [{ who: 'wael', text: "it tells everyone what to fix next. i'm generous. asleep, but generous.", means: 'Wael built a rank calculator for the NeurIPS Virtual Embryo Challenge. It reproduced all 800 published scores across four final leaderboards.' }],
  // a parrot at a very small school desk
  'spot:qlora': [{ who: 'wael', text: 'i sent a model back to school. one desk, one lamp.', means: "LLM-FineTune: Qwen2.5-3B tuned on chat data on two Kaggle GPUs, with AbderrahmaneTB. Wael's part: the data and the training script." }],
  // three wooden toys: a straight line, an S and a tree
  'spot:mlscratch': [{ who: 'wael', text: 'made these by hand... before i knew the shop sells them.', means: 'ML algorithms from scratch: regression, decision trees and random forests in plain NumPy.' }],
  // a toy harbour in a puddle
  'spot:apcs': [{ who: 'wael', text: "these boxes have appointments. i don't even have appointments.", means: "Our MicroHack team built a booking site for container terminals. I added live notifications and a dynamic sidebar for carriers." }],
  // two medals on a thread
  'spot:medals': [{ who: 'wael', text: 'one gold, one bronze. silver clashes with my pyjamas.', means: 'Zindi: gold in Financial Stress (9th of 208, beginner track), bronze in Climate Risk and Health (115th of 917).' }],
  // alarm clocks sleep in the grass
  'clock:bumped': [{ who: 'clock', text: 'Is it time? Is it time? Is it time?' }],
  'clock:patted': [{ who: 'clock', text: 'Oh. Not yet. Good.' }],
  // noise: three steps, then one second of black and everything is fine again
  'noise:1': [{ who: 'wael', text: 'mmh.' }],
  'noise:2': [{ who: 'wael', text: 'who is being loud inside my head.' }],
  'noise:3': [{ who: 'wael', text: "i'm awake." }, { who: 'narrator', text: 'Wael is not awake.' }],
  moon: [{ who: 'moon', text: 'Shh. Me too.' }],
  edge: [{ who: 'narrator', text: 'The quilt ends here. Below it is Monday.' }],
  'back:1': [{ who: 'wael', text: "one down. i could stop now. i won't." }],
  'back:3': [{ who: 'narrator', text: 'The sky is a little lighter. The door is back, if you want it.' }],
  'back:6': [{ who: 'narrator', text: 'Six dreams, and the pig has not said a word about any of them.' }],
  'back:11': [{ who: 'wael', text: "all eleven... who hung the stars on my bed?", means: 'You collected every keepsake. The gold stars are yours.' }],
  'lantern:returned': [{ who: 'narrator', text: 'The letterbox has posted your lantern back. The glass is polished.' }],
  // said now and then on long walks, never twice in a row
  'mumble:0': [{ who: 'wael', text: 'it works on my pillow.' }],
  'mumble:1': [{ who: 'wael', text: "if this is a meeting, i'm on mute." }],
  'mumble:2': [{ who: 'wael', text: 'five more minutes. or five more epochs.', means: 'An epoch is one full pass over the training data.' }],
  'mumble:3': [{ who: 'wael', text: 'left. no. my left.' }],
  'mumble:4': [{ who: 'wael', text: "you're doing fine. i'd do it better, but fine." }],
  'mumble:5': [{ who: 'wael', text: 'who keeps moving the floor.' }],
  'mumble:6': [{ who: 'wael', text: "wake me when it's my turn. it's always my turn." }],
  'mumble:7': [{ who: 'wael', text: 'nobody move. i almost have it.' }],
  'mumble:8': [{ who: 'wael', text: 'trust the validation... never the applause...', means: 'A result only counts if it holds on data the model has not seen.' }],
  'mumble:9': [{ who: 'wael', text: 'the pillow is mine. so is the other one.' }],
};
export const hints: Record<string, string[]> = {
  choose: ['One of the threads is humming.', 'Follow the red thread to the giant bed. It is the closest dream.'],
};

/** the order of the list, best results first; every entry is open from the start */
import { NIGHT } from '../../content/night';
export const order = [...NIGHT,'morning'];

/** "Let the bed drive": the bed walks by itself, one line per stop, about a minute in total. Any key or touch stops it. */
export const tour: { dream: string; seconds: number; line: Line }[] = [
  { dream: 'monster', seconds: 9, line: { who: 'wael', text: 'we talked a guard into breaking its own rules. politely.', means: '1st of 11 teams at HAICK 2026, an AI datathon with five challenges, with team BlackWater.' } },
  { dream: 'exam', seconds: 8, line: { who: 'wael', text: 'seven exams. two perfect scores. is there extra credit?', means: '2nd of 22 teams at EXAI 2026. BlackWater won Tarqim and Hamma Trees with 100 points each.' } },
  { dream: 'socks', seconds: 9, line: { who: 'wael', text: "the right sock for every foot. and i'll tell you why.", means: 'At Ooredoo Algérie I built a course recommender for 1,059 roles. It explains every pick.' } },
  { dream: 'slide', seconds: 9, line: { who: 'wael', text: 'i taught something to talk. it started with zzt.', means: 'A language model with 97.7 million parameters, built from scratch with AbderrahmaneTB.' } },
  { dream: 'traffic', seconds: 8, line: { who: 'wael', text: 'i know where the jam will be. no peeking.', means: '51st of 801 teams in the 2026 IEEE Big Data Cup on Kaggle, working alone.' } },
  { dream: 'sea', seconds: 8, line: { who: 'wael', text: '22nd of 689. with my eyes closed.', means: '22nd of 689 teams in a Kaggle challenge on muscle ultrasound images, with team BlackWater.' } },
  { dream: 'morning', seconds: 9, line: { who: 'wael', text: "if anyone asks... i'm working.", means: 'I’m looking for an AI/ML job. I also welcome internships and remote freelance work. I’d love to hear what you’re building.' } },
];

/** everybody who speaks: name on the bubble, how they talk, and the sound of their voice */
export const cast: Record<string, { name: string; talks: string; voice: string }> = {
  wael: { name: 'Wael', talks: 'asleep: lower case, short, bratty and calm', voice: 'soft low hum, one note per word' },
  'wael-awake': { name: 'Wael, awake', talks: 'awake: normal sentences, still cocky', voice: 'the same hum, clearer and a little higher' },
  narrator: { name: '', talks: 'dry and kind, one fact at a time, no bubble tail', voice: 'none' },
  pig: { name: 'The pig', talks: 'never', voice: 'none' },
  clock: { name: 'Alarm clock', talks: 'nervous, asks the same thing three times', voice: 'tiny bell' },
  moon: { name: 'The moon', talks: 'already half asleep', voice: 'very low flute' },
  monster: { name: 'Mister Under', talks: 'a polite night clerk who loves rules', voice: 'round, deep wooden knock' },
  ghost: { name: 'Small ghost', talks: 'says boo as if it were goodbye', voice: 'high whistle' },
  shadow: { name: 'Big shadow', talks: 'capital letters, very polite', voice: 'low rumble' },
  twin: { name: 'The other bed', talks: 'a bad copy of Wael', voice: 'the hum, out of tune' },
  tick: { name: 'Professor Tick', talks: 'an old wall clock who whispers', voice: 'dry tick' },
  voice: { name: 'The small voice', talks: 'noise first, then words, then sentences', voice: 'one letter-block click per word' },
  later: { name: 'Later', talks: 'a velvet curtain, slow and smug', voice: 'long cloth swish' },
  tock: { name: 'Tock', talks: 'a metronome with its eyes shut, counts everything', voice: 'tock' },
  heron: { name: 'The mapkeeper', talks: 'a tidy heron in white gloves', voice: 'pen on paper' },
  letterbox: { name: 'The letterbox', talks: 'old, knows everyone, tells it sideways', voice: 'metal flap' },
  big: { name: 'Something big', talks: 'one slow word at a time', voice: 'whale note, D2' },
  grey: { name: 'Grey sock', talks: 'very sure of itself', voice: 'flat plop' },
  chair: { name: 'Chair', talks: 'sorry for everything', voice: 'small squeak' },
  flamingo: { name: 'Flamingo', talks: 'proud, tired of shops', voice: 'reed' },
  snake: { name: 'Snake', talks: 'hopeful', voice: 'soft s' },
  ears: { name: 'Ears', talks: 'robot, lists what it finds', voice: 'two quick beeps' },
  tape: { name: 'Tape', talks: 'robot, in a hurry, proud of repairs', voice: 'tape pulled off a roll' },
  hm: { name: 'Hm', talks: 'robot, mostly says hm', voice: 'one low beep' },
  sun: { name: 'The Sun', talks: 'a star, in both meanings', voice: 'warm brass' },
};
