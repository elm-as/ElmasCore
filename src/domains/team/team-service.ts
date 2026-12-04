import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  FALLBACK_OS_TEAM,
  type JobApplicationInput,
  type OsTeamMember,
} from './team-types';

export interface TeamFetchResult {
  members: OsTeamMember[];
  source: 'supabase' | 'fallback';
  warning: string | null;
}

export interface TeamApplicationResult {
  ok: boolean;
  error: string | null;
}

/**
 * Checks whether a stored asset URL is free of legacy placeholder artifacts.
 */
export function isCleanTeamAssetUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  const forbiddenFragments = [
    '/da-1',
    '/da-2',
    'nouvelle da',
    'elmas-dev.png',
    'ai-recruit',
    'placehold.co',
    'via.placeholder.com',
    'images.unsplash.com',
  ];
  return !forbiddenFragments.some((fragment) => lower.includes(fragment));
}

/**
 * Extracts up to two uppercase initials from a team member display name.
 */
export function getMemberInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => (Array.from(part)[0] ?? '').toUpperCase())
    .join('');
}

const LEGACY_POLE_PREFIX = /^p[ôo]le\s/i;
const LEGACY_FOUNDER_NAME = /^elmas\s+tr[eé]sor$/i;

function normalizeMemberName(name: string): string {
  const trimmed = name.trim();
  if (LEGACY_FOUNDER_NAME.test(trimmed)) return 'Elmas Tresor Oulobo';
  return trimmed;
}

/**
 * Excludes legacy synthetic "Pôle ..." seed rows so only real human members render in the roster.
 */
export function isHumanTeamMember(member: OsTeamMember): boolean {
  return Boolean(member.name.trim()) && !LEGACY_POLE_PREFIX.test(member.name.trim());
}

function normalizeTeamRow(raw: Record<string, unknown>): OsTeamMember {
  const avatarUrl = typeof raw.avatar_url === 'string' ? raw.avatar_url : null;
  return {
    id: String(raw.id || ''),
    name: normalizeMemberName(String(raw.name || '')),
    role: String(raw.role || ''),
    bio: typeof raw.bio === 'string' ? raw.bio : null,
    avatar_url: isCleanTeamAssetUrl(avatarUrl) ? avatarUrl : null,
    skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],
    github_url: typeof raw.github_url === 'string' ? raw.github_url : null,
    linkedin_url: typeof raw.linkedin_url === 'string' ? raw.linkedin_url : null,
    order_index: typeof raw.order_index === 'number' ? raw.order_index : 0,
  };
}

/**
 * Fetches collective team members from Supabase with deterministic fallback to static seeds.
 */
export async function fetchTeamMembers(): Promise<TeamFetchResult> {
  if (!isSupabaseConfigured()) {
    return {
      members: FALLBACK_OS_TEAM,
      source: 'fallback',
      warning: 'Supabase non configuré : utilisation des profils locaux.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('order_index', { ascending: true });

    if (error) {
      console.warn('[team-service] Supabase team_members error:', error.message);
      return { members: FALLBACK_OS_TEAM, source: 'fallback', warning: error.message };
    }

    if (!data || data.length === 0) {
      return { members: FALLBACK_OS_TEAM, source: 'fallback', warning: null };
    }

    const normalized = data
      .map((row) => normalizeTeamRow(row as Record<string, unknown>))
      .filter(isHumanTeamMember);
    return {
      members: normalized.length > 0 ? normalized : FALLBACK_OS_TEAM,
      source: 'supabase',
      warning: null,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur réseau Supabase';
    console.warn('[team-service] Failed to load team members:', err);
    return { members: FALLBACK_OS_TEAM, source: 'fallback', warning: message };
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Submits a technical associate application to Supabase job_applications.
 */
export async function submitTeamApplication(
  input: JobApplicationInput
): Promise<TeamApplicationResult> {
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!fullName || !email || !message) {
    return { ok: false, error: 'Veuillez renseigner les champs obligatoires.' };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Adresse email invalide.' };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Les candidatures en ligne sont suspendues pour le moment. Écris directement à elmastresoroulobo@gmail.com.',
    };
  }

  try {
    const { error } = await supabase.from('job_applications').insert([
      {
        full_name: fullName,
        email,
        role_applied: input.roleApplied,
        portfolio_url: input.portfolioUrl.trim() || null,
        message,
        status: 'pending',
      },
    ]);

    if (error) {
      console.error('[team-service] job_applications insert error:', error);
      return { ok: false, error: error.message };
    }

    return { ok: true, error: null };
  } catch (err: unknown) {
    console.error('[team-service] submitTeamApplication failed:', err);
    const reason =
      err instanceof Error ? err.message : 'Impossible de transmettre la candidature.';
    return { ok: false, error: reason };
  }
}
