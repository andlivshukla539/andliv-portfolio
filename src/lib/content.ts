export type ThemeName = 'signal' | 'aqua' | 'amber' | 'volt' | 'cobalt';

export interface Theme {
  name: ThemeName;
  label: string;
  accent: string;
  rgb: string;
}

export const THEMES: Theme[] = [
  { name: 'signal', label: 'SIGNAL', accent: '#f40c3f', rgb: '244 12 63' },
  { name: 'aqua', label: 'AQUA', accent: '#2ee6c8', rgb: '46 230 200' },
  { name: 'amber', label: 'AMBER', accent: '#ffb000', rgb: '255 176 0' },
  { name: 'volt', label: 'VOLT', accent: '#b8f53d', rgb: '184 245 61' },
  { name: 'cobalt', label: 'COBALT', accent: '#2b4eff', rgb: '43 78 255' },
];

export type VariantName = 'left' | 'center' | 'split';

export interface Project {
  id: string;
  ticker: string;
  title: string;
  year: string;
  role: string;
  description: string;
  longDescription: string;
  stack: string[];
  metric: { label: string; value: string };
  highlights: string[];
  repo: string;
}

export const PROJECTS: Project[] = [
  {
    id: 'nextrade',
    ticker: 'NXTD',
    title: 'NexTrade',
    year: '2025',
    role: 'Full-Stack',
    description:
      'A full-stack stock trading simulator and portfolio manager with live market quotes, price alerts, and AI-driven news sentiment.',
    longDescription:
      'Built with Next.js 15 (App Router) and React 19, integrating real-time market quotes via the Finnhub API with live portfolio value and P&L tracking. Refactored from MongoDB to PostgreSQL with Prisma ORM for relational integrity, secured with Better Auth, and deployed to Vercel.',
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'PostgreSQL', 'Prisma', 'Inngest', 'Better Auth', 'Gemini API'],
    metric: { label: 'relational models in postgres', value: '6' },
    highlights: [
      'Real-time market quotes via Finnhub API with live portfolio value and P&L tracking',
      'PostgreSQL + Prisma ORM schema (users, balances, portfolios, watchlists, alerts, transactions)',
      'Google Gemini API company-insight summaries and Bullish/Bearish/Neutral news sentiment',
      'Better Auth (Google OAuth & email/password) with Inngest background price-alert jobs',
    ],
    repo: 'https://github.com/andlivshukla539/NexTrade_stock-tracker-app',
  },
  {
    id: 'trafficshield',
    ticker: 'TRSH',
    title: 'TrafficShield',
    year: '2025',
    role: 'Backend Systems',
    description:
      'A distributed rate-limiting service using Node.js, Express.js, and Redis supporting 5 throttling algorithms.',
    longDescription:
      'Engineered a scalable REST API architecture using Redis as shared low-latency state to maintain consistent rate-limit counters across horizontally scaled application instances. Evaluated concurrent request handling and burst traffic through load testing and containerized with Docker.',
    stack: ['Node.js', 'Express.js', 'Redis', 'Docker'],
    metric: { label: 'rate-limiting algorithms', value: '5' },
    highlights: [
      '5 algorithms: Token Bucket, Leaky Bucket, Fixed Window, Sliding Window Log, Sliding Window Counter',
      'Redis shared low-latency state across horizontally scaled application instances',
      'Load-tested under concurrent and burst traffic to minimize counter drift',
      'Containerized with Docker for reproducible local development and deployment',
    ],
    repo: 'https://github.com/andlivshukla539/TrafficShield',
  },
  {
    id: 'railfocus',
    ticker: 'RLFC',
    title: 'RailFocus',
    year: '2024',
    role: 'Cross-Platform Mobile',
    description:
      'A cross-platform Flutter productivity app with collaborative co-working rooms, synchronized focus timers, and offline-first persistence.',
    longDescription:
      'Developed and publicly released a cross-platform Flutter application using Firebase Authentication, Cloud Firestore, and Hive for authentication, real-time synchronization, and offline-first data persistence.',
    stack: ['Flutter', 'Dart', 'Firebase', 'Hive'],
    metric: { label: 'persistence & sync', value: 'Offline-first' },
    highlights: [
      'Firebase Authentication, Cloud Firestore sync, and Hive offline-first local persistence',
      'Real-time collaborative co-working rooms with synchronized focus timers via Firestore listeners',
      'Supports multi-device and multi-account concurrency',
    ],
    repo: 'https://github.com/andlivshukla539/RailFocus',
  },
  {
    id: 'trustgate',
    ticker: 'TRGT',
    title: 'TrustGate',
    year: '2026',
    role: 'AI Security + Full-Stack',
    description:
      'Deterministic pre-LLM security gate that detects and quarantines hidden PDF text, zero-width characters, homoglyphs, and prompt injections before AI resume screeners see them.',
    longDescription:
      'A production-grade adversarial resume-screening pipeline combining a pure-Python deterministic detection gate (FastAPI + PyMuPDF) with a hardened LLM scorer and a Next.js 14 / Three.js interactive dashboard, backed by a 40-resume attack success rate (ASR) benchmark.',
    stack: ['Next.js 14', 'TypeScript', 'Python', 'FastAPI', 'PyMuPDF', 'Gemini API'],
    metric: { label: 'threat classes detected', value: '6' },
    highlights: [
      'Deterministic pre-LLM gate (zero LLM calls) catching hidden text, zero-width chars, off-page spans, homoglyphs, injections, and metadata',
      'Quarantines adversarial spans with [QUARANTINED:<type>] markers while preserving exact page bounding boxes for UI highlighting',
      '40-resume ASR benchmark (20 clean, 20 adversarial across 4 attack classes) comparing Gate OFF vs Gate ON scoring',
    ],
    repo: 'https://github.com/andlivshukla539/TrustGate',
  },
];

