import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { GitHubRepoMeta, GitHubSnapshot } from '../github/github-types';
import { isCleanTeamAssetUrl } from '../team/team-service';
import type { OsTeamMember } from '../team/team-types';
import {
  CURATED_PROJECTS,
  TIER1_FEATURED_SLUGS,
  isRetiredProjectSlug,
} from './curated-catalog';
import type { OsProject } from './project-types';

export type ProjectFilterKind = 'all' | 'op' | 'lab' | 'sys' | 'mobile' | 'ai';

export interface ProjectsRegistryResult {
  projects: OsProject[];
  source: 'supabase' | 'fallback';
  warning: string | null;
}

interface ProjectMemberRelation {
  project_id: string;
  member_id: string;
}

const CURATED_BY_SLUG = new Map<string, OsProject>(
  CURATED_PROJECTS.map((project) => [(project.slug || project.id).toLowerCase(), project])
);

const TIER1_PRIORITY = new Map<string, number>(
  TIER1_FEATURED_SLUGS.map((slug, idx) => [slug, idx])
);

function mapSupabaseProjectRow(input: {
  raw: Record<string, unknown>;
  relations: ProjectMemberRelation[];
  teamMembers: OsTeamMember[];
}): OsProject {
  const { raw, relations, teamMembers } = input;
  const slug = typeof raw.slug === 'string' ? raw.slug.toLowerCase() : '';
  const curated = CURATED_BY_SLUG.get(slug);
  const projectId = String(raw.id || slug);

  const linkedIds = relations
    .filter((rel) => rel.project_id === projectId)
    .map((rel) => rel.member_id);
  const assigned = teamMembers.filter((member) => linkedIds.includes(member.id));

  const rawLogo = typeof raw.logo_url === 'string' ? raw.logo_url : null;
  const rawScreenshots = Array.isArray(raw.screenshots)
    ? raw.screenshots.filter((s): s is string => typeof s === 'string' && isCleanTeamAssetUrl(s))
    : [];

  return {
    id: projectId,
    slug: typeof raw.slug === 'string' ? raw.slug : curated?.slug,
    title: String(raw.title || curated?.title || ''),
    category: String(raw.category || curated?.category || 'Production Systems'),
    short_desc: String(raw.short_desc || curated?.short_desc || ''),
    full_desc: typeof raw.full_desc === 'string' ? raw.full_desc : curated?.full_desc || null,
    status: String(raw.status || curated?.status || 'Operational'),
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : curated?.tags || [],
    stats: (raw.stats as Record<string, string> | null) ?? curated?.stats ?? null,
    features: Array.isArray(raw.features) ? raw.features.map(String) : curated?.features || [],
    screenshots: rawScreenshots,
    logo_url: isCleanTeamAssetUrl(rawLogo) ? rawLogo : null,
    links: (raw.links as Record<string, string> | null) ?? curated?.links ?? null,
    type: typeof raw.type === 'string' ? raw.type : curated?.type,
    domain: typeof raw.domain === 'string' ? raw.domain : curated?.domain,
    is_new: typeof raw.is_new === 'boolean' ? raw.is_new : curated?.is_new,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : undefined,
    members: assigned,
    github_repo: curated?.github_repo,
    github_repos: curated?.github_repos,
    preview_image: curated?.preview_image,
    featured: curated?.featured,
    tier: curated?.tier,
  };
}

function compareProjectsPriority(a: OsProject, b: OsProject): number {
  const aRank = TIER1_PRIORITY.get((a.slug || a.id).toLowerCase());
  const bRank = TIER1_PRIORITY.get((b.slug || b.id).toLowerCase());
  if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
  if (aRank !== undefined) return -1;
  if (bRank !== undefined) return 1;

  const aOp = (a.status || '').toLowerCase().includes('op');
  const bOp = (b.status || '').toLowerCase().includes('op');
  if (aOp && !bOp) return -1;
  if (!aOp && bOp) return 1;
  return 0;
}

