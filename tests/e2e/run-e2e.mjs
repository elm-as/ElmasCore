import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDefaultOptions } from './config/suite-config.mjs';
import { startViteServer } from './runtime/vite-server.mjs';
import { launchHeadlessBrowser } from './runtime/browser-launcher.mjs';
import { connectCdpClient } from './runtime/cdp-client.mjs';
import { createPageDriver } from './runtime/page-driver.mjs';
import { createTelemetryCollector } from './runtime/telemetry-collector.mjs';
import { createCheckRunner } from './assertions/check-runner.mjs';
import { printConsoleSummary, writeJsonReport } from './runtime/report-writer.mjs';
import { runSelfTest } from './self-test.mjs';
import { runTier1ShellWindows } from './specs/tier1-shell-windows.mjs';
import { runTier1CatalogGithub } from './specs/tier1-catalog-github.mjs';
import { runTier1AppsAdmin } from './specs/tier1-apps-admin.mjs';
import { runTier2Boundaries } from './specs/tier2-boundaries.mjs';
import { runTier3Combinations } from './specs/tier3-combinations.mjs';
import { runTier4Acceptance } from './specs/tier4-acceptance.mjs';

function parseTiersArg(raw) {
  if (!raw || raw === 'all') return [1, 2, 3, 4];
  return raw
    .split(',')
    .map((n) => Number.parseInt(n.trim(), 10))
    .filter((n) => [1, 2, 3, 4].includes(n));
}

function parseCliArgs(argv, repoRoot) {
  const opts = buildDefaultOptions(repoRoot);
  for (const arg of argv) {
    if (arg === '--self-test' || arg === '--dry-run') opts.selfTest = true;
    else if (arg === '--skip-build') opts.skipBuild = true;
    else if (arg.startsWith('--tier=')) opts.tiers = parseTiersArg(arg.slice('--tier='.length));
    else if (arg.startsWith('--server=')) opts.serverMode = arg.slice('--server='.length);
    else if (arg.startsWith('--base-url=')) opts.baseUrl = arg.slice('--base-url='.length).replace(/\/$/, '');
    else if (arg.startsWith('--browser=')) opts.browserPreference = arg.slice('--browser='.length);
    else if (arg.startsWith('--screenshots-dir=')) opts.screenshotsDir = path.resolve(repoRoot, arg.slice('--screenshots-dir='.length));
    else if (arg.startsWith('--json-report=')) opts.jsonReportPath = path.resolve(repoRoot, arg.slice('--json-report='.length));
    else if (arg.startsWith('--spec-filter=')) opts.specFilter = arg.slice('--spec-filter='.length);
    else throw new Error(`Unknown CLI flag: ${arg}`);
  }
  return opts;
}

async function executeSelectedTiers(ctx, tiers) {
  if (tiers.includes(1)) {
    console.log('\n[Tier 1] Shell, Windows, Catalog, GitHub, Apps & SysAdmin');
    await runTier1ShellWindows(ctx);
    await runTier1CatalogGithub(ctx);
    await runTier1AppsAdmin(ctx);
  }
  if (tiers.includes(2)) {
    console.log('\n[Tier 2] Viewports, Bounds, Z-Index, Search & Network Boundaries');
    await runTier2Boundaries(ctx);
  }
  if (tiers.includes(3)) {
    console.log('\n[Tier 3] Deep-Link Routes & Cross-Feature Combinations');
    await runTier3Combinations(ctx);
  }
  if (tiers.includes(4)) {
    console.log('\n[Tier 4] Runtime, Exclusions, Secrets, ELMAS.md & Screenshots');
    await runTier4Acceptance(ctx);
  }
}

async function runLiveSuite(options) {
  const cleanupState = { server: null, browser: null, cdp: null, telemetry: null };
  const handleSignal = async (sig) => {
    console.error(`\nReceived ${sig}, cleaning up processes...`);
    if (cleanupState.telemetry) cleanupState.telemetry.dispose();
    if (cleanupState.browser) await cleanupState.browser.cleanup(cleanupState.cdp);
    if (cleanupState.server) await cleanupState.server.stop();
    process.exit(1);
  };
  process.once('SIGINT', () => handleSignal('SIGINT'));
  process.once('SIGTERM', () => handleSignal('SIGTERM'));

  try {
    let baseUrl = options.baseUrl;
    if (!baseUrl) {
      cleanupState.server = await startViteServer({ repoRoot: options.repoRoot, mode: options.serverMode });
      baseUrl = cleanupState.server.baseUrl;
    }
    cleanupState.browser = await launchHeadlessBrowser({ browserPreference: options.browserPreference });
    cleanupState.cdp = await connectCdpClient(cleanupState.browser.wsEndpoint);
    const { sessionId } = await cleanupState.cdp.createSession();
    const page = createPageDriver({ cdp: cleanupState.cdp, sessionId, baseUrl });
    await page.enableDomains();

    cleanupState.telemetry = createTelemetryCollector({ cdp: cleanupState.cdp, sessionId, baseUrl });
    const runner = createCheckRunner({ specFilter: options.specFilter });
    await executeSelectedTiers({ page, telemetry: cleanupState.telemetry, runner, options }, options.tiers);

    const report = {
      timestamp: new Date().toISOString(),
      serverMode: options.baseUrl ? 'external' : options.serverMode,
      baseUrl,
      browserName: cleanupState.browser.browserName,
      reportPath: options.jsonReportPath,
      ...runner.buildSummary(),
    };
    writeJsonReport(options.jsonReportPath, report);
    printConsoleSummary(report);
    return report.summary.failed === 0 ? 0 : 1;
  } finally {
    if (cleanupState.telemetry) cleanupState.telemetry.dispose();
    if (cleanupState.browser) await cleanupState.browser.cleanup(cleanupState.cdp);
    if (cleanupState.server) await cleanupState.server.stop();
  }
}

async function main() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(__dirname, '..', '..');
  const options = parseCliArgs(process.argv.slice(2), repoRoot);
  if (options.selfTest) {
    await runSelfTest(options);
    process.exit(0);
  }
  const exitCode = await runLiveSuite(options);
  process.exit(exitCode);
}

main().catch((err) => {
  console.error('E2E runner fatal error:', err instanceof Error ? err.stack || err.message : String(err));
  process.exit(1);
});
