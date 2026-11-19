import type { OsTeamMember } from '../team/team-types';

export interface EcosystemRepoLink {
  label: string;
  repo: string;
  url: string;
}

export interface ProjectGitHubMetrics {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
  repoCount?: number;
}

export interface OsProject {
  id: string;
  slug?: string;
  title: string;
  category: string;
  short_desc: string;
  full_desc?: string | null;
  status: string;
  tags: string[];
  stats?: Record<string, string> | null;
  features?: string[];
  screenshots?: string[];
  logo_url: string | null;
  links?: Record<string, string> | null;
  type?: string;
  domain?: string;
  is_new?: boolean;
  created_at?: string;
  members?: OsTeamMember[];
  github_repo?: string;
  github_repos?: EcosystemRepoLink[];
  preview_image?: string;
  github_metrics?: ProjectGitHubMetrics;
  featured?: boolean;
  tier?: 1 | 2;
}
