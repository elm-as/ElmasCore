import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { OsProject } from '../projects/project-types';
import type { OsTeamMember } from '../team/team-types';
import type {
  AdminRole,
  AuditLogRecord,
  JobApplicationRecord,
  MemberFormState,
  ProjectFormState,
} from './admin-types';

export interface AdminMutationResult {
  ok: boolean;
  error: string | null;
}

export interface AdminSecondaryDataResult {
  applications: JobApplicationRecord[];
  logs: AuditLogRecord[];
  warning: string | null;
}

/**
 * Records an administrative operation in audit_logs attributed to the active role.
 */
export async function recordAuditLog(input: {
  role: AdminRole;
  action: string;
  details: string;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase non configuré' };
  }

  try {
    const { error } = await supabase.from('audit_logs').insert([
      {
        admin_email: `role:${input.role}@elmas.core`,
        action: input.action,
        details: input.details,
      },
    ]);

    if (error) {
      console.warn('[admin-service] audit_logs insert failed:', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.warn('[admin-service] recordAuditLog network error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur audit log' };
  }
}

/**
 * Fetches job applications and RBAC audit logs for the SysAdmin console.
 */
export async function fetchAdminSecondaryData(): Promise<AdminSecondaryDataResult> {
  if (!isSupabaseConfigured()) {
    return { applications: [], logs: [], warning: 'Supabase non configuré.' };
  }

  try {
    const [appsRes, logsRes] = await Promise.all([
      supabase
        .from('job_applications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(25),
    ]);

    const warning = appsRes.error?.message || logsRes.error?.message || null;
    if (warning) {
      console.warn('[admin-service] Secondary admin fetch warning:', warning);
    }

    return {
      applications: !appsRes.error && appsRes.data ? (appsRes.data as JobApplicationRecord[]) : [],
      logs: !logsRes.error && logsRes.data ? (logsRes.data as AuditLogRecord[]) : [],
      warning,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur réseau Supabase';
    console.warn('[admin-service] fetchAdminSecondaryData error:', err);
    return { applications: [], logs: [], warning: message };
  }
}

async function syncProjectMembers(projectId: string, selectedMemberIds: string[]): Promise<void> {
  const { error: delError } = await supabase
    .from('project_members')
    .delete()
    .eq('project_id', projectId);

  if (delError) {
    console.warn('[admin-service] project_members cleanup error:', delError.message);
  }

  if (selectedMemberIds.length === 0) return;

  const relations = selectedMemberIds
    .filter((mid) => mid.length > 20)
    .map((member_id) => ({ project_id: projectId, member_id }));

  if (relations.length === 0) return;

  const { error: insError } = await supabase.from('project_members').insert(relations);
  if (insError) {
    console.warn('[admin-service] project_members insert error:', insError.message);
  }
}

/**
 * Creates or updates a project in Supabase and logs the RBAC action.
 */
export async function saveAdminProject(input: {
  role: AdminRole;
  form: ProjectFormState;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase non configuré.' };
  }

  const { role, form } = input;
  const title = form.title.trim();
  const slug = form.slug.trim();
  const shortDesc = form.short_desc.trim();
  if (!title || !slug || !shortDesc) {
    return { ok: false, error: 'Veuillez renseigner le titre, le slug et la description courte.' };
  }

  const links: Record<string, string> = {};
  if (form.githubUrl.trim()) links.github = form.githubUrl.trim();
  if (form.demoUrl.trim()) links.demo = form.demoUrl.trim();

  const payload = {
    title,
    slug,
    category: form.category,
    short_desc: shortDesc,
    full_desc: form.full_desc.trim() || shortDesc,
    status: form.status,
    type: form.type,
    domain: form.domain,
    tags: form.tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
    features: form.featuresInput.split('\n').map((f) => f.trim()).filter(Boolean),
    links,
    logo_url: null,
  };

  try {
    let projectId = form.id;
    if (projectId && !projectId.startsWith('dayana-') && projectId.length > 20) {
      const { error } = await supabase.from('projects').update(payload).eq('id', projectId);
      if (error) return { ok: false, error: error.message };
      await recordAuditLog({ role, action: 'UPDATE_PROJECT', details: `Mise à jour du projet ${payload.title}` });
    } else {
      const { data, error } = await supabase
        .from('projects')
        .upsert([payload], { onConflict: 'slug' })
        .select('id')
        .single();
      if (error) return { ok: false, error: error.message };
      projectId = data?.id;
      await recordAuditLog({ role, action: 'CREATE_PROJECT', details: `Création du projet ${payload.title}` });
    }

    if (projectId) {
      await syncProjectMembers(projectId, form.selectedMemberIds);
    }
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] saveAdminProject error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Vérifiez la migration SQL.' };
  }
}

/**
 * Deletes a project from Supabase and records an audit event.
 */
export async function deleteAdminProject(input: {
  role: AdminRole;
  project: OsProject;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase non configuré.' };

  const useSlug = input.project.id.length <= 20;
  const targetColumn = useSlug ? 'slug' : 'id';
  const targetValue = useSlug
    ? (input.project.slug || input.project.id).trim()
    : input.project.id.trim();

  if (!targetValue) return { ok: false, error: 'Identifiant du projet manquant.' };

  try {
    const { error } = await supabase.from('projects').delete().eq(targetColumn, targetValue);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      role: input.role,
      action: 'DELETE_PROJECT',
      details: `Suppression de ${input.project.title}`,
    });
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] deleteAdminProject error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Suppression impossible' };
  }
}

/**
 * Creates or updates a team member profile in Supabase.
 */
export async function saveAdminTeamMember(input: {
  role: AdminRole;
  form: MemberFormState;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase non configuré.' };

  const { role, form } = input;
  const name = form.name.trim();
  const memberRole = form.role.trim();
  const rawOrderIndex = Number(form.order_index);

  if (!name || !memberRole) {
    return { ok: false, error: 'Veuillez renseigner le nom et le rôle du membre.' };
  }
  if (!Number.isFinite(rawOrderIndex)) {
    return { ok: false, error: "L'indice d'ordre doit être un nombre fini." };
  }

  const payload = {
    name,
    role: memberRole,
    bio: form.bio.trim() || null,
    skills: form.skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
    github_url: form.github_url.trim() || null,
    linkedin_url: form.linkedin_url.trim() || null,
    order_index: Math.trunc(rawOrderIndex) || 0,
    avatar_url: null,
  };

  try {
    if (form.id && !form.id.startsWith('member-') && form.id.length > 20) {
      const { error } = await supabase.from('team_members').update(payload).eq('id', form.id);
      if (error) return { ok: false, error: error.message };
      await recordAuditLog({ role, action: 'UPDATE_MEMBER', details: `Mise à jour de ${payload.name}` });
    } else {
      const { error } = await supabase.from('team_members').insert([payload]);
      if (error) return { ok: false, error: error.message };
      await recordAuditLog({ role, action: 'CREATE_MEMBER', details: `Ajout du membre ${payload.name}` });
    }
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] saveAdminTeamMember error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Vérifiez la migration SQL.' };
  }
}

/**
 * Deletes a team member from Supabase and records an audit event.
 */
export async function deleteAdminTeamMember(input: {
  role: AdminRole;
  member: OsTeamMember;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase non configuré.' };

  try {
    const { error } = await supabase.from('team_members').delete().eq('id', input.member.id);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      role: input.role,
      action: 'DELETE_MEMBER',
      details: `Retrait du membre ${input.member.name}`,
    });
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] deleteAdminTeamMember error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Suppression impossible' };
  }
}

/**
 * Updates a candidate application status and records an audit event.
 */
export async function updateApplicationStatus(input: {
  role: AdminRole;
  id: string;
  status: 'accepted' | 'rejected';
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase non configuré.' };

  try {
    const { error } = await supabase
      .from('job_applications')
      .update({ status: input.status })
      .eq('id', input.id);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      role: input.role,
      action: 'APPLICATION_STATUS',
      details: `Candidature ${input.id.slice(0, 8)} -> ${input.status}`,
    });
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] updateApplicationStatus error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Mise à jour impossible' };
  }
}

/**
 * Deletes a candidate application record and logs the RBAC event.
 */
export async function deleteJobApplication(input: {
  role: AdminRole;
  id: string;
}): Promise<AdminMutationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase non configuré.' };

  try {
    const { error } = await supabase.from('job_applications').delete().eq('id', input.id);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      role: input.role,
      action: 'DELETE_APPLICATION',
      details: `Suppression candidature ${input.id.slice(0, 8)}`,
    });
    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[admin-service] deleteJobApplication error:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Suppression impossible' };
  }
}