export interface ExperienceItem {
  period: string;
  org: string;
  role: string;
  kind: string;
  lines: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: 'Oct 2023 — Jul 2027',
    org: 'ABES Engineering College, Ghaziabad',
    role: 'B.Tech — Information Technology',
    kind: 'Education',
    lines: [
      'Coursework: Data Structures & Algorithms, Object-Oriented Programming, Operating Systems, DBMS, Computer Networks',
    ],
  },
  {
    period: 'Virtual',
    org: 'Electronic Arts',
    role: 'Software Engineering Virtual Experience',
    kind: 'Virtual Experience',
    lines: [
      'Completed software engineering virtual experience program tasks and simulations',
    ],
  },
  {
    period: 'Virtual',
    org: 'JPMorgan Chase & Co.',
    role: 'Software Engineering Virtual Experience',
    kind: 'Virtual Experience',
    lines: [
      'Completed software engineering virtual experience program tasks and simulations',
    ],
  },
  {
    period: 'Virtual',
    org: 'Deloitte Australia',
    role: 'Data Analytics Virtual Experience',
    kind: 'Virtual Experience',
    lines: [
      'Completed data analytics virtual experience program tasks and simulations',
    ],
  },
];

export interface SkillSector {
  name: string;
  share: number; // 0..100 allocation
  items: string[];
}

export const SKILLS: SkillSector[] = [
  { name: 'Languages', share: 32, items: ['Java', 'C++', 'Python', 'JavaScript (ES6+)', 'TypeScript', 'Dart'] },
  { name: 'Backend & Queues', share: 26, items: ['Next.js', 'Node.js', 'Express.js', 'Fastify', 'BullMQ', 'Inngest'] },
  { name: 'Databases & Cache', share: 20, items: ['PostgreSQL', 'Prisma ORM', 'MySQL', 'MongoDB', 'Firestore', 'Hive', 'Redis'] },
  { name: 'Frontend & Mobile', share: 12, items: ['React', 'Next.js', 'Flutter'] },
  { name: 'Cloud, Auth & AI', share: 10, items: ['Docker', 'Vercel', 'Gemini API', 'Better Auth', 'Firebase Auth'] },
];

export const GREETINGS = [
  'This exact configuration has never existed before.',
  'You are seeing something no one else has seen.',
  'This layout will not repeat. Neither will you.',
  'Every visit rewrites this page. You are visit',
];

export const TICKER_ITEMS = [
  'EVERY VISIT MUTATES THIS GENOME',
  'YOUR CURSOR IS A MUTAGEN',
  'FULL-STACK & SYSTEMS DEVELOPER',
  'NEXT.JS · NODE.JS · FLUTTER',
  'B.TECH IT · CLASS OF 2027',
  'ABES ENGINEERING COLLEGE',
  'OPEN TO WORK',
  'BURNED CONFIGURATIONS FOSSILIZE FOREVER',
];

export const PROFILE = {
  name: 'Andliv Shukla',
  short: 'andliv.shukla',
  tagline: 'B.Tech IT student building full-stack, distributed backend, and cross-platform mobile apps.',
  location: 'Ghaziabad, India',
  email: 'andlivshukla72@gmail.com',
  phone: '+91 7754824492',
  github: 'https://github.com/andlivshukla539',
  linkedin: 'https://www.linkedin.com/in/andliv-shukla',
};
