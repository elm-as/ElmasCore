import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP_IDS, DEEP_LINK_ROUTES, VIEWPORTS } from './config/suite-config.mjs';
import { discoverBrowserBinary } from './runtime/browser-launcher.mjs';
import { evaluateWindowBounds, evaluateZIndexCeiling } from './assertions/geometry-bounds.mjs';
import { checkFileCompliance, checkFunctionComplexity, findEmptyCatches, walkFiles } from './assertions/charter-security.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function checkE2eSyntaxAndCharter(e2eRoot) {
  const forbidden = ['utils', 'helpers', 'misc', 'common'];
  for (const name of forbidden) {
    assert(!fs.existsSync(path.join(e2eRoot, name)), `Forbidden folder tests/e2e/${name} exists`);
  }
  const files = walkFiles(e2eRoot, ['.mjs']);
  assert(files.length >= 15, `Expected >= 15 E2E modules, found ${files.length}`);
  const summary = [];
  for (const file of files) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    const check = checkFileCompliance(file, 350);
    assert(check.issues.length === 0, `${path.relative(e2eRoot, file)}: ${check.issues.join(' | ')}`);
    summary.push({ file: path.relative(e2eRoot, file), lines: check.lineCount });
  }
  return summary;
}

function runPureAssertionSelfChecks() {
  const passBounds = evaluateWindowBounds({
    win: { appId: 'projects', rect: { left: 40, top: 36, right: 960, bottom: 606 }, titlebarRect: { top: 36, height: 44 } },
    menuBarRect: { bottom: 28 },
    dockRect: { top: 628 },
    viewport: { width: 1280, height: 720 },
  });
  assert(passBounds.ok, `Expected valid window bounds to pass: ${passBounds.violations.join(', ')}`);

  const subpixelOverlap = evaluateWindowBounds({
    win: { appId: 'projects', rect: { left: 40, top: 27.5, right: 960, bottom: 606 }, titlebarRect: { top: 27.5, height: 44 } },
    menuBarRect: { bottom: 28 },
    dockRect: { top: 628 },
    viewport: { width: 1280, height: 720 },
  });
  assert(!subpixelOverlap.ok, 'Expected 0.5px overlap (top 27.5 < menuBar 28) to fail bounds check');

  const failZ = evaluateZIndexCeiling({
    windows: [{ appId: 'projects', isMinimized: false, zIndex: 42 }],
    menuBarZ: 40,
    dockZ: 90,
  });
  assert(!failZ.ok, 'Expected zIndex 42 >= 40 to fail ceiling check');

  const commentCatch = ['try { foo(); } catch (err) {', '  /* ignored */', '}'].join('\n');
  assert(findEmptyCatches(commentCatch).length === 1, 'Expected comment-only empty catch to be detected');

  const destructuredOk = 'export function ok({ a, b, c, d }: { a: number, b: number, c: number, d: number }) { return a + b; }';
  assert(checkFunctionComplexity(destructuredOk).length === 0, 'Expected 1-param destructured object not to false-positive');

  const arrowTooMany = ['const bad = (a', 'b', 'c', 'd) => a + b + c + d;'].join(', ');
  assert(checkFunctionComplexity(arrowTooMany).length === 1, 'Expected 4-param arrow function to be flagged');
}

export async function runSelfTest(options) {
  const e2eRoot = path.join(options.repoRoot, 'tests', 'e2e');
  const fileStats = checkE2eSyntaxAndCharter(e2eRoot);
  runPureAssertionSelfChecks();

  const browser = discoverBrowserBinary(options.browserPreference);
  assert(browser !== null, 'No Chrome or Edge executable found on this machine');
  assert(APP_IDS.length === 7, 'Expected 7 OS app IDs');
  assert(DEEP_LINK_ROUTES.length >= 11, 'Expected >= 11 deep-link routes');
  assert(Object.keys(VIEWPORTS).length === 4, 'Expected 4 viewports');

  console.log('\n=== E2E SELF-TEST PASSED ===');
  console.log(`Browser discovered: ${browser.name} (${browser.path})`);
  console.log(`Modules checked: ${fileStats.length} (all <= 350 lines, zero empty catch, valid syntax)`);
  for (const item of fileStats) {
    console.log(`  - ${item.file}: ${item.lines} lines`);
  }
  return { ok: true, browser, fileStats };
}
