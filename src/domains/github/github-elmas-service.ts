import snapshotJson from './elm-as-snapshot.json';
import type {
  GitHubProfile,
  GitHubRepoMeta,
  GitHubSnapshot,
  GitHubSnapshotFile,
} from './github-types';

const GITHUB_PROFILE_URL = 'https://api.github.com/users/elm-as';
const GITHUB_REPOS_URL = 'https://api.github.com/users/elm-as/repos?per_page=100&sort=updated';
const CACHE_KEY = 'elmas_github_snapshot_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6000;

interface CachedEntry {
  cachedAtMs: number;
  snapshot: GitHubSnapshotFile;
}

interface RawGitHubProfile {
  login?: string;
  name?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  html_url?: string;
  public_repos?: number;
  followers?: number;
  updated_at?: string;
}

interface RawGitHubRepo {
  name?: string;
  full_name?: string;
  html_url?: string;
  homepage?: string | null;
  description?: string | null;
  language?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  pushed_at?: string;
  topics?: string[];
  fork?: boolean;
}

function getBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || window.sessionStorage || null;
  } catch (err: unknown) {
    console.warn('[github-elmas-service] Browser storage unavailable:', err);
    return null;
  }
}

function isValidCachedEntry(parsed: unknown): parsed is CachedEntry {
  if (!parsed || typeof parsed !== 'object') return false;
  const candidate = parsed as Partial<CachedEntry>;
  if (typeof candidate.cachedAtMs !== 'number' || !Number.isFinite(candidate.cachedAtMs)) {
    return false;
  }
  const snap = candidate.snapshot;
  if (!snap || typeof snap !== 'object') return false;
  if (!snap.profile || typeof snap.profile !== 'object' || Array.isArray(snap.profile)) {
    return false;
  }
  if (!snap.repos || typeof snap.repos !== 'object' || Array.isArray(snap.repos)) {
    return false;
  }
  return true;
}

function readCachedSnapshot(): GitHubSnapshot | null {
  const storage = getBrowserStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidCachedEntry(parsed)) return null;
    if (Date.now() - parsed.cachedAtMs >= CACHE_TTL_MS) return null;
    return { ...parsed.snapshot, source: 'session-cache' };
  } catch (err: unknown) {
    console.warn('[github-elmas-service] Failed to parse cached GitHub snapshot:', err);
    return null;
  }
}

function writeCachedSnapshot(snapshot: GitHubSnapshotFile): void {
  const storage = getBrowserStorage();
  if (!storage) return;

  try {
    const payload: CachedEntry = { cachedAtMs: Date.now(), snapshot };
    storage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch (err: unknown) {
    console.warn('[github-elmas-service] Unable to cache GitHub snapshot:', err);
  }
}

function mapGitHubProfile(raw: RawGitHubProfile): GitHubProfile {
  const fallback = snapshotJson.profile;
  return {
    login: raw.login || fallback.login,
    name: raw.name || fallback.name,
    avatarUrl: raw.avatar_url || fallback.avatarUrl,
    bio: raw.bio || fallback.bio,
    location: raw.location || fallback.location,
    htmlUrl: raw.html_url || fallback.htmlUrl,
    publicRepos: typeof raw.public_repos === 'number' ? raw.public_repos : fallback.publicRepos,
    followers: typeof raw.followers === 'number' ? raw.followers : fallback.followers,
    updatedAt: raw.updated_at || fallback.updatedAt,
  };
}

function mapGitHubRepos(rawList: RawGitHubRepo[]): Record<string, GitHubRepoMeta> {
  const merged: Record<string, GitHubRepoMeta> = { ...snapshotJson.repos };
  for (const repo of rawList) {
    if (repo.fork || !repo.name || !repo.html_url) continue;
    const existing = merged[repo.name];
    merged[repo.name] = {
      name: repo.name,
      fullName: repo.full_name || `elm-as/${repo.name}`,
      htmlUrl: repo.html_url,
      homepage: repo.homepage || existing?.homepage || null,
      description: repo.description || existing?.description || '',
      language: repo.language ?? existing?.language ?? null,
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
      forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
      pushedAt: repo.pushed_at || existing?.pushedAt || '',
      topics: Array.isArray(repo.topics) && repo.topics.length > 0
        ? repo.topics
        : existing?.topics || [],
    };
  }
  return merged;
}

async function fetchGitHubJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) {
    throw new Error(`GitHub API HTTP ${response.status} on ${url}`);
  }
  return (await response.json()) as T;
}

/**
 * Returns the cached `elm-as` snapshot if valid, otherwise the bundled local snapshot.
 */
export function getLocalElmasSnapshot(): GitHubSnapshot {
  const cached = readCachedSnapshot();
  if (cached) return cached;
  const fileData = snapshotJson as GitHubSnapshotFile;
  return {
    fetchedAt: fileData.fetchedAt,
    source: 'local-snapshot',
    profile: fileData.profile,
    repos: fileData.repos,
  };
}

/**
 * Fetches live metadata for `https://github.com/elm-as` via the public unauthenticated REST API,
 * using a 30-minute browser cache and falling back deterministically to the local curated snapshot.
 * Never exposes tokens or throws unhandled rejections.
 */
export async function fetchElmasGitHubSnapshot(): Promise<GitHubSnapshot> {
  const cached = readCachedSnapshot();
  if (cached) return cached;

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const [rawProfile, rawRepos] = await Promise.all([
      fetchGitHubJson<RawGitHubProfile>(GITHUB_PROFILE_URL, controller.signal),
      fetchGitHubJson<RawGitHubRepo[]>(GITHUB_REPOS_URL, controller.signal),
    ]);

    const snapshotFile: GitHubSnapshotFile = {
      fetchedAt: new Date().toISOString(),
      profile: mapGitHubProfile(rawProfile),
      repos: mapGitHubRepos(Array.isArray(rawRepos) ? rawRepos : []),
    };

    writeCachedSnapshot(snapshotFile);
    return { ...snapshotFile, source: 'live-api' };
  } catch (err: unknown) {
    console.warn('[github-elmas-service] Live API unavailable, using local snapshot:', err);
    return getLocalElmasSnapshot();
  } finally {
    clearTimeout(timerId);
  }
}
