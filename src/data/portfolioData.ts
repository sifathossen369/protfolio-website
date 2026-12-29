export type SectionId =
  | 'home'
  | 'about'
  | 'projects'
  | 'expertise'
  | 'experience'
  | 'contact';

export type ThemeId = 'terracotta' | 'emerald' | 'light';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  swatch: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'terracotta', label: 'Terracotta', swatch: '#F0643B' },
  { id: 'emerald', label: 'Emerald', swatch: '#2DD4BF' },
  { id: 'light', label: 'Daylight', swatch: '#E25229' },
];

export interface NavItem {
  id: SectionId;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'expertise', label: 'Stack' },
  { id: 'experience', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

export interface GitHubOrg {
  name: string;
  role: string;
  url: string;
}

export const GITHUB_ORGS: GitHubOrg[] = [
  {
    name: 'Team Zulfikar',
    role: 'Team Leader',
    url: 'https://github.com/TeamZulfikar',
  },
  {
    name: 'DPI Computing Society',
    role: 'Organization',
    url: 'https://github.com/DPI-Computing-Society',
  },
];

export interface ProfileData {
  name: string;
  role: string;
  status: string;
  location: string;
  timezone: string;
  email: string;
  phone: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  linkedinHandle: string;
  shortBio: string;
  philosophy: string;
  photoUrl?: string;
  photoMonochrome?: boolean;
}

export const DEFAULT_PROFILE: ProfileData = {
  name: 'Md Sifat Hossen',
  role: 'Web & AI Developer · AI Agents, ML & Deep Learning',
  status: 'Aspiring Forward Deployed Engineer (FDE)',
  location: 'Dhaka, Bangladesh',
  timezone: 'UTC+6 (BST)',
  email: 'sifathossen957@gmail.com',
  phone: '01878998648',
  githubUrl: 'https://github.com/sifathossen369',
  githubHandle: 'github.com/sifathossen369',
  linkedinUrl: 'https://www.linkedin.com/in/md-sifat-hossen-99465b398',
  linkedinHandle: 'linkedin.com/in/md-sifat-hossen-99465b398',
  shortBio:
    'Web & AI Developer from Dhaka, Bangladesh building AI Agents, Machine Learning, and Deep Learning applications with LangGraph, LangChain, Langflow, CrewAI & RAG — Team Leader at Team Zulfikar and aspiring Forward Deployed Engineer (FDE).',
  philosophy:
    'First, solve the problem. Then, write the code. I focus on turning real-world data into intelligent, deployable solutions across Data Science, Computer Vision, NLP, and agentic AI.',
};

export const DEFAULT_PORTRAIT_IMAGE = '/images/sifat-portrait-bw.webp';
export const ABOUT_STUDIO_IMAGE = DEFAULT_PORTRAIT_IMAGE;

export type ProjectCategory = 'All' | 'AI & Agents' | 'Data & ML';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  image: string;
  imageAlt: string;
  summary: string;
  problem: string;
  architectureNote: string;
  stack: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  isPlaceholder: boolean;
  interactiveDemo?: 'rag-simulator';
}

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'civicaudit-ai',
    index: '01',
    title: 'CivicAudit AI — Autonomous Procurement Oversight Engine',
    category: 'AI & Agents',
    year: '2026',
    image: '/images/project-civicaudit.webp',
    imageAlt:
      'CivicAudit AI procurement oversight console showing Bill of Quantities anomaly review, multi-agent tribunal status, and compliance scoring',
    summary:
      'Team Zulfikar flagship platform: a multi-agent forensic tribunal reviewing public-procurement Bills of Quantities (BoQs) with a FastAPI Python engine, MCP Server, and Next.js 16 forensic console.',
    problem:
      'Public procurement faces over $13T in annual spend with 20%–30% estimated leakage through unit-rate inflation, vague specs, accessory swaps, and arithmetic padding in multi-page BoQs.',
    architectureNote:
      'Pairs a Python 3.11+ FastAPI multi-agent backend (75 verified CI tests & JSON-RPC 2.0 MCP Server) with a Next.js 16 / React 19 / TypeScript frontend streaming SSE tribunal results into a PostgreSQL ledger.',
    stack: ['Python', 'FastAPI', 'Next.js', 'React', 'TypeScript', 'PostgreSQL', 'MCP'],
    features: [
      'Processes PDF, XLSX, CSV, JSON, and raw text Bills of Quantities with BDT (৳) / USD ($) modes',
      'Streams live multi-agent tribunal cross-examinations over Server-Sent Events (SSE)',
      'Archives UNCAC Article 9 / PPA 2006 compliance dossiers via Prisma + PostgreSQL',
      'Companion repos: TeamZulfikar/CivicAudit-AI-Backend & CivicAudit-AI-Frontend',
    ],
    liveUrl: 'https://civic-audit.vercel.app/',
    githubUrl: 'https://github.com/TeamZulfikar/CivicAudit-AI-Backend',
    isPlaceholder: false,
    interactiveDemo: 'rag-simulator',
  },
  {
    id: 'dengue-forecasting-64',
    index: '02',
    title: 'Dengue Outbreak Forecasting — 64 Districts (Bangladesh)',
    category: 'Data & ML',
    year: '2026',
    image: '/images/project-dengue.webp',
    imageAlt:
      'Bangladesh 64-district dengue outbreak forecasting dashboard featuring a choropleth heat map, weekly trend curve, and TreeSHAP driver chart',
    summary:
      'Team Zulfikar end-to-end forecasting system serving 1-week-ahead dengue case predictions for all 64 districts of Bangladesh using a 50/50 LightGBM + persistence blend model and interactive Leaflet map.',
    problem:
      'District-level dengue outbreaks escalate rapidly without timely, explainable weekly forecasts grounded in real health bulletins and weather signals.',
    architectureNote:
      'Uses daily automated GitHub Actions pipelines to scrape DGHS bulletin PDFs and 30-day Open-Meteo weather data across 64 districts, scoring 43 features with top-7 TreeSHAP explainability.',
    stack: ['Python', 'FastAPI', 'LightGBM', 'TreeSHAP', 'Next.js', 'React', 'Leaflet', 'PostgreSQL'],
    features: [
      'Held-out 2025 Blend MAE 8.61 vs 31.98 baseline (73.1% lower error, wins in 63/64 districts)',
      'Interactive 64-district Leaflet choropleth map with Forecast vs Observed & What-if simulator',
      'Precomputed forecasts_latest.json snapshot with offline fallback when API is unreachable',
      'Companion repos: TeamZulfikar/Dengue-prediction-server & Dengue-prediction-client',
    ],
    liveUrl: 'https://github.com/TeamZulfikar/Dengue-prediction-client',
    githubUrl: 'https://github.com/TeamZulfikar/Dengue-prediction-server',
    isPlaceholder: false,
  },
  {
    id: 'agri-loan-risk',
    index: '03',
    title: 'AgriLoan-Risk — Agricultural Loan Risk Prediction',
    category: 'Data & ML',
    year: '2026',
    image: '/images/project-agriloan.webp',
    imageAlt:
      'AgriLoan-Risk machine learning dashboard showing correlation heatmap, model comparison curves, and climate-adjusted agricultural risk indicators',
    summary:
      'First complete Data Science & Machine Learning project analyzing 30,660 observations across financial, climate, and agricultural features to study crop-loss and loan-default risk.',
    problem:
      'Farmers with stable financial profiles can still face repayment difficulties caused by extreme weather, poor harvests, pest outbreaks, soil conditions, and irrigation issues.',
    architectureNote:
      'Combines climate features (rainfall, humidity, temperature, sunshine, wind, pressure) with financial records across three ML modeling approaches inside Jupyter Notebooks.',
    stack: ['Python', 'Jupyter Notebook', 'Pandas', 'NumPy', 'Scikit-learn', 'Machine Learning'],
    features: [
      'Built on a 30,660-observation dataset linking financial, climate, and farm indicators',
      'Evaluates crop-loss prediction alongside financial-only vs combined loan-default models',
      'Compares multiple classical machine learning classifiers and diagnostic metrics',
      'Published directly at github.com/sifathossen369/agri-loan-risk-prediction',
    ],
    liveUrl: 'https://github.com/sifathossen369/agri-loan-risk-prediction',
    githubUrl: 'https://github.com/sifathossen369/agri-loan-risk-prediction',
    isPlaceholder: false,
  },
];

