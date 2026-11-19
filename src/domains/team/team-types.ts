export interface OsTeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  avatar_url: string | null;
  skills: string[];
  github_url?: string | null;
  linkedin_url?: string | null;
  order_index: number;
}

export interface TechnicalPole {
  title: string;
  stack: string;
  metric: string;
  desc: string;
  iconKey: 'monitor' | 'gamepad' | 'smartphone' | 'database';
}

export interface JobApplicationInput {
  fullName: string;
  email: string;
  roleApplied: string;
  portfolioUrl: string;
  message: string;
}

export const TECHNICAL_POLES: TechnicalPole[] = [
  {
    title: 'Systèmes & Desktop',
    stack: 'Rust · Tauri · C++ · Python',
    metric: 'RAM < 45 Mo',
    desc: 'Interfaçage bas-niveau, runtimes déterministes et outils desktop critiques sans surcharge.',
    iconKey: 'monitor',
  },
  {
    title: 'Moteurs 3D & Shaders',
    stack: 'Blender · Godot · Unity · GLSL',
    metric: '60 FPS STABLE',
    desc: 'Simulations graphiques immersives, shaders procéduraux et modélisation 3D autonome.',
    iconKey: 'gamepad',
  },
  {
    title: 'Mobile Architectures',
    stack: 'Flutter · Kotlin · Swift · SQLite',
    metric: 'OFFLINE-FIRST',
    desc: 'Applications mobiles haute précision avec synchronisation locale résiliente.',
    iconKey: 'smartphone',
  },
  {
    title: 'Data & Backend',
    stack: 'Supabase · Bun · PostgreSQL · Python',
    metric: 'LATENCE < 15ms',
    desc: 'Microservices, politiques RLS strictes et pipelines vectoriels haute charge.',
    iconKey: 'database',
  },
];

export const OPEN_ASSOCIATE_ROLES: string[] = [
  'Ingénieur Systèmes (Rust / Tauri / C++)',
  'Développeur Mobile Native (Flutter / Kotlin)',
  'Architecte Fullstack & Data (React / PostgreSQL)',
  'Créatif 3D & Game Developer (Blender / Godot / Unity)',
  'Chercheur Sécurité & Cryptographie',
];

export const FALLBACK_OS_TEAM: OsTeamMember[] = [
  {
    id: 'member-elmas-tresor',
    name: 'Elmas Tresor Oulobo',
    role: 'Fondateur · Architecte Systèmes & Data',
    bio: "Fondateur d'ElmasCore. Ingénierie de systèmes souverains, moteurs natifs C++17 & Rust, applications mobiles en production et recherche Data Science validée sans fuite.",
    avatar_url: null,
    skills: [
      'Architecture Système',
      'Rust / C++17',
      'Data Science & ML',
      'React & TypeScript',
      'Flutter',
      'PostgreSQL / Supabase',
    ],
    github_url: 'https://github.com/elm-as',
    linkedin_url: 'https://www.linkedin.com/in/elmas-dev',
    order_index: 0,
  },
];
