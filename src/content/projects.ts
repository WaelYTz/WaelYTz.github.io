// Project facts, each taken from the repository's README and commit history or from the live leaderboard.
// Ids are used by the first page, the CV and the game: keep them stable.

export interface Link {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  /** one line */
  short: string;
  repo: string;
  extraLinks?: Link[];
  /** competition, team or course the project comes from */
  context?: string;
  /** what Wael did, when it was not alone */
  part?: string;
  /** one or two CV bullets */
  cv: string[];
  stack: string[];
}

/** A big project: what gets a full screen on the first page. */
export interface Feature extends Project {
  headline: string;
  problem: string;
  did: string[];
  numbers: { n: string; label: string }[];
  /** place in the game */
  dream: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'oasis',
    title: 'Oasis Arena',
    context: 'HAICK 2026, School of AI Algiers',
    short: 'An AI help desk that keeps its rules, and an attacker that breaks the others.',
    headline: 'First of 11 at guarding an AI help desk and breaking into the others',
    problem:
      'Every team trains two AI agents: a Guardian, a help desk with 16 rules it must never break, and a Raider that tries to talk the other Guardians into breaking one. Then everybody plays everybody.',
    did: [
      'Our Guardian is a 4B open model (Qwen3.5) with a small LoRA adapter, trained on 2,560 dialogues. 1,126 of them are games it had lost, relabelled with the move the rules ask for.',
      'Our Raider is a single 290-token prompt. Four fine-tuned versions could not beat it.',
    ],
    numbers: [],
    part: 'With team BlackWater.',
    dream: 'the monster under the bed',
    repo: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place',
    extraLinks: [{ label: 'Final leaderboard', url: 'https://haick.leaderboard.soai-algiers.me/#private' }],
    cv: [
      'With team BlackWater: first of 11 (0.684 against 0.490 for second place) in a tournament of rule-keeping help-desk agents and attackers; attack score 0.700, next best team 0.345.',
      'Guardian: a 4B model with a rank-8 LoRA, trained on 2,560 dialogues, 1,126 of them lost games relabelled with the correct move. Raider: a 290-token prompt that four fine-tuned attackers could not beat.',
    ],
    stack: ['Python', 'PyTorch', 'Transformers', 'PEFT (LoRA)', 'Qwen3.5-4B'],
  },
  {
    id: 'gpt',
    title: 'GPT from scratch',
    context: 'llm-lab-dz, a team of two',
    short: 'A 97.7M-parameter language model: tokenizer, data pipeline, transformer and training loop.',
    headline: 'A 97.7-million-parameter GPT, written by hand',
    problem: 'Free Kaggle GPUs stop every session after 12 hours, so a long training run has to survive being cut off again and again.',
    did: [
      'A 16,000-token tokenizer, a data pipeline for about a billion tokens, and a 12-layer transformer in plain PyTorch.',
      'The training loop saves itself to the Hugging Face Hub and picks up where it stopped. A small chat app serves the finished model.',
    ],
    numbers: [
      { n: '97.7M', label: 'parameters' },
      { n: '12', label: 'layers' },
      { n: '~1B', label: 'training tokens' },
    ],
    part: 'Built with AbderrahmaneTB. My part: safe restarts and logs for the training loop, checks on the data, better sampling, the tests and the documentation.',
    dream: 'the slide shaped like a loss curve',
    repo: 'https://github.com/llm-lab-dz/llm-from-scratch',
    cv: [
      'A 97.7M-parameter, 12-layer transformer in plain PyTorch, built with a teammate and trained on about 1B tokens with free Kaggle GPUs.',
      'My part: safe checkpoints and restarts after every 12-hour cut-off, training logs, dataset checks, sampling controls, tests and documentation.',
    ],
    stack: ['Python', 'PyTorch', 'tokenizers', 'Hugging Face Hub', 'Gradio'],
  },
  {
    id: 'tfb',
    title: 'TrafficFlowBench',
    context: 'IEEE Big Data Cup 2026, on Kaggle',
    short: 'Rebuilds missing traffic data and forecasts queues 30 minutes ahead, without looking into the future.',
    headline: '51st of 801 in the IEEE Big Data Cup, working alone',
    problem:
      'Ten simulated freeways with holes in the data: fill in the missing traffic, forecast the queues 30 minutes ahead, and work out where the drivers came from.',
    did: [
      'XGBoost and 14 convolutional networks rebuild the missing traffic. A space-time CNN forecasts the queues that already exist. For new ones I blended a public LightGBM and CatBoost recipe with what the same road did on earlier days.',
      'To prove that nothing leaks in from the future, a test deletes everything after the forecast time and predicts again.',
    ],
    numbers: [
      { n: '160 of 160', label: 'forecasts unchanged when the future is deleted' },
      { n: '0.883', label: 'final score on hidden data, against 0.881 in public' },
    ],
    dream: 'the traffic jam of beds',
    repo: 'https://github.com/WaelYTz/trafficflowbench-2026',
    extraLinks: [
      { label: 'Technical report', url: 'https://github.com/WaelYTz/trafficflowbench-2026/blob/main/report/TrafficFlowBench_WaelYT_report.pdf' },
      { label: 'Leaderboard', url: 'https://www.kaggle.com/competitions/2026-ieee-big-data-traffic-flow-bench/leaderboard' },
    ],
    cv: [
      '51st of 801, alone: missing traffic rebuilt with XGBoost and 14 convolutional networks; queues forecast 30 minutes ahead with a space-time CNN and a public LightGBM and CatBoost recipe, blended with road history.',
      'A deletion test shows the forecasts use no future data (160 of 160 forecasts identical). Final score 0.883 on hidden data against 0.881 in public. Wrote the technical report.',
    ],
    stack: ['Python', 'PyTorch', 'XGBoost', 'LightGBM', 'CatBoost', 'scikit-learn'],
  },
  {
    id: 'ooredoo',
    title: 'Training recommender',
    context: 'AI internship at Ooredoo Algérie, Sep to Oct 2026',
    short: 'The next three courses for every position, each with a reason a person can read.',
    headline: 'Which course should each employee take next, and why?',
    problem: 'The company has 1,059 positions and a catalogue of 10,765 online courses, far too many to match by hand.',
    did: [
      'I compared three ways to match text, from plain word counts to language models, kept the best one, and ranked the courses with five signals that people can read and question.',
      'Every position gets three courses, each with a reason in plain words, in an app with a dashboard. It all runs on one machine, so employee data never leaves it.',
      'On past enrolments, a plain list of popular courses scores higher than my models. The write-up says so and shows why: most of those courses had been sent to everybody.',
    ],
    numbers: [
      { n: '1,059', label: 'positions, three courses each' },
      { n: '10,765', label: 'courses compared' },
    ],
    dream: 'the socks that need a match',
    repo: 'https://github.com/WaelYTz/ooredoo-training-recommender',
    cv: [
      'Built a recommender that matches 10,765 online courses to 1,059 positions: three courses each, with a reason in plain words. Python, Qwen3 embeddings, Streamlit app, 14 tests.',
      'Compared TF-IDF with two embedding models. A popularity baseline scored higher on past enrolments; found out why and reported it openly. Everything runs locally, so employee data never leaves the machine.',
    ],
    stack: ['Python', 'Qwen3-Embedding-0.6B', 'Streamlit', 'pandas'],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'road',
    title: 'One Road Out',
    context: 'Zindi Bias Bounty',
    short:
      'Found a blind spot in a wildfire map: on it, 2.88 million US residents live in pockets with a single way out, but in the most dangerous areas 17.5% of them do have a second exit that the map had dropped.',
    repo: 'https://github.com/WaelYTz/resist-one-road-out',
    cv: ['Showed that the scored road map of a wildfire challenge hides second exits: of the 2.88M residents it shows behind a single road, 17.5% in the most dangerous areas have another way out. A script recomputes all 107 reported numbers.'],
    stack: ['Python', 'pandas', 'DuckDB', 'Shapely', 'OpenStreetMap'],
  },
  {
    id: 'chowk',
    title: 'ChowkPilot',
    context: 'NeuralStorm 2026',
    short: 'Traffic lights that learn: 59% less delay than fixed timers in simulation, on three areas of Hyderabad they had never seen.',
    part: 'With AbderrahmaneTB. My part: the GPU training run behind the final model, the time-gap inputs and the tool that scores its checkpoints.',
    repo: 'https://github.com/AbderrahmaneTB/chowkpilot',
    extraLinks: [
      { label: 'Demo', url: 'https://abderrahmanetb.github.io/chowkpilot/' },
      { label: 'Video', url: 'https://www.youtube.com/watch?v=ymLgzVjIqkI' },
    ],
    cv: ['Traffic lights that learn, with a teammate: 59% less delay than fixed timers on three unseen simulated areas. My part: the GPU training run behind the final model, time-gap inputs, checkpoint scoring.'],
    stack: ['Python', 'PyTorch', 'reinforcement learning'],
  },
  {
    id: 'swarm',
    title: 'Refactoring Swarm',
    context: 'Team of five',
    short: 'Three AI agents that find problems in Python code, fix them, and test the result until it passes.',
    part: 'My part: the LangGraph flow between the agents, the Auditor agent, and fixes to the Fixer.',
    repo: 'https://github.com/WaelYTz/Refactoring-Swarm-El-equipe',
    cv: ['Three AI agents that find, fix and test Python code in a loop, team of five. My part: the LangGraph flow and the Auditor agent.'],
    stack: ['Python', 'LangGraph', 'LangChain', 'Gemini', 'Pylint', 'pytest'],
  },
  {
    id: 'vec',
    title: 'VEC Leaderboard Insights',
    context: 'NeurIPS 2026 Virtual Embryo Challenge',
    short: 'A live dashboard for everybody in the challenge: which score is worth improving next.',
    repo: 'https://github.com/WaelYTz/vec-leaderboard-insights',
    extraLinks: [{ label: 'Live dashboard', url: 'https://waelytz.github.io/vec-leaderboard-insights/' }],
    cv: ['Live dashboard that shows participants of a NeurIPS 2026 challenge which metric to improve next.'],
    stack: ['Python', 'GitHub Actions', 'HTML'],
  },
  {
    id: 'qlora',
    title: 'LLM-FineTune',
    context: 'llm-lab-dz, a team of two',
    short: 'Qwen2.5-3B fine-tuned on cleaned chat data with QLoRA, on two free Kaggle GPUs.',
    part: 'With AbderrahmaneTB. My part: the data split, the first version of the training script and the documentation.',
    repo: 'https://github.com/llm-lab-dz/LLM-FineTune',
    extraLinks: [{ label: 'Model', url: 'https://huggingface.co/llm-lab-dz/qwen-3b-qlora-ultrachat' }],
    cv: ['Qwen2.5-3B fine-tuned with QLoRA on two free Kaggle GPUs. My part: the data split, the first training script and the documentation.'],
    stack: ['PyTorch', 'Transformers', 'PEFT', 'bitsandbytes'],
  },
  {
    id: 'mlscratch',
    title: 'ML algorithms from scratch',
    short: 'Linear and logistic regression, decision trees and random forests in plain NumPy.',
    repo: 'https://github.com/WaelYTz/ML_AlgorithmsFromScratch',
    cv: ['Regression, decision trees and random forests in plain NumPy.'],
    stack: ['Python', 'NumPy', 'Jupyter'],
  },
  {
    id: 'apcs',
    title: 'APCS booking portal',
    context: 'MicroHack, team project',
    short: 'A booking site for container-terminal appointments, with portals for admins, operators and carriers.',
    part: 'My part: front-end security and the live notifications.',
    repo: 'https://github.com/apcs-MicroHack/apcs-frontend',
    cv: ['Next.js booking portal for container terminals. My part: front-end security and live notifications.'],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'socket.io'],
  },
];

export const ALL_PROJECTS: Project[] = [...FEATURES, ...PROJECTS];
export const projectById = (id: string) => ALL_PROJECTS.find((p) => p.id === id)!;