export type StackCategoryId =
  | 'languages'
  | 'data-analytics'
  | 'visualization'
  | 'machine-learning'
  | 'deep-learning-rag'
  | 'agents-workflows'
  | 'fde-track';

export interface TechNode {
  id: string;
  name: string;
  shortName?: string;
  categoryId: StackCategoryId;
  role: string;
  statusNote?: string;
  x: number;
  y: number;
  connections: string[];
}

export interface StackCategory {
  id: StackCategoryId;
  index: string;
  title: string;
  focus: string;
  architecturalNote: string;
}

export const STACK_CATEGORIES: StackCategory[] = [
  {
    id: 'languages',
    index: '01',
    title: 'Web & Languages',
    focus: 'Python, JavaScript, React, HTML & CSS for AI and web interfaces.',
    architecturalNote:
      'Combining Python for AI/ML and backends with clean HTML, CSS, JavaScript, and React for modern responsive web applications.',
  },
  {
    id: 'data-analytics',
    index: '02',
    title: 'Data Analysis',
    focus: 'Structured tabular pipelines and numerical computing with Pandas & NumPy.',
    architecturalNote:
      'Cleaning, transforming, and exploring real-world datasets (such as AgriLoan-Risk and 64-district dengue panels) before modeling.',
  },
  {
    id: 'visualization',
    index: '03',
    title: 'Tools & Workflow',
    focus: 'Version control, collaborative repos, and development workflow.',
    architecturalNote:
      'Managing team projects and open repositories cleanly using Git, GitHub, and VS Code.',
  },
  {
    id: 'machine-learning',
    index: '04',
    title: 'Machine Learning',
    focus: 'Supervised predictive modeling, evaluation, and feature engineering.',
    architecturalNote:
      'Building validated models with Scikit-learn and classical ML workflows across risk prediction and time-series forecasting.',
  },
  {
    id: 'deep-learning-rag',
    index: '05',
    title: 'DL, NLP & RAG',
    focus: 'TensorFlow, PyTorch, Deep Learning, Computer Vision, NLP & RAG.',
    architecturalNote:
      'Applying neural frameworks (TensorFlow & PyTorch) alongside Retrieval-Augmented Generation (RAG) for grounded AI systems.',
  },
  {
    id: 'agents-workflows',
    index: '06',
    title: 'AI Agents',
    focus: 'Multi-agent apps with LangGraph, LangChain, Langflow & CrewAI.',
    architecturalNote:
      'Designing autonomous AI agents and orchestrated LLM pipelines using LangGraph, LangChain, Langflow, and CrewAI.',
  },
  {
    id: 'fde-track',
    index: '07',
    title: 'FDE (In Progress)',
    focus: 'Aspiring Forward Deployed Engineer unifying data, AI & web delivery.',
    architecturalNote:
      'Actively learning Forward Deployed Engineering (FDE), AI Agents, and Machine Learning to ship practical end-to-end systems.',
  },
];

