import path from 'node:path';

export const VIEWPORTS = {
  desktopFhd: { name: '1920x1080', width: 1920, height: 1080, isMobile: false },
  desktopLaptop: { name: '1366x768', width: 1366, height: 768, isMobile: false },
  desktopTight: { name: '1280x720', width: 1280, height: 720, isMobile: false },
  mobile: { name: '390x844', width: 390, height: 844, isMobile: true },
};

export const RETIRED_SLUGS_AND_TERMS = [
  'NetGuard',
  'AI Recrut',
  'ai-recrut',
  'neural-recruit',
  'med-connect',
  'datasci-os',
  'scholarly-erp',
  'github.com/elmastresor',
  'github.com/elm-as/ghost-shard',
];

export const LEGACY_PUBLIC_ASSETS = [
  'ai-recruit-logo.png',
  'DA-1.png',
  'DA-2.png',
  'Nouvelle DA.png',
  'elmas-dev.png',
  'brandingElmas.png',
];

export const SECRET_PATTERNS = [
  { name: 'GEMINI_API_KEY', regex: /GEMINI_API_KEY/ },
  { name: 'github_classic_pat', regex: /ghp_[A-Za-z0-9_]{6,}/ },
  { name: 'github_fine_pat', regex: /github_pat_[A-Za-z0-9_]{3,}/ },
  { name: 'google_api_key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
];

export const ASSET_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.woff2',
];

export const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];

export const EDGE_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

export function buildDefaultOptions(repoRoot) {
  return {
    selfTest: false,
    tiers: [1, 2, 3, 4],
    serverMode: 'preview',
    baseUrl: null,
    browserPreference: 'auto',
    skipBuild: false,
    specFilter: null,
    repoRoot,
    screenshotsDir: path.join(repoRoot, 'tests', 'e2e', 'artifacts', 'screenshots'),
    jsonReportPath: path.join(repoRoot, 'tests', 'e2e', 'artifacts', 'e2e-report.json'),
  };
}
