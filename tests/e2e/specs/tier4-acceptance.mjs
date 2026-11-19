import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { RETIRED_SLUGS_AND_TERMS, VIEWPORTS } from '../config/suite-config.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { clickWindowControl, hoverDockApp, measureShellGeometry } from '../runtime/dom-queries.mjs';
import { bootFreshRoute, closeAllOpenWindows, ensureAppOpen } from '../runtime/app-actions.mjs';
import { inspectBrandAssetsOnDisk, inspectDomImages, inspectTabularNums } from '../assertions/visual-telemetry.mjs';
import {
  auditSrcCharter,
  scanDistBundle,
  scanExclusionsAndSql,
  scanLegacyPublicAssets,
  scanSecretsInRepo,
} from '../assertions/charter-security.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function runNpmScript(repoRoot, scriptName) {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  execFileSync(npmCmd, ['run', scriptName], {
    cwd: repoRoot,
    stdio: 'pipe',
    shell: process.platform === 'win32',
  });
}

async function captureAndRegister(ctx, filename) {
  const fullPath = path.join(ctx.options.screenshotsDir, filename);
  await ctx.page.captureScreenshot(fullPath);
  ctx.runner.addScreenshot({ name: filename, path: fullPath });
  return fullPath;
}

export async function runTier4Acceptance(ctx) {
  const { page, telemetry, runner, options } = ctx;
  const tier = 4;

  await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);

  await runner.runCheck({ id: 'T4-RUNTIME-01', tier, description: 'Zero uncaught pageerrors and console.error messages' }, async () => {
    const { consoleErrors, pageErrors } = telemetry.state;
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.map((e) => e.text).join(' | ')}`);
    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.map((e) => e.text).join(' | ')}`);
  });

  await runner.runCheck({ id: 'T4-RUNTIME-02', tier, description: 'All visible <img> elements load with naturalWidth > 0' }, async () => {
    const imgs = await inspectDomImages(page);
    assert(imgs.broken.length === 0, `Broken DOM images: ${JSON.stringify(imgs.broken)}`);
  });

  await runner.runCheck({ id: 'T4-RUNTIME-03', tier, description: 'Zero 404 or SPA-fallback MIME-spoofed local assets' }, async () => {
    const failures = telemetry.state.assetFailures;
    assert(failures.length === 0, `Asset failures: ${failures.map((f) => `${f.url} (${f.reason})`).join(' | ')}`);
  });

  await runner.runCheck({ id: 'T4-UI-01', tier, description: 'Numeric telemetry and counters enforce tabular-nums' }, async () => {
    const res = await inspectTabularNums(page);
    assert(res.count > 0 && res.invalid.length === 0, `Invalid tabular-nums: ${JSON.stringify(res.invalid)}`);
  });

  await runner.runCheck({ id: 'T4-UI-02', tier, description: 'Brand & aesthetic metadata aligned to obsidian + burnt coral' }, async () => {
    const res = inspectBrandAssetsOnDisk(options.repoRoot);
    assert(res.ok, res.issues.join(' | '));
  });

  await runner.runCheck({ id: 'T4-CAT-01', tier, description: 'Rendered UI and src/ exclude retired slugs and NetGuard/AI Recrut' }, async () => {
    const uiHits = await page.evaluateFn((terms) => {
      const txt = document.body.innerText.toLowerCase();
      return terms.filter((t) => txt.includes(t.toLowerCase()));
    }, RETIRED_SLUGS_AND_TERMS);
    const codeHits = scanExclusionsAndSql(options.repoRoot);
    const all = [...uiHits.map((t) => `UI:${t}`), ...codeHits];
    assert(all.length === 0, all.join(' | '));
  });

  await runner.runCheck({ id: 'T4-CAT-02', tier, description: 'supabase_migration.sql includes cleanup DELETEs and curated seed' }, async () => {
    const issues = scanExclusionsAndSql(options.repoRoot).filter((m) => m.startsWith('supabase_migration.sql'));
    assert(issues.length === 0, issues.join(' | '));
  });

  await runner.runCheck({ id: 'T4-CAT-03', tier, description: 'public/ and dist/ purge legacy fake DA PNGs and ai-recruit-logo.png' }, async () => {
    const issues = scanLegacyPublicAssets(options.repoRoot);
    assert(issues.length === 0, issues.join(' | '));
  });

  await runner.runCheck({ id: 'T4-SEC-01', tier, description: 'Source, vite.config.ts, and scripts/ contain zero exposed secrets' }, async () => {
    const findings = scanSecretsInRepo(options.repoRoot);
    assert(findings.length === 0, findings.join(' | '));
  });

  await runner.runCheck({ id: 'T4-SEC-02', tier, description: 'Built dist/ bundle contains zero secrets or retired placeholder slugs' }, async () => {
    const findings = scanDistBundle(options.repoRoot);
    assert(findings.length === 0, findings.join(' | '));
  });

  await runner.runCheck({ id: 'T4-CHARTER-01', tier, description: 'All src/ (.ts/.tsx/.css) files obey ELMAS.md <=350 line limit' }, async () => {
    const audit = auditSrcCharter(options.repoRoot);
    const lineViolations = audit.issues.filter((msg) => msg.includes('Exceeds 350 lines'));
    assert(lineViolations.length === 0, lineViolations.join(' | '));
  });

  await runner.runCheck({ id: 'T4-CHARTER-02', tier, description: 'src/domains/ layout and explicit error handling comply with ELMAS.md' }, async () => {
    const audit = auditSrcCharter(options.repoRoot);
    const structural = audit.issues.filter((msg) => !msg.includes('Exceeds 350 lines'));
    assert(structural.length === 0, structural.join(' | '));
  });

  if (options.skipBuild) {
    runner.skipCheck({ id: 'T4-CHARTER-03', tier, description: 'npm run lint and npm run build' }, 'Skipped via --skip-build');
  } else {
    await runner.runCheck({ id: 'T4-CHARTER-03', tier, description: 'npm run lint and npm run build exit 0' }, async () => {
      runNpmScript(options.repoRoot, 'lint');
      runNpmScript(options.repoRoot, 'build');
    });
  }

  await runner.runCheck({ id: 'T4-SHOT-01', tier, description: 'Capture desktop-finder-open-1280x720.png' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopTight);
    await captureAndRegister(ctx, 'desktop-finder-open-1280x720.png');
  });

  await runner.runCheck({ id: 'T4-SHOT-02', tier, description: 'Capture desktop-finder-dragged-1280x720.png' }, async () => {
    const win = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    if (win && win.titlebarRect) {
      const sx = win.titlebarRect.left + win.titlebarRect.width / 2;
      const sy = Math.max(32, win.titlebarRect.top + win.titlebarRect.height / 2);
      await page.dragPoints({ x: sx, y: sy }, { x: sx - 120, y: sy - 200 });
    }
    await captureAndRegister(ctx, 'desktop-finder-dragged-1280x720.png');
  });

  await runner.runCheck({ id: 'T4-SHOT-03', tier, description: 'Capture desktop-finder-maximized-1280x720.png' }, async () => {
    await ensureAppOpen(page, 'projects');
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(260);
    await captureAndRegister(ctx, 'desktop-finder-maximized-1280x720.png');
  });

  await runner.runCheck({ id: 'T4-SHOT-04', tier, description: 'Capture desktop-multiwindow-dock-hover-1366x768.png' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await ensureAppOpen(page, 'team');
    await ensureAppOpen(page, 'terminal');
    await hoverDockApp(page, 'ghost-shard');
    await sleep(220);
    await captureAndRegister(ctx, 'desktop-multiwindow-dock-hover-1366x768.png');
  });

  await runner.runCheck({ id: 'T4-SHOT-05', tier, description: 'Capture desktop-1920x1080.png' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopFhd);
    await captureAndRegister(ctx, 'desktop-1920x1080.png');
  });

  await runner.runCheck({ id: 'T4-SHOT-06', tier, description: 'Capture mobile-finder-and-bureau-390x844.png' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.mobile);
    await captureAndRegister(ctx, 'mobile-finder-open-390x844.png');
    await clickWindowControl(page, 'projects', 'bureau');
    await sleep(300);
    await captureAndRegister(ctx, 'mobile-finder-and-bureau-390x844.png');
    await closeAllOpenWindows(page);
  });
}
