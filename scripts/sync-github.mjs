import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SNAPSHOT_PATH = path.resolve(__dirname, '../src/domains/github/elm-as-snapshot.json');

const PROFILE_URL = 'https://api.github.com/users/elm-as';
const REPOS_URL = 'https://api.github.com/users/elm-as/repos?per_page=100&sort=updated';
const TIMEOUT_MS = 8000;

const CURATED_REPO_ALLOWLIST = new Set([
  'OpenStats',
  'DaloaMarket-v2',
  'DaloaMarket-App',
  'DaloaDelivery',
  'DaloaDelivery-App',
  'DaloaPay',
  'docs.daloamarket.ci',
  'status.daloamarket.ci',
  'api.daloamarket.ci',
  'NerdsBattle',
  'NerdsBattle_app',
  'nerdsbattle-ai-service',
  'lsfb-live',
  'ESCode',
  'Kiln',
  'KlasNet',
  'Hydrogen',
  'GateShield',
  'NetSentinel',
  'StatRAG',
  'elmasguard',
  'DataScience',
  'Pneumonia',
  'PCCF',
  'ISML',
  'GCMDL',
  'GGVCF',
  '4myHeart',
  'ElmasCore',
]);

function buildGitHubHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ElmasCore-DayanaOS-Sync/1.0',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJsonWithTimeout(url, headers) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GitHub API HTTP ${response.status} for ${url}`);
  }
  return response.json();
}

function readExistingSnapshot() {
  if (!fs.existsSync(SNAPSHOT_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
  } catch (err) {
    console.warn('[sync-github] Could not read existing snapshot:', err.message);
    return null;
  }
}

function mapProfile(raw, fallback) {
  return {
    login: raw.login || fallback?.login || 'elm-as',
    name: raw.name || fallback?.name || 'elmas',
    avatarUrl: raw.avatar_url || fallback?.avatarUrl || '',
    bio: raw.bio || fallback?.bio || '',
    location: raw.location || fallback?.location || "Abidjan, Côte d'Ivoire",
    htmlUrl: raw.html_url || fallback?.htmlUrl || 'https://github.com/elm-as',
    publicRepos: typeof raw.public_repos === 'number' ? raw.public_repos : fallback?.publicRepos || 0,
    followers: typeof raw.followers === 'number' ? raw.followers : fallback?.followers || 0,
    updatedAt: raw.updated_at || fallback?.updatedAt || new Date().toISOString(),
  };
}

function mapCuratedRepos(rawList, fallbackRepos) {
  const mapped = {};
  for (const repo of rawList) {
    if (repo.fork || !CURATED_REPO_ALLOWLIST.has(repo.name)) continue;
    const prev = fallbackRepos?.[repo.name];
    mapped[repo.name] = {
      name: repo.name,
      fullName: repo.full_name,
      htmlUrl: repo.html_url,
      homepage: repo.homepage || prev?.homepage || null,
      description: repo.description || prev?.description || '',
      language: repo.language ?? prev?.language ?? null,
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
      forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
      pushedAt: repo.pushed_at || prev?.pushedAt || '',
      topics: Array.isArray(repo.topics) && repo.topics.length > 0
        ? repo.topics
        : prev?.topics || [],
    };
  }
  return mapped;
}

function formatSnapshotJson(snapshot) {
  const repoLines = Object.entries(snapshot.repos).map(
    ([key, value]) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)}`
  );
  return [
    '{',
    `  "fetchedAt": ${JSON.stringify(snapshot.fetchedAt)},`,
    `  "profile": ${JSON.stringify(snapshot.profile, null, 2).replace(/\n/g, '\n  ')},`,
    '  "repos": {',
    repoLines.join(',\n'),
    '  }',
    '}',
  ].join('\n');
}

async function syncSnapshot() {
  const strictMode = process.argv.includes('--strict');
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const headers = buildGitHubHeaders(token);
  const existing = readExistingSnapshot();

  try {
    const [rawProfile, rawRepos] = await Promise.all([
      fetchJsonWithTimeout(PROFILE_URL, headers),
      fetchJsonWithTimeout(REPOS_URL, headers),
    ]);

    const repos = mapCuratedRepos(Array.isArray(rawRepos) ? rawRepos : [], existing?.repos);
    const nextSnapshot = {
      fetchedAt: new Date().toISOString(),
      profile: mapProfile(rawProfile, existing?.profile),
      repos: Object.keys(repos).length > 0 ? repos : existing?.repos || {},
    };

    fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
    fs.writeFileSync(SNAPSHOT_PATH, `${formatSnapshotJson(nextSnapshot)}\n`, 'utf8');
    console.log(
      `[sync-github] Synced ${Object.keys(nextSnapshot.repos).length} curated repos for ${nextSnapshot.profile.login}.`
    );
  } catch (err) {
    console.warn(`[sync-github] Warning: ${err.message}`);
    if (strictMode || !existing) {
      process.exitCode = 1;
      return;
    }
    console.log('[sync-github] Preserved existing elm-as-snapshot.json.');
  }
}

syncSnapshot();