export const TECH_NODES: TechNode[] = [
  {
    id: 'python',
    name: 'Python',
    categoryId: 'languages',
    role: 'Primary language for Machine Learning, Deep Learning, FastAPI backends, RAG, and AI Agents.',
    x: 24,
    y: 44,
    connections: ['pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'rag', 'langgraph', 'fde'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortName: 'JS',
    categoryId: 'languages',
    role: 'Interactive frontend programming for modern web apps and AI client interfaces.',
    x: 16,
    y: 26,
    connections: ['react', 'html', 'css', 'fde'],
  },
  {
    id: 'react',
    name: 'React',
    categoryId: 'languages',
    role: 'Component-driven UI library powering web dashboards like CivicAudit AI and Dengue Forecasting.',
    x: 34,
    y: 22,
    connections: ['javascript', 'html', 'css', 'github'],
  },
  {
    id: 'html',
    name: 'HTML',
    categoryId: 'languages',
    role: 'Semantic markup and accessible web page structure.',
    x: 12,
    y: 12,
    connections: ['css', 'javascript', 'react'],
  },
  {
    id: 'css',
    name: 'CSS',
    categoryId: 'languages',
    role: 'Responsive layouts, styling, and modern interface craft.',
    x: 28,
    y: 10,
    connections: ['html', 'javascript', 'react'],
  },
  {
    id: 'numpy',
    name: 'NumPy',
    categoryId: 'data-analytics',
    role: 'Vectorized n-dimensional arrays and numerical computing for ML and data science.',
    x: 16,
    y: 68,
    connections: ['python', 'pandas', 'scikit-learn', 'tensorflow'],
  },
  {
    id: 'pandas',
    name: 'Pandas',
    categoryId: 'data-analytics',
    role: 'Tabular data wrangling, feature engineering, and exploratory data analysis.',
    x: 34,
    y: 62,
    connections: ['python', 'numpy', 'scikit-learn', 'github'],
  },
  {
    id: 'git',
    name: 'Git',
    categoryId: 'visualization',
    role: 'Distributed version control for solo experiments and Team Zulfikar collaboration.',
    x: 20,
    y: 86,
    connections: ['github', 'vscode'],
  },
  {
    id: 'github',
    name: 'GitHub',
    categoryId: 'visualization',
    role: 'Repository hosting, CI workflows, and open-source collaboration across organizations.',
    x: 38,
    y: 86,
    connections: ['git', 'vscode', 'react', 'pandas'],
  },
  {
    id: 'vscode',
    name: 'VS Code',
    categoryId: 'visualization',
    role: 'Primary editor for Python, web, and AI agent development.',
    x: 52,
    y: 88,
    connections: ['git', 'github', 'python'],
  },
  {
    id: 'scikit-learn',
    name: 'Scikit-learn',
    categoryId: 'machine-learning',
    role: 'Classical ML pipelines, classification, regression, and model evaluation.',
    x: 48,
    y: 54,
    connections: ['python', 'numpy', 'pandas', 'tensorflow', 'pytorch'],
  },
  {
    id: 'tensorflow',
    name: 'TensorFlow',
    categoryId: 'deep-learning-rag',
    role: 'Deep learning framework for building and training neural network architectures.',
    x: 54,
    y: 36,
    connections: ['python', 'numpy', 'scikit-learn', 'pytorch', 'rag'],
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    categoryId: 'deep-learning-rag',
    role: 'Flexible deep learning framework for research, Computer Vision, and NLP experiments.',
    x: 62,
    y: 66,
    connections: ['python', 'scikit-learn', 'tensorflow', 'rag'],
  },
  {
    id: 'rag',
    name: 'RAG — Retrieval-Augmented Generation',
    shortName: 'RAG',
    categoryId: 'deep-learning-rag',
    role: 'Grounding LLM outputs with external knowledge retrieval and verifiable context.',
    x: 70,
    y: 48,
    connections: ['python', 'tensorflow', 'pytorch', 'langchain', 'langgraph', 'langflow', 'crewai'],
  },
  {
    id: 'langchain',
    name: 'LangChain',
    categoryId: 'agents-workflows',
    role: 'Composable framework for LLM chains, retrievers, and tool-using AI applications.',
    x: 84,
    y: 16,
    connections: ['rag', 'langgraph', 'fde'],
  },
  {
    id: 'langgraph',
    name: 'LangGraph',
    categoryId: 'agents-workflows',
    role: 'Stateful multi-step agent graphs with cyclic reasoning and deterministic routing.',
    x: 86,
    y: 34,
    connections: ['python', 'rag', 'langchain', 'langflow', 'fde'],
  },
  {
    id: 'langflow',
    name: 'Langflow',
    categoryId: 'agents-workflows',
    role: 'Visual builder for rapid prototyping of RAG and multi-component LLM workflows.',
    x: 86,
    y: 62,
    connections: ['rag', 'langgraph', 'crewai'],
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    categoryId: 'agents-workflows',
    role: 'Multi-agent orchestration framework for collaborative role-based AI tasks.',
    x: 82,
    y: 80,
    connections: ['rag', 'langflow', 'fde'],
  },
  {
    id: 'fde',
    name: 'FDE (In Progress)',
    shortName: 'FDE',
    categoryId: 'fde-track',
    role: 'Aspiring Forward Deployed Engineer — combining Web, Data Science, ML, Deep Learning, and AI Agents.',
    statusNote: 'In Progress',
    x: 56,
    y: 18,
    connections: ['python', 'javascript', 'langchain', 'langgraph', 'crewai'],
  },
];

export interface ExperienceEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  summary: string;
  highlights: string[];
  isPlaceholder: boolean;
}