function extractRepoNameFromProject(project: OsProject): string | null {
  if (project.github_repo) return project.github_repo;
  const githubUrl = project.links?.github;
  if (!githubUrl) return null;
  const match = githubUrl.match(/github\.com\/elm-as\/([^/?#]+)/i);
  return match ? match[1] : null;
}

function aggregateRepoMetrics(
  project: OsProject,
  repos: Record<string, GitHubRepoMeta>
): OsProject['github_metrics'] | undefined {
  const primaryName = extractRepoNameFromProject(project);
  const repoNames = project.github_repos?.map((r) => r.repo) || (primaryName ? [primaryName] : []);
  const matched = repoNames.map((name) => repos[name]).filter(Boolean);
  if (matched.length === 0) return project.github_metrics;

  const primary = (primaryName && repos[primaryName]) || matched[0];
  const stars = matched.reduce((acc, r) => acc + r.stars, 0);
  const forks = matched.reduce((acc, r) => acc + r.forks, 0);
  const pushedAt = matched.reduce(
    (latest, r) => (r.pushedAt > latest ? r.pushedAt : latest),
    primary.pushedAt
  );

  return {
    stars,
    forks,
    language: primary.language,
    pushedAt,
    repoCount: matched.length,
  };
}

/**
 * Pure enrichment helper returning cloned projects populated with live/cached GitHub metrics.
 */
export function enrichProjectsWithGitHub(
  projects: OsProject[],
  snapshot: GitHubSnapshot
): OsProject[] {
  return projects.map((project) => {
    const metrics = aggregateRepoMetrics(project, snapshot.repos);
    return metrics ? { ...project, github_metrics: metrics } : { ...project };
  });
}

/**
 * Pure filter helper for the Finder catalog view.
 */
export function filterProjectsRegistry(input: {
  projects: OsProject[];
  filter: ProjectFilterKind;
  searchQuery: string;
}): OsProject[] {
  const query = input.searchQuery.trim().toLowerCase();
  return input.projects.filter((project) => {
    const matchesSearch =
      !query ||
      project.title.toLowerCase().includes(query) ||
      project.short_desc.toLowerCase().includes(query) ||
      (project.tags || []).some((tag) => tag.toLowerCase().includes(query));

    if (!matchesSearch) return false;
    if (input.filter === 'all') return true;

    const isOp = (project.status || '').toLowerCase().includes('op');
    if (input.filter === 'op') return isOp;
    if (input.filter === 'lab') return !isOp;

    const rawType = `${project.type || ''} ${project.category || ''}`.toLowerCase();
    if (input.filter === 'sys') {
      return rawType.includes('sys') || rawType.includes('os') || rawType.includes('prod');
    }
    if (input.filter === 'mobile') return rawType.includes('mobile');
    return rawType.includes('ai') || rawType.includes('data') || rawType.includes('sec');
  });
}

/**
 * Fetches projects and project_members from Supabase, excludes retired slugs,
 * hydrates curated GitHub metadata, and falls back deterministically to CURATED_PROJECTS.
 */
export async function fetchProjectsRegistry(
  teamMembers: OsTeamMember[]
): Promise<ProjectsRegistryResult> {
  if (!isSupabaseConfigured()) {
    return {
      projects: CURATED_PROJECTS,
      source: 'fallback',
      warning: 'Supabase non configuré : utilisation du catalogue curé local.',
    };
  }

  try {
    const [projRes, relRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('project_members').select('project_id, member_id'),
    ]);

    if (projRes.error) {
      console.warn('[projects-service] Supabase projects error:', projRes.error.message);
      return { projects: CURATED_PROJECTS, source: 'fallback', warning: projRes.error.message };
    }

    if (!projRes.data || projRes.data.length === 0) {
      return { projects: CURATED_PROJECTS, source: 'fallback', warning: null };
    }

    if (relRes.error) {
      console.warn('[projects-service] project_members error:', relRes.error.message);
    }

    const relations = (!relRes.error && relRes.data ? relRes.data : []) as ProjectMemberRelation[];
    const activeRows = projRes.data.filter(
      (row) =>
        !isRetiredProjectSlug(String(row.slug || '')) &&
        !isRetiredProjectSlug(String(row.id || ''))
    );

    if (activeRows.length === 0) {
      return { projects: CURATED_PROJECTS, source: 'fallback', warning: null };
    }

    const mapped = activeRows
      .map((row) =>
        mapSupabaseProjectRow({
          raw: row as Record<string, unknown>,
          relations,
          teamMembers,
        })
      )
      .sort(compareProjectsPriority);

    return { projects: mapped, source: 'supabase', warning: null };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur réseau Supabase';
    console.warn('[projects-service] Failed to load projects registry:', err);
    return { projects: CURATED_PROJECTS, source: 'fallback', warning: message };
  }
}
