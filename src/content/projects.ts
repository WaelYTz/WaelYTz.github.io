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
  evidence: { question: string; decision: string; test: string; proof: Link };
  numbers: { n: string; label: string }[];
  /** place in the game */
  dream: string;
}

export const FEATURES: Feature[] = [
  {
    id: 'ooredoo',
    title: 'Ooredoo course recommender',
    context: 'AI internship at Ooredoo Algérie, Sep to Oct 2026',
    short: 'The next three courses for every position, each with a reason a person can read.',
    headline: 'Three courses for each role, with a reason for every pick',
    problem: 'How can an HR team tell whether a course actually fits someone’s job?',
    did: [
      'I built a Python tool that ranks 10,765 courses for each of 1,059 roles. I compared three text-matching methods in two language settings, then combined Qwen3 embeddings with five ranking signals.',
      'One broad IT strategy course kept coming first. After I adjusted the scoring, it ranked first for 99 roles, down from 121. The Streamlit dashboard explains each choice and flags suggestions for HR to review.',
      'I wrote 14 automated tests with synthetic data. Employee records stay on the local machine.',
    ],
    evidence: {
      question: 'How did I compare three different scoring systems?',
      decision: 'Each model uses its own similarity scale, so I counted how many distinct courses appeared in the top three across all 1,059 roles.',
      test: 'In the V3 comparison, Qwen3 surfaced 589 distinct courses, TF-IDF surfaced 532 and BGE-M3 surfaced 495. I used this measure of variety to choose Qwen3.',
      proof: { label: 'Compare the six runs', url: 'https://github.com/WaelYTz/ooredoo-training-recommender#results' },
    },
    numbers: [
      { n: '1,059', label: 'positions, three courses each' },
      { n: '10,765', label: 'courses compared' },
    ],
    dream: 'the socks that need a match',
    repo: 'https://github.com/WaelYTz/ooredoo-training-recommender',
    extraLinks: [{label:'14 unit tests',url:'https://github.com/WaelYTz/ooredoo-training-recommender/blob/main/notebooks/test/test_recommender_core.py'}],
    cv: [
      'Built a Python recommender that ranks 10,765 courses for 1,059 positions and explains the top three recommendations for each.',
      'Evaluated TF-IDF and two embedding models across six runs. Combined Qwen3 embeddings with five ranking signals in a local Streamlit dashboard and wrote 14 tests using synthetic data.',
    ],
    stack: ['Python', 'Qwen3-Embedding-0.6B', 'Streamlit', 'pandas'],
  },
  {
    id: 'oasis',
    title: 'Oasis Arena',
    context: 'HAICK 2026, School of AI Algiers',
    short: 'A pair of AI agents that run and evaluate a help desk with 16 rules.',
    headline: 'First of 11 in a tournament of AI help desks',
    problem:
      'How do you help a customer while keeping 16 rules straight? Every team built a Guardian to run a help desk and a Raider to test the other teams’ agents.',
    did: [
      'We fine-tuned Qwen3.5-4B with LoRA on 2,560 conversations, including 1,126 cases we relabelled with the correct decision.',
      'After testing four fine-tuned alternatives, we chose a single 290-token prompt for our Raider. It earned the highest attack score in the final.',
    ],
    evidence: {
      question: 'Why did we keep the short prompt?',
      decision: 'We paired runs on the same scenarios so a model couldn’t win just by drawing easier cases.',
      test: 'The comparisons led us to keep the 290-token prompt. Our whole entry used 6.1 million of the 30 million training tokens available.',
      proof: { label: 'See how we compared runs', url: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place/blob/main/raider/compare.py' },
    },
    numbers: [],
    part: 'With team BlackWater.',
    dream: 'the monster under the bed',
    repo: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place',
    extraLinks: [{ label: 'Final leaderboard', url: 'https://haick.leaderboard.soai-algiers.me/#private' }],
    cv: [
      'Won Oasis Arena with BlackWater. Scored 0.684 against 0.490 for second place and led the attack ranking with 0.700.',
      'Fine-tuned Qwen3.5-4B with LoRA on 2,560 dialogues. After comparing four fine-tuned alternatives, we used a 290-token prompt for the Raider.',
    ],
    stack: ['Python', 'PyTorch', 'Transformers', 'PEFT (LoRA)', 'Qwen3.5-4B'],
  },
  {
    id: 'gpt',
    title: 'GPT from scratch',
    context: 'llm-lab-dz, a team of two',
    short: 'A 97.7M-parameter language model: tokenizer, data pipeline, transformer and training loop.',
    headline: 'A 97.7M-parameter GPT that picks up where it left off',
    problem: 'How do you train on a billion tokens when a GPU session lasts just 12 hours?',
    did: [
      'We built a 12-layer transformer in PyTorch and streamed the data in chunks to keep memory use steady. Our tokenizer has a vocabulary of 16,000 tokens.',
      'Every 200 steps the trainer saves a checkpoint to Hugging Face Hub. Restarting restores the model, optimizer and random number generators. A Gradio app lets us chat with the model.',
    ],
    evidence: {
      question: 'What if a session ends halfway through a save?',
      decision: 'I wrote each checkpoint to a temporary file. The trainer replaces the previous file only once the new one is complete.',
      test: 'Before starting a run, the trainer checks that the tokenizer and model agree on vocabulary size and that the dataset holds a full context window.',
      proof: { label: 'Read the restart and data checks', url: 'https://github.com/llm-lab-dz/llm-from-scratch#highlights' },
    },
    numbers: [
      { n: '97.7M', label: 'parameters' },
      { n: '12', label: 'layers' },
      { n: '~1B', label: 'training tokens' },
    ],
    part: 'Built with AbderrahmaneTB. I worked on safe restarts, training logs, data checks, sampling, tests and documentation.',
    dream: 'the slide shaped like a loss curve',
    repo: 'https://github.com/llm-lab-dz/llm-from-scratch',
    cv: [
      'Built a 97.7M-parameter transformer with a teammate in PyTorch. Trained on about 1B tokens using free Kaggle GPUs.',
      'Implemented safe checkpoints and restarts, training logs, dataset checks and sampling controls. Wrote tests and documentation.',
    ],
    stack: ['Python', 'PyTorch', 'tokenizers', 'Hugging Face Hub', 'Gradio'],
  },
  {
    id: 'tfb',
    title: 'TrafficFlowBench',
    context: 'IEEE Big Data Cup 2026, on Kaggle',
    short: 'Rebuilds missing traffic data and forecasts queues 30 minutes ahead, without looking into the future.',
    headline: '51st of 801 with a solo traffic forecast',
    problem:
      'On ten simulated freeways I reconstructed missing traffic readings, predicted queues 30 minutes ahead and estimated where trips started and ended.',
    did: [
      'I used XGBoost and 14 convolutional networks to fill the gaps. A space-time CNN predicted existing queues. For new queues I combined a public LightGBM and CatBoost approach with each road’s history.',
    ],
    evidence: {
      question: 'How did I rule out future data leakage?',
      decision: 'I deleted all readings after each forecast time and reran the pipeline. I also tried a version that deliberately used a future reading to check that the test could catch it.',
      test: 'The test caught that change. In the final model, predictions matched bit for bit across 80 forecast windows for new queues and 80 for ongoing ones.',
      proof: { label: 'Reproduce the forecast test', url: 'https://github.com/WaelYTz/trafficflowbench-2026/blob/main/REPRODUCE.md' },
    },
    numbers: [
      { n: '160 of 160', label: 'test windows gave identical predictions without future data' },
      { n: '0.883', label: 'final score on hidden data, against 0.881 in public' },
    ],
    dream: 'the traffic jam of beds',
    repo: 'https://github.com/WaelYTz/trafficflowbench-2026',
    extraLinks: [
      { label: 'Technical report', url: 'https://github.com/WaelYTz/trafficflowbench-2026/blob/main/report/TrafficFlowBench_WaelYT_report.pdf' },
      { label: 'Leaderboard', url: 'https://www.kaggle.com/competitions/2026-ieee-big-data-traffic-flow-bench/leaderboard' },
    ],
    cv: [
      'Placed 51st of 801 solo. Used XGBoost and 14 convolutional networks to fill missing readings. Forecast queues 30 minutes ahead using a space-time CNN and tree models.',
      'Verified identical predictions in all 160 test windows after deleting future data. Scored 0.883 on hidden data and wrote the technical report.',
    ],
    stack: ['Python', 'PyTorch', 'XGBoost', 'LightGBM', 'CatBoost', 'scikit-learn'],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'road',
    title: 'One Road Out',
    context: 'Zindi Bias Bounty, team resist',
    short:
      'We checked road maps across five US regions. In the highest wildfire risk group, the filtered map missed a second mapped connection for 17.5% of residents in areas shown with a single exit.',
    repo: 'https://github.com/WaelYTz/resist-one-road-out',
    extraLinks: [{label:'Findings',url:'https://github.com/WaelYTz/resist-one-road-out/blob/main/discovery/FINDINGS.md'},{label:'Check 107 figures',url:'https://github.com/WaelYTz/resist-one-road-out/blob/main/discovery/verify_findings.py'}],
    cv: ['Audited wildfire road maps across five US regions. Identified omitted connections affecting 17.5% of residents in high-hazard single-exit areas. A script verifies all 107 reported figures.'],
    stack: ['Python', 'pandas', 'DuckDB', 'Shapely', 'OpenStreetMap'],
  },
  {
    id: 'chowk',
    title: 'ChowkPilot',
    context: 'NeuralStorm 2026',
    short: 'In simulations of three unseen Hyderabad junctions, our adaptive traffic lights cut mean delay per vehicle by 59% compared with fixed timers.',
    part: 'Built with AbderrahmaneTB. I ran the final GPU training, added time-gap inputs and built the checkpoint scoring tool.',
    repo: 'https://github.com/AbderrahmaneTB/chowkpilot',
    extraLinks: [
      { label: 'Traffic replay', url: 'https://abderrahmanetb.github.io/chowkpilot/' },
      { label: 'Video', url: 'https://www.youtube.com/watch?v=ymLgzVjIqkI' },
    ],
    cv: ['Reduced delay by 59% against fixed timers in simulation across three unseen areas with a teammate. I trained the final model on GPU, added time-gap inputs and scored checkpoints.'],
    stack: ['Python', 'PyTorch', 'reinforcement learning'],
  },
  {
    id: 'swarm',
    title: 'Refactoring Swarm',
    context: 'Team of five',
    short: 'Three agents inspect Python code, make fixes and rerun tests. A failed test sends feedback to the Fixer, up to a set retry limit.',
    part: 'I built the LangGraph workflow and the Auditor agent, and improved the Fixer.',
    repo: 'https://github.com/WaelYTz/Refactoring-Swarm-El-equipe',
    extraLinks: [{label:'Integration tests',url:'https://github.com/WaelYTz/Refactoring-Swarm-El-equipe/blob/main/tests/test_integration.py'}],
    cv: ['Built the LangGraph workflow and Auditor agent for a team of five. Three agents find, fix and test Python code in a loop.'],
    stack: ['Python', 'LangGraph', 'LangChain', 'Gemini', 'Pylint', 'pytest'],
  },
  {
    id: 'vec',
    title: 'VEC Leaderboard Insights',
    context: 'NeurIPS 2026 Virtual Embryo Challenge',
    short: 'I built a browser calculator that estimates how changing one metric affects a team’s rank. It reproduced all 800 published scores across four final leaderboards.',
    repo: 'https://github.com/WaelYTz/vec-leaderboard-insights',
    extraLinks: [{ label: 'Try the calculator', url: 'https://waelytz.github.io/vec-leaderboard-insights/' },{label:'Scoring tests',url:'https://github.com/WaelYTz/vec-leaderboard-insights/blob/main/tests/test_insights.py'}],
    cv: ['Built a rank calculator for the Virtual Embryo Challenge. Reproduced 800 published scores across four final leaderboards.'],
    stack: ['Python', 'GitHub Actions', 'HTML'],
  },
  {
    id: 'qlora',
    title: 'LLM-FineTune',
    context: 'llm-lab-dz, a team of two',
    short: 'We fine-tuned Qwen2.5-3B using QLoRA on two T4 GPUs. The trainer saves a checkpoint every 100 steps so interrupted sessions can resume.',
    part: 'Built with AbderrahmaneTB. I split the dataset, wrote the first training script and documented the pipeline.',
    repo: 'https://github.com/llm-lab-dz/LLM-FineTune',
    extraLinks: [{ label: 'Published adapter', url: 'https://huggingface.co/llm-lab-dz/qwen-3b-qlora-ultrachat' }],
    cv: ['Qwen2.5-3B fine-tuned with QLoRA on two free Kaggle GPUs. My part: the data split, the first training script and the documentation.'],
    stack: ['PyTorch', 'Transformers', 'PEFT', 'bitsandbytes'],
  },
  {
    id: 'mlscratch',
    title: 'ML algorithms from scratch',
    short: 'I implemented linear and logistic regression, decision trees and random forests in NumPy. I compared them with scikit-learn on the same five folds across three datasets.',
    repo: 'https://github.com/WaelYTz/ML_AlgorithmsFromScratch',
    extraLinks: [{label:'Comparison',url:'https://github.com/WaelYTz/ML_AlgorithmsFromScratch/blob/main/compare.py'},{label:'Tests',url:'https://github.com/WaelYTz/ML_AlgorithmsFromScratch/blob/main/tests/test_from_scratch.py'}],
    cv: ['Regression, decision trees and random forests in plain NumPy.'],
    stack: ['Python', 'NumPy', 'Jupyter'],
  },
  {
    id: 'apcs',
    title: 'APCS booking portal',
    context: 'MicroHack, team project',
    short: 'A booking site for container-terminal appointments, with portals for admins, operators and carriers.',
    part: 'I added live notifications and a dynamic sidebar for carriers.',
    repo: 'https://github.com/apcs-MicroHack/apcs-frontend',
    extraLinks: [{label:'Architecture',url:'https://github.com/apcs-MicroHack/apcs-frontend/blob/main/docs/FRONTEND_DOCUMENTATION.md'}],
    cv: ['Next.js booking portal for container terminals. My part: front-end security and live notifications.'],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'socket.io'],
  },
];

export const ALL_PROJECTS: Project[] = [...FEATURES, ...PROJECTS];
export const projectById = (id: string) => ALL_PROJECTS.find((p) => p.id === id)!;
