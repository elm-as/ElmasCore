import type { GitHubSnapshot } from '../../github/github-types';
import type { SoftwareLogoId } from '../sections/SoftwareBrandLogos';

export type SkillTabId = 'data' | 'dev' | 'lang' | 'github';

export interface SkillArsenalItem {
  id: SoftwareLogoId;
  name: string;
  category: 'data' | 'dev' | 'lang';
  metric: string;
}

export interface GitHubLanguageShare {
  language: string;
  count: number;
  percent: number;
}

export interface GitHubStatsSummary {
  login: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  indexedRepos: number;
  languages: GitHubLanguageShare[];
}

export const SKILLS_ARSENAL: SkillArsenalItem[] = [
  // 1. LOGICIELS DATA, BI & ÉCONOMÉTRIE
  { id: 'excel', name: 'Microsoft Excel', category: 'data', metric: 'PowerQuery · VBA · Modélisation' },
  { id: 'powerbi', name: 'Power BI', category: 'data', metric: 'DAX · Tableaux de bord BI' },
  { id: 'stata', name: 'Stata', category: 'data', metric: 'Économétrie · Panels · DiD' },
  { id: 'eviews', name: 'EViews', category: 'data', metric: 'Séries temporelles · ARIMA / GARCH' },
  { id: 'r-studio', name: 'R & RStudio', category: 'data', metric: 'Statistique · Survie Cox · Tidyverse' },
  { id: 'spss', name: 'IBM SPSS', category: 'data', metric: 'Psychométrie · ANOVA · Enquêtes' },
  { id: 'duckdb', name: 'DuckDB', category: 'data', metric: 'OLAP Local · Parquet / CSV' },
  { id: 'jupyter', name: 'JupyterLab', category: 'data', metric: 'Notebooks · SciPy · Statsmodels' },
  { id: 'pandas', name: 'Pandas & NumPy', category: 'data', metric: 'Ingénierie de features · Séries' },
  { id: 'scikitlearn', name: 'Scikit-Learn & LightGBM', category: 'data', metric: 'ML Tabulaire · Conformal · SHAP' },
  { id: 'pytorch', name: 'PyTorch', category: 'data', metric: 'Deep Learning · Vision ResNet' },

  // 2. LOGICIELS & OUTILS DEV / SYSTÈMES
  { id: 'vscode', name: 'VS Code & ESCode', category: 'dev', metric: 'IDE · Runtime elm-as/ESCode' },
  { id: 'git', name: 'Git & GitHub Actions', category: 'dev', metric: 'CI/CD · Releases Multi-OS' },
  { id: 'postgres', name: 'PostgreSQL', category: 'dev', metric: 'Architecture SQL · pgvector' },
  { id: 'supabase', name: 'Supabase', category: 'dev', metric: 'Politiques RLS · Realtime · Auth' },
  { id: 'docker', name: 'Docker', category: 'dev', metric: 'Conteneurs · Microservices' },
  { id: 'linux', name: 'Linux & Bash', category: 'dev', metric: 'Serveurs · POSIX · Réseaux' },
  { id: 'postman', name: 'Postman', category: 'dev', metric: 'Tests REST · Webhooks Escrow' },
  { id: 'tauri', name: 'Tauri v2', category: 'dev', metric: 'Desktop Natif · < 45 Mo RAM' },
  { id: 'blender', name: 'Blender 3D', category: 'dev', metric: 'Modélisation 3D · Shaders GLSL' },

  // 3. LANGAGES DE PROGRAMMATION
  { id: 'python', name: 'Python', category: 'lang', metric: 'Data Science · FastAPI · OpenStats' },
  { id: 'typescript', name: 'TypeScript', category: 'lang', metric: 'Architecture Stricte · Fullstack' },
  { id: 'react', name: 'React 19 & Three.js', category: 'lang', metric: 'Interfaces Web · Scènes 3D WebGL' },
  { id: 'sql', name: 'SQL (Postgres & DuckDB)', category: 'lang', metric: 'Fenêtrage · Requêtes Analytiques' },
  { id: 'go', name: 'Go (Golang)', category: 'lang', metric: 'GateShield · NetSentinel · ElmasGuard' },
  { id: 'rust', name: 'Rust', category: 'lang', metric: 'Systèmes Bas-Niveau · Hydrogen' },
  { id: 'cpp', name: 'C & C++17', category: 'lang', metric: 'Moteur 2D Kiln (OpenGL 3.3)' },
  { id: 'flutter', name: 'Flutter & Dart', category: 'lang', metric: 'Mobile Android · NerdsBattle' },
];

function normalizeLanguageName(raw: string | null): string | null {
  if (!raw) return null;
  if (raw === 'HTML' || raw === 'Jupyter Notebook') return 'Jupyter & Rapports';
  return raw;
}

/**
 * Pure aggregation of live/snapshot GitHub `@elm-as` metrics and deduplicated language breakdown.
 */
export function computeGitHubStatsSummary(snapshot: GitHubSnapshot): GitHubStatsSummary {
  const reposList = Object.values(snapshot.repos);
  const counts: Record<string, number> = {};

  for (const repo of reposList) {
    const lang = normalizeLanguageName(repo.language);
    if (lang) {
      counts[lang] = (counts[lang] || 0) + 1;
    }
  }

  const totalWithLang = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const languages: GitHubLanguageShare[] = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([language, count]) => ({
      language,
      count,
      percent: Math.round((count / totalWithLang) * 100),
    }));

  return {
    login: snapshot.profile.login || 'elm-as',
    htmlUrl: snapshot.profile.htmlUrl || 'https://github.com/elm-as',
    publicRepos: Math.max(snapshot.profile.publicRepos || 54, reposList.length),
    followers: snapshot.profile.followers || 51,
    indexedRepos: reposList.length,
    languages,
  };
}
