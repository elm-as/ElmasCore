import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, FolderKanban, Users, FileCheck2, RefreshCw } from 'lucide-react';
import type { OsProject } from '../projects/project-types';
import type { OsTeamMember } from '../team/team-types';
import {
  getStoredAdminRole,
  ROLE_DEFINITIONS,
  setStoredAdminRole,
  type AdminRole,
  type AuditLogRecord,
  type JobApplicationRecord,
} from './admin-types';
import { fetchAdminSecondaryData, recordAuditLog } from './admin-service';
import AdminProjectsTab from '../../components/admin/AdminProjectsTab';
import AdminTeamTab from '../../components/admin/AdminTeamTab';
import AdminApplicationsTab from '../../components/admin/AdminApplicationsTab';
import { soundFx } from '../../lib/soundFx';

interface AdminDashboardPanelProps {
  projects: OsProject[];
  teamMembers: OsTeamMember[];
  onRefreshData: () => void;
}

export default function AdminDashboardPanel({
  projects,
  teamMembers,
  onRefreshData,
}: AdminDashboardPanelProps) {
  const [role, setRole] = useState<AdminRole>(() => getStoredAdminRole());
  const [activeTab, setActiveTab] = useState<'projects' | 'team' | 'apps'>('projects');
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);

  const loadSecondaryAdminData = useCallback(async () => {
    const result = await fetchAdminSecondaryData();
    setApplications(result.applications);
    setLogs(result.logs);
  }, []);

  useEffect(() => {
    loadSecondaryAdminData();
  }, [loadSecondaryAdminData]);

  const handleSelectRole = async (nextRole: AdminRole) => {
    soundFx.playClick();
    setRole(nextRole);
    setStoredAdminRole(nextRole);
    await recordAuditLog({
      role: nextRole,
      action: 'SWITCH_ROLE',
      details: `Bascule directe vers le rôle ${nextRole.toUpperCase()}`,
    });
    loadSecondaryAdminData();
  };

  const handleFullRefresh = () => {
    soundFx.playClick();
    onRefreshData();
    loadSecondaryAdminData();
  };

  const activeRoleMeta = ROLE_DEFINITIONS[role];

  return (
    <div className="flex flex-col h-full gap-4 text-xs text-white">
      <div className="p-4 rounded-xl bg-[#101014] border border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-white/10 text-white border border-white/15">
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm text-white">SysAdmin Command Center</h4>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono text-[10px]">
                {activeRoleMeta.badge}
              </span>
            </div>
            <p className="text-[11px] text-white/60 mt-0.5">{activeRoleMeta.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-black/50 p-1.5 rounded-lg border border-white/10 font-mono text-[10px]">
          <span className="text-white/40 px-2">Rôle actif :</span>
          {(Object.keys(ROLE_DEFINITIONS) as AdminRole[]).map((rKey) => {
            const def = ROLE_DEFINITIONS[rKey];
            const isSelected = role === rKey;
            return (
              <button
                type="button"
                key={rKey}
                onClick={() => handleSelectRole(rKey)}
                className={`px-2.5 py-1.5 rounded transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F3F2EE] text-[#08080A] font-bold'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {def.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10 shrink-0 font-mono">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('projects');
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              activeTab === 'projects'
                ? 'bg-[#F3F2EE] text-[#08080A] font-bold'
                : 'bg-white/5 text-white/70 hover:text-white'
            }`}
          >
            <FolderKanban size={13} />
            <span>Projets ({projects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('team');
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              activeTab === 'team'
                ? 'bg-[#F3F2EE] text-[#08080A] font-bold'
                : 'bg-white/5 text-white/70 hover:text-white'
            }`}
          >
            <Users size={13} />
            <span>Membres ({teamMembers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('apps');
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              activeTab === 'apps'
                ? 'bg-[#F3F2EE] text-[#08080A] font-bold'
                : 'bg-white/5 text-white/70 hover:text-white'
            }`}
          >
            <FileCheck2 size={13} />
            <span>Candidatures & Audit ({applications.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleFullRefresh}
          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/75 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={12} />
          <span>Synchroniser Supabase</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {activeTab === 'projects' && (
          <AdminProjectsTab
            role={role}
            projects={projects}
            teamMembers={teamMembers}
            onRefresh={handleFullRefresh}
          />
        )}
        {activeTab === 'team' && (
          <AdminTeamTab
            role={role}
            teamMembers={teamMembers}
            onRefresh={handleFullRefresh}
          />
        )}
        {activeTab === 'apps' && (
          <AdminApplicationsTab
            role={role}
            applications={applications}
            logs={logs}
            onRefresh={handleFullRefresh}
          />
        )}
      </div>
    </div>
  );
}
