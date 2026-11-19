import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchElmasGitHubSnapshot, getLocalElmasSnapshot } from '../../github/github-elmas-service';
import { CURATED_PROJECTS } from '../../projects/curated-catalog';
import type { OsProject } from '../../projects/project-types';
import { enrichProjectsWithGitHub, fetchProjectsRegistry } from '../../projects/projects-service';
import { fetchTeamMembers } from '../../team/team-service';
import { FALLBACK_OS_TEAM, type OsTeamMember } from '../../team/team-types';

export interface PortfolioRegistryState {
  projects: OsProject[];
  teamMembers: OsTeamMember[];
  totalStars: number;
  refresh: () => Promise<void>;
}

/**
 * Loads curated + Supabase + GitHub-enriched projects and team members once at shell level.
 */
export function usePortfolioRegistry(): PortfolioRegistryState {
  const [projects, setProjects] = useState<OsProject[]>(() =>
    enrichProjectsWithGitHub(CURATED_PROJECTS, getLocalElmasSnapshot())
  );
  const [teamMembers, setTeamMembers] = useState<OsTeamMember[]>(FALLBACK_OS_TEAM);

  const refresh = useCallback(async () => {
    try {
      const [teamResult, snapshot] = await Promise.all([
        fetchTeamMembers(),
        fetchElmasGitHubSnapshot(),
      ]);
      setTeamMembers(teamResult.members);
      const projectsResult = await fetchProjectsRegistry(teamResult.members);
      setProjects(enrichProjectsWithGitHub(projectsResult.projects, snapshot));
    } catch (err: unknown) {
      console.warn('[usePortfolioRegistry] Registry fallback:', err);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const totalStars = useMemo(
    () => projects.reduce((sum, p) => sum + (p.github_metrics?.stars ?? 0), 0),
    [projects]
  );

  return { projects, teamMembers, totalStars, refresh };
}