export const DEFAULT_EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'exp-team-zulfikar',
    period: 'Active · Team Leader',
    role: 'Team Leader — AI & ML Projects',
    organization: 'Team Zulfikar · github.com/TeamZulfikar',
    summary:
      'Leading Team Zulfikar to design, engineer, and ship real-world AI, ML, and web applications focused on public impact in Bangladesh and beyond.',
    highlights: [
      'CivicAudit AI: Autonomous public-procurement oversight backend (FastAPI, MCP, 75 CI tests) & Next.js 16 frontend (civic-audit.vercel.app)',
      'Dengue Outbreak Forecasting: 64-district 1-week-ahead LightGBM + persistence blend model (MAE 8.61, 73.1% lower error vs baseline) & Leaflet map',
    ],
    isPlaceholder: false,
  },
  {
    id: 'exp-fde-track',
    period: 'Present · In Progress',
    role: 'Forward Deployed Engineering (FDE) & AI Agents',
    organization: 'Md Sifat Hossen · Dhaka, Bangladesh',
    summary:
      'Actively learning Forward Deployed Engineering (FDE), AI Agents, and Machine Learning — building with Python, TensorFlow, PyTorch, Scikit-learn, LangGraph, LangChain, Langflow, CrewAI, and RAG.',
    highlights: [
      'Built AgriLoan-Risk (30,660 observations) exploring climate, agricultural, and financial loan-default modeling',
      'Maintaining open learning notes and analysis archives on GitHub (@sifathossen369)',
    ],
    isPlaceholder: false,
  },
  {
    id: 'exp-github-orgs',
    period: 'Community & Open Work',
    role: 'Organization Member',
    organization: 'DPI Computing Society',
    summary:
      'Active member of DPI Computing Society on GitHub alongside Team Zulfikar.',
    highlights: [
      'Collaborating across computing and AI/ML developer communities on GitHub',
    ],
    isPlaceholder: false,
  },
];
