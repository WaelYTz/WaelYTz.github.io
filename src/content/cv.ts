// Text of the CV page only. The game keeps its own words in projects.ts and lore.ts.
export interface CvEntry { title: string; context: string; points: string[]; links?: { label: string; url: string }[] }

export const CV = {
  name: 'Zitouni Ouail Imad Eddine',
  pixels: ['ZITOUNI OUAIL', 'IMAD EDDINE'],
  headline: 'I train machine-learning models and build AI agents.',
  open: 'Open to internships and remote freelance work.',
  school: 'Computer science at ESI Algiers, fourth year of five.',

  experience: [
    {
      title: 'AI Intern, Ooredoo Algérie',
      context: 'HR department, Sep to Oct 2026',
      points: [
        'Built a recommender that matches 10,765 online courses to 1,059 positions: three courses each, with a reason in plain words. Python, Qwen3 embeddings, Streamlit app, 14 tests.',
        'Compared TF-IDF with two embedding models. A popularity baseline scored higher on past enrolments; found out why and reported it openly. Everything runs locally, so employee data never leaves the machine.',
      ],
      links: [{ label: 'Repository', url: 'https://github.com/WaelYTz/ooredoo-training-recommender' }],
    },
    { title: 'AI team member, Club Scientifique de l’ESI', context: 'student club at ESI Algiers', points: [] },
  ] as CvEntry[],

  results: [
    ['1st of 11', 'HAICK 2026, School of AI Algiers datathon with five AI challenges, with team BlackWater. 77.90 points against 74.81 for second place.'],
    ['2nd of 22', 'EXAI 2026, national AI datathon with seven challenges, with team BlackWater. 0.21 points behind first place.'],
    ['22nd of 689', 'UMUD challenge on Kaggle, measuring muscles in ultrasound images, with team BlackWater.'],
    ['51st of 801', 'IEEE Big Data Cup 2026, TrafficFlowBench on Kaggle, alone.'],
    ['9th of 208', 'Financial Stress on Zindi, beginner track, gold medal.'],
    ['187th of 1,458', 'Solar Filament Segmentation on Kaggle, alone.'],
    ['115th of 917', 'Climate Risk and Health on Zindi, bronze medal.'],
    ['1st', 'MCTF, a cybersecurity competition, as part of a team.'],
  ] as [string, string][],

  projects: [
    {
      title: 'Oasis Arena', context: 'HAICK 2026, School of AI Algiers, with team BlackWater',
      points: [
        'First of 11 (0.684 against 0.490 for second place) in a tournament of rule-keeping help-desk agents and attackers. Attack score 0.700, next best team 0.345.',
        'Guardian: a 4B model with a rank-8 LoRA, trained on 2,560 dialogues, 1,126 of them lost games relabelled with the correct move. Raider: a 290-token prompt that four fine-tuned attackers could not beat.',
      ],
      links: [{ label: 'Repository', url: 'https://github.com/WaelYTz/haick-oasis-arena-1st-place' }],
    },
    {
      title: 'GPT from scratch', context: 'llm-lab-dz, a team of two',
      points: [
        'A 97.7M-parameter, 12-layer transformer in plain PyTorch, built with a teammate and trained on about 1B tokens with free Kaggle GPUs.',
        'My part: safe checkpoints and restarts after every 12-hour cut-off, training logs, dataset checks, sampling controls, tests and documentation.',
      ],
      links: [{ label: 'Repository', url: 'https://github.com/llm-lab-dz/llm-from-scratch' }],
    },
    {
      title: 'TrafficFlowBench', context: 'IEEE Big Data Cup 2026, on Kaggle',
      points: [
        '51st of 801, alone: missing traffic rebuilt with XGBoost and 14 convolutional networks; queues forecast 30 minutes ahead with a space-time CNN and a public LightGBM and CatBoost recipe, blended with road history.',
        'A deletion test shows the forecasts use no future data (160 of 160 forecasts identical). Final score 0.883 on hidden data against 0.881 in public. Wrote the technical report.',
      ],
      links: [{ label: 'Repository', url: 'https://github.com/WaelYTz/trafficflowbench-2026' }],
    },
    {
      title: 'One Road Out', context: 'Zindi Bias Bounty, Mapping Equity Challenge',
      points: ['Showed that the scored road map of a wildfire challenge hides second exits: of the 2.88M residents it shows behind a single road, 17.5% in the most dangerous areas have another way out. A script recomputes all 107 reported numbers.'],
      links: [{ label: 'Repository', url: 'https://github.com/WaelYTz/resist-one-road-out' }],
    },
    {
      title: 'ChowkPilot', context: 'NeuralStorm 2026, with a teammate',
      points: ['Traffic lights that learn: 59% less delay than fixed timers on three unseen simulated areas. My part: the GPU training run behind the final model, time-gap inputs, checkpoint scoring.'],
      links: [{ label: 'Repository', url: 'https://github.com/AbderrahmaneTB/chowkpilot' }],
    },
    {
      title: 'Refactoring Swarm', context: 'team of five',
      points: ['Three AI agents that find, fix and test Python code in a loop. My part: the LangGraph flow and the Auditor agent.'],
      links: [{ label: 'Repository', url: 'https://github.com/WaelYTz/Refactoring-Swarm-El-equipe' }],
    },
  ] as CvEntry[],

  education: { title: 'École nationale Supérieure d’Informatique (ESI), Algiers', context: 'Sep 2023 to Jun 2028', text: 'Computer science, five-year programme, now in the fourth year (2CS).' },

  skills: [
    ['Machine learning', 'Python, PyTorch, scikit-learn, XGBoost, LightGBM, CatBoost'],
    ['Language models', 'Transformers, LoRA and QLoRA (PEFT), LangGraph, LangChain, embeddings, Hugging Face Hub'],
    ['Data', 'pandas, NumPy, DuckDB'],
    ['Apps and tools', 'TypeScript, Next.js, Streamlit, Gradio, Git, GitHub Actions'],
    ['Languages', 'Arabic, English'],
  ] as [string, string][],
};
