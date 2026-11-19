export type AdminRole = 'founder' | 'admin' | 'editor' | 'viewer';

export interface RoleDefinition {
  id: AdminRole;
  label: string;
  badge: string;
  description: string;
  canWrite: boolean;
  canDelete: boolean;
  canManageApps: boolean;
}

export const ROLE_DEFINITIONS: Record<AdminRole, RoleDefinition> = {
  founder: {
    id: 'founder',
    label: 'Founder // Root',
    badge: 'ROOT ACCESS',
    description: 'Contrôle souverain intégral : création, édition, suppression, stockage et audit.',
    canWrite: true,
    canDelete: true,
    canManageApps: true,
  },
  admin: {
    id: 'admin',
    label: 'Admin Système',
    badge: 'SYS-ADMIN',
    description: 'Gestion complète des projets, des membres du collectif et des candidatures.',
    canWrite: true,
    canDelete: true,
    canManageApps: true,
  },
  editor: {
    id: 'editor',
    label: 'Éditeur Technique',
    badge: 'WRITE-ONLY',
    description: 'Création et mise à jour des projets et profils membres (suppression désactivée).',
    canWrite: true,
    canDelete: false,
    canManageApps: false,
  },
  viewer: {
    id: 'viewer',
    label: 'Observateur',
    badge: 'READ-ONLY',
    description: "Inspection en lecture seule des registres systèmes, candidatures et journaux d'audit.",
    canWrite: false,
    canDelete: false,
    canManageApps: false,
  },
};

export interface JobApplicationRecord {
  id: string;
  full_name: string;
  email: string;
  role_applied: string;
  portfolio_url: string | null;
  message: string;
  status: string;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  admin_email: string;
  action: string;
  details: string | null;
  created_at: string;
}

export interface ProjectFormState {
  id?: string;
  title: string;
  slug: string;
  category: string;
  short_desc: string;
  full_desc: string;
  status: string;
  type: string;
  domain: string;
  tagsInput: string;
  featuresInput: string;
  githubUrl: string;
  demoUrl: string;
  selectedMemberIds: string[];
}

export const EMPTY_PROJECT_FORM: ProjectFormState = {
  title: '',
  slug: '',
  category: 'Production Systems',
  short_desc: '',
  full_desc: '',
  status: 'Operational',
  type: 'System',
  domain: 'Enterprise',
  tagsInput: 'Rust, React, Supabase',
  featuresInput: '',
  githubUrl: '',
  demoUrl: '',
  selectedMemberIds: [],
};

export interface MemberFormState {
  id?: string;
  name: string;
  role: string;
  bio: string;
  skillsInput: string;
  github_url: string;
  linkedin_url: string;
  order_index: number;
}

export const EMPTY_MEMBER_FORM: MemberFormState = {
  name: '',
  role: 'Architecte Systèmes // Associate',
  bio: '',
  skillsInput: 'Rust, TypeScript, PostgreSQL',
  github_url: '',
  linkedin_url: '',
  order_index: 1,
};

const ROLE_STORAGE_KEY = 'elmas_admin_role';

/**
 * Returns the active role selected by the operator (defaults to 'founder').
 */
export function getStoredAdminRole(): AdminRole {
  if (typeof window === 'undefined') return 'founder';
  try {
    const raw = localStorage.getItem(ROLE_STORAGE_KEY);
    if (raw === 'founder' || raw === 'admin' || raw === 'editor' || raw === 'viewer') {
      return raw;
    }
  } catch (err: unknown) {
    console.warn('[admin-types] Unable to read stored admin role:', err);
  }
  return 'founder';
}

/**
 * Persists the active admin role in localStorage.
 */
export function setStoredAdminRole(role: AdminRole): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch (err: unknown) {
    console.warn('[admin-types] Unable to persist admin role:', err);
  }
}
