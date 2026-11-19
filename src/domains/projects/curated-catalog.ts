import { CURATED_FLAGSHIPS } from './curated-flagships';
import { CURATED_SYSTEMS } from './curated-systems';
import type { OsProject } from './project-types';

/**
 * Complete curated catalog of 15 real `elm-as` engineering systems (Tier 1 flagships first).
 */
export const CURATED_PROJECTS: OsProject[] = [...CURATED_FLAGSHIPS, ...CURATED_SYSTEMS];

/**
 * Fallback static project catalog used when Supabase is offline or unseeded.
 */
export const FALLBACK_OS_PROJECTS: OsProject[] = CURATED_PROJECTS;

export const TIER1_FEATURED_SLUGS = ['openstats', 'dm-dd', 'nerdsbattle'] as const;

/**
 * Retired placeholder/gadget slugs purged from runtime catalogs and supabase_migration.sql.
 */
export const RETIRED_PROJECT_SLUGS = [
  'netguard',
  'ai-recrut',
  'ai-recruit',
  'neural-recruit',
  'med-connect',
  'bio-archive-icd10',
  'datasci-os',
  'scholarly-erp',
  'ghost-shard',
  'orion-os',
  'vanguard-sec',
  'morphic',
  'commit-sonata',
  'helios-vision',
  'helix-cognitive',
  'pulse-ui',
  'zenith-quantum',
  'kripton',
  'aether',
  'daloamarket',
  'dayana-os',
] as const;

const RETIRED_SET = new Set<string>(RETIRED_PROJECT_SLUGS);

/**
 * Returns true if the given slug or ID belongs to a retired placeholder project.
 */
export function isRetiredProjectSlug(slugOrId: string | null | undefined): boolean {
  if (!slugOrId) return false;
  return RETIRED_SET.has(slugOrId.trim().toLowerCase());
}
