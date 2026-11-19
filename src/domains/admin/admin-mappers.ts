import type { OsProject } from '../projects/project-types';
import type { OsTeamMember } from '../team/team-types';
import type { MemberFormState, ProjectFormState } from './admin-types';

/**
 * Normalizes any project title into a URL-safe slug.
 */
export function createProjectSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Maps an OsProject entity into editable ProjectFormState.
 */
export function mapProjectToFormState(project: OsProject): ProjectFormState {
  return {
    id: project.id,
    title: project.title,
    slug: project.slug || createProjectSlug(project.title),
    category: project.category || 'Production Systems',
    short_desc: project.short_desc || '',
    full_desc: project.full_desc || project.short_desc || '',
    status: project.status || 'Operational',
    type: project.type || 'System',
    domain: project.domain || 'Enterprise',
    tagsInput: (project.tags || []).join(', '),
    featuresInput: (project.features || []).join('\n'),
    githubUrl: project.links?.github || '',
    demoUrl: project.links?.demo || project.links?.website || '',
    selectedMemberIds: (project.members || []).map((member) => member.id),
  };
}

/**
 * Maps an OsTeamMember entity into editable MemberFormState.
 */
export function mapMemberToFormState(member: OsTeamMember): MemberFormState {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    bio: member.bio || '',
    skillsInput: (member.skills || []).join(', '),
    github_url: member.github_url || '',
    linkedin_url: member.linkedin_url || '',
    order_index: member.order_index || 0,
  };
}
