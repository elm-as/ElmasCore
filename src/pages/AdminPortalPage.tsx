import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import AdminDashboardPanel from '../domains/admin/AdminDashboardPanel';
import { fetchElmasGitHubSnapshot, getLocalElmasSnapshot } from '../domains/github/github-elmas-service';
import { CURATED_PROJECTS } from '../domains/projects/curated-catalog';
import type { OsProject } from '../domains/projects/project-types';
import { enrichProjectsWithGitHub, fetchProjectsRegistry } from '../domains/projects/projects-service';
import { fetchTeamMembers } from '../domains/team/team-service';
import { FALLBACK_OS_TEAM, type OsTeamMember } from '../domains/team/team-types';

/**
 * Dedicated full-viewport obsidian portal for SysAdmin RBAC management (/admin).
 */
export default function AdminPortalPage() {
  const [projects, setProjects] = useState<OsProject[]>(() =>
    enrichProjectsWithGitHub(CURATED_PROJECTS, getLocalElmasSnapshot())
  );
  const [teamMembers, setTeamMembers] = useState<OsTeamMember[]>(FALLBACK_OS_TEAM);

  const loadData = useCallback(async () => {
    try {
      const [teamRes, snapshot] = await Promise.all([
        fetchTeamMembers(),
        fetchElmasGitHubSnapshot(),
      ]);
      setTeamMembers(teamRes.members);
      const projRes = await fetchProjectsRegistry(teamRes.members);
      setProjects(enrichProjectsWithGitHub(projRes.projects, snapshot));
    } catch (err: unknown) {
      console.warn('[AdminPortalPage] Refresh fallback:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F4F6] flex flex-col">
      <header className="border-b border-[rgba(244,244,246,0.09)] bg-[#0C0D12] px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
          <span className="font-[family-name:var(--font-syne)] font-bold text-sm">
            ElmasCore SysAdmin Portal
          </span>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(244,244,246,0.16)] text-xs font-medium text-[#F4F4F6] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retour au portfolio</span>
        </Link>
      </header>

      <main className="flex-1 max-w-[1380px] w-full mx-auto p-6">
        <AdminDashboardPanel
          projects={projects}
          teamMembers={teamMembers}
          onRefreshData={loadData}
        />
      </main>
    </div>
  );
}
