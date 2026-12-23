export type ThemeName = 'signal' | 'aqua' | 'amber' | 'volt' | 'cobalt';

export interface Theme {
  name: ThemeName;
  label: string;
  accent: string;
  rgb: string;
}

/* Accents are kept dark enough to pass AA contrast on the paper ground.
   Night mode swaps to lighter variants in index.css. */
export const THEMES: Theme[] = [
  { name: 'signal', label: 'Ultramarine', accent: '#1f33ff', rgb: '31 51 255' },
  { name: 'aqua', label: 'Pine', accent: '#0b6e58', rgb: '11 110 88' },
  { name: 'amber', label: 'Ochre', accent: '#a34a00', rgb: '163 74 0' },
  { name: 'volt', label: 'Moss', accent: '#4d6b00', rgb: '77 107 0' },
  { name: 'cobalt', label: 'Plum', accent: '#6f2da8', rgb: '111 45 168' },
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
    id: 'trustgate',
    ticker: 'TRGT',
    title: 'TrustGate',
    year: '2026',
    role: 'AI security, full-stack',
    description:
      'A deterministic pre-LLM security gate that detects and quarantines hidden PDF text, zero-width characters, homoglyphs, and prompt injections before AI resume screeners see them.',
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
  {
    id: 'nextrade',
    ticker: 'NXTD',
    title: 'NexTrade',
    year: '2025',
    role: 'Full-stack',
    description:
      'A full-stack stock trading simulator and portfolio manager with live market quotes, price alerts, and AI-driven news sentiment.',
    longDescription:
      'Built with Next.js 15 (App Router) and React 19, integrating real-time market quotes via the Finnhub API with live portfolio value and P&L tracking. Refactored from MongoDB to PostgreSQL with Prisma ORM for relational integrity, secured with Better Auth, and deployed to Vercel.',
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'PostgreSQL', 'Prisma', 'Inngest', 'Better Auth', 'Gemini API'],
    metric: { label: 'relational models in Postgres', value: '6' },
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
    role: 'Backend systems',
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
    role: 'Cross-platform mobile',
    description:
      'A cross-platform Flutter productivity app with collaborative co-working rooms, synchronized focus timers, and offline-first persistence.',
    longDescription:
      'Developed and publicly released a cross-platform Flutter application using Firebase Authentication, Cloud Firestore, and Hive for authentication, real-time synchronization, and offline-first data persistence.',
    stack: ['Flutter', 'Dart', 'Firebase', 'Hive'],
    metric: { label: 'persistence and sync', value: 'Offline-first' },
    highlights: [
      'Firebase Authentication, Cloud Firestore sync, and Hive offline-first local persistence',
      'Real-time collaborative co-working rooms with synchronized focus timers via Firestore listeners',
      'Supports multi-device and multi-account concurrency',
    ],
    repo: 'https://github.com/andlivshukla539/RailFocus',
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
    period: 'Oct 2023 to Jul 2027',
    org: 'ABES Engineering College, Ghaziabad',
    role: 'B.Tech, Information Technology',
    kind: 'Education',
    lines: [
      'Coursework: Data Structures and Algorithms, Object-Oriented Programming, Operating Systems, DBMS, Computer Networks',
    ],
  },
  {
    period: 'Virtual',
    org: 'Electronic Arts',
    role: 'Software Engineering Virtual Experience',
    kind: 'Virtual experience',
    lines: [
      'Completed software engineering virtual experience program tasks and simulations',
    ],
  },
  {
    period: 'Virtual',
    org: 'JPMorgan Chase & Co.',
    role: 'Software Engineering Virtual Experience',
    kind: 'Virtual experience',
    lines: [
      'Completed software engineering virtual experience program tasks and simulations',
    ],
  },
  {
    period: 'Virtual',
    org: 'Deloitte Australia',
    role: 'Data Analytics Virtual Experience',
    kind: 'Virtual experience',
    lines: [
      'Completed data analytics virtual experience program tasks and simulations',
    ],
  },
];

export interface SkillSector {
  name: string;
  items: string[];
}

export const SKILLS: SkillSector[] = [
  { name: 'Languages', items: ['Java', 'C++', 'Python', 'JavaScript (ES6+)', 'TypeScript', 'Dart'] },
  { name: 'Backend & queues', items: ['Next.js', 'Node.js', 'Express.js', 'Fastify', 'BullMQ', 'Inngest'] },
  { name: 'Databases & cache', items: ['PostgreSQL', 'Prisma ORM', 'MySQL', 'MongoDB', 'Firestore', 'Hive', 'Redis'] },
  { name: 'Frontend & mobile', items: ['React', 'Next.js', 'Flutter'] },
  { name: 'Cloud, auth & AI', items: ['Docker', 'Vercel', 'Gemini API', 'Better Auth', 'Firebase Auth'] },
];

/* Seeded per-visit line kept in the mutation state. The page does not print it. */
export const VISIT_LINES = [
  'This exact configuration has never existed before.',
  'This layout will not repeat.',
  'Every visit rewrites this page.',
];

/* Status tape under the hero. Every line is a fact from this page. */
export const TICKER_ITEMS = [
  'Open to internships and 2027 new-grad roles',
  'B.Tech IT, 2023 to 2027',
  'TrustGate, NexTrade, TrafficShield, RailFocus',
  'Next.js, Node.js, Redis, PostgreSQL, Flutter',
];

export const PROFILE = {
  name: 'Andliv Shukla',
  short: 'andliv.shukla',
  tagline: 'B.Tech IT student at ABES Engineering College, Ghaziabad, building full-stack, backend, AI security and mobile software.',
  location: 'Ghaziabad, India',
  email: 'andlivshukla72@gmail.com',
  phone: '+91 77548 24492',
  whatsapp: 'https://wa.me/917754824492',
  github: 'https://github.com/andlivshukla539',
  linkedin: 'https://www.linkedin.com/in/andliv-shukla/',
  website: 'https://andliv.vercel.app',
};

/* Opens Gmail compose in a new tab. mailto: opens a dead "select an app" dialog
   on PCs with no mail app set. */
export function emailLink(subject = '', body = '') {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: PROFILE.email });
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}
