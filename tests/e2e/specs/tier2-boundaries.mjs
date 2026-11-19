import { APP_IDS, VIEWPORTS } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { clickWindowControl, fillInputInWindow, fillReactInput, measureShellGeometry } from '../runtime/dom-queries.mjs';
import { bootFreshRoute, clickButtonContaining, clickInsideWindow, closeAllOpenWindows, ensureAppOpen, getWindowText } from '../runtime/app-actions.mjs';
import { evaluateWindowBounds, evaluateZIndexCeiling, inspectFinderOcclusion } from '../assertions/geometry-bounds.mjs';

const REDUCED_HEIGHT_DESKTOP = { name: '1280x640', width: 1280, height: 640, isMobile: false };

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function assertAllOpenWindowsInBounds(page) {
  const geo = await measureShellGeometry(page);
  const errors = [];
  for (const win of geo.windows) {
    if (win.isMinimized) continue;
    const res = evaluateWindowBounds({ win, menuBarRect: geo.menuBar.rect, dockRect: geo.dock.rect, viewport: geo.viewport });
    errors.push(...res.violations);
  }
  if (errors.length > 0) throw new Error(errors.join(' | '));
}

async function verifyViewportAppsBounds(page, viewport, appList) {
  await page.setViewport(viewport);
  await closeAllOpenWindows(page);
  const errors = [];
  for (const appId of appList) {
    await ensureAppOpen(page, appId);
    const geo = await measureShellGeometry(page);
    const win = geo.windows.find((w) => w.appId === appId && !w.isMinimized);
    const res = evaluateWindowBounds({ win, menuBarRect: geo.menuBar.rect, dockRect: geo.dock.rect, viewport: geo.viewport });
    errors.push(...res.violations);
    await clickWindowControl(page, appId, 'close');
    await sleep(100);
  }
  if (errors.length > 0) throw new Error(`[${viewport.name}] ${errors.join(' | ')}`);
}

export async function runTier2Boundaries(ctx) {
  const { page, telemetry, runner } = ctx;
  const tier = 2;

  await bootFreshRoute(ctx, '/', VIEWPORTS.desktopFhd);

  await runner.runCheck({ id: 'T2-GEO-01', tier, description: 'All 7 windows stay inside safe workspace at 1920x1080' }, async () => {
    await verifyViewportAppsBounds(page, VIEWPORTS.desktopFhd, APP_IDS);
  });

  await runner.runCheck({ id: 'T2-GEO-02', tier, description: 'All 7 windows stay inside safe workspace at 1366x768' }, async () => {
    await verifyViewportAppsBounds(page, VIEWPORTS.desktopLaptop, APP_IDS);
  });

  await runner.runCheck({ id: 'T2-GEO-03', tier, description: 'All 7 windows & Finder REGISTRES/search unclipped at 1280x720 and 1280x640' }, async () => {
    await verifyViewportAppsBounds(page, VIEWPORTS.desktopTight, APP_IDS);
    await ensureAppOpen(page, 'projects');
    const occTight = await inspectFinderOcclusion(page);
    assert(occTight.ok, `[1280x720] ${occTight.reasons.join(' | ')}`);

    await verifyViewportAppsBounds(page, REDUCED_HEIGHT_DESKTOP, APP_IDS);
    await ensureAppOpen(page, 'projects');
    const occShort = await inspectFinderOcclusion(page);
    assert(occShort.ok, `[1280x640] ${occShort.reasons.join(' | ')}`);
  });

  await runner.runCheck({ id: 'T2-GEO-04', tier, description: 'Mobile 390x844 keeps all 7 windows inside safe area with Bureau minimize button' }, async () => {
    await verifyViewportAppsBounds(page, VIEWPORTS.mobile, APP_IDS);
    await ensureAppOpen(page, 'projects');
    const hasBureau = await page.evaluateFn(() => Array.from(document.querySelectorAll('button')).some((b) => b.textContent?.includes('Bureau')));
    assert(hasBureau, 'Mobile Bureau minimize button missing at 390x844');
  });

  await runner.runCheck({ id: 'T2-GEO-05', tier, description: 'Extreme upward drag (-400px) clamps below MenuBar at 1280x720 & 1366x768' }, async () => {
    for (const vp of [VIEWPORTS.desktopTight, VIEWPORTS.desktopLaptop]) {
      await page.setViewport(vp);
      await closeAllOpenWindows(page);
      await ensureAppOpen(page, 'projects');
      const win = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
      const sx = win.titlebarRect.left + win.titlebarRect.width / 2;
      const sy = Math.max(32, win.titlebarRect.top + win.titlebarRect.height / 2);
      await page.dragPoints({ x: sx, y: sy }, { x: sx, y: sy - 400 });
      await assertAllOpenWindowsInBounds(page);
    }
  });

  await runner.runCheck({ id: 'T2-GEO-06', tier, description: 'Extreme downward & horizontal drag clamps inside viewport & above Dock' }, async () => {
    await page.setViewport(VIEWPORTS.desktopTight);
    await closeAllOpenWindows(page);
    await ensureAppOpen(page, 'projects');
    const win = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    const sx = win.titlebarRect.left + win.titlebarRect.width / 2;
    const sy = Math.max(32, win.titlebarRect.top + win.titlebarRect.height / 2);
    await page.dragPoints({ x: sx, y: sy }, { x: sx + 800, y: sy + 600 });
    await assertAllOpenWindowsInBounds(page);
    const moved = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    const mx = moved.titlebarRect.left + moved.titlebarRect.width / 2;
    const my = Math.max(32, moved.titlebarRect.top + moved.titlebarRect.height / 2);
    await page.dragPoints({ x: mx, y: my }, { x: mx - 800, y: my });
    await assertAllOpenWindowsInBounds(page);
  });

  await runner.runCheck({ id: 'T2-GEO-07', tier, description: 'Maximize and restore keep Finder REGISTRES & search unclipped at 1280x720' }, async () => {
    await page.setViewport(VIEWPORTS.desktopTight);
    await ensureAppOpen(page, 'projects');
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(240);
    await assertAllOpenWindowsInBounds(page);
    const occ = await inspectFinderOcclusion(page);
    assert(occ.ok, `Maximized Finder occlusion: ${occ.reasons.join(' | ')}`);
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(240);
    await assertAllOpenWindowsInBounds(page);
  });

  await runner.runCheck({ id: 'T2-GEO-08', tier, description: 'Viewport resize from 1920x1080 -> 1280x720 -> 390x844 re-clamps open window' }, async () => {
    await page.setViewport(VIEWPORTS.desktopFhd);
    await ensureAppOpen(page, 'projects');
    await page.setViewport(VIEWPORTS.desktopTight);
    await sleep(250);
    await assertAllOpenWindowsInBounds(page);
    await page.setViewport(VIEWPORTS.mobile);
    await sleep(250);
    await assertAllOpenWindowsInBounds(page);
  });

  await runner.runCheck({ id: 'T2-STACK-01', tier, description: '26+ repeated focus clicks keep window zIndex below MenuBar and Dock' }, async () => {
    await page.setViewport(VIEWPORTS.desktopLaptop);
    await closeAllOpenWindows(page);
    await ensureAppOpen(page, 'projects');
    await ensureAppOpen(page, 'terminal');
    for (let i = 0; i < 28; i += 1) {
      const target = i % 2 === 0 ? 'projects' : 'terminal';
      await ensureAppOpen(page, target);
    }
    const geo = await measureShellGeometry(page);
    const res = evaluateZIndexCeiling({ windows: geo.windows, menuBarZ: geo.menuBar.zIndex, dockZ: geo.dock.zIndex });
    assert(res.ok, res.violations.join(' | '));
  });

  await runner.runCheck({ id: 'T2-STACK-02', tier, description: '15 repeated maximize toggles keep window zIndex below MenuBar' }, async () => {
    await ensureAppOpen(page, 'projects');
    for (let i = 0; i < 16; i += 1) {
      await clickWindowControl(page, 'projects', 'maximize');
      await sleep(80);
    }
    const geo = await measureShellGeometry(page);
    const res = evaluateZIndexCeiling({ windows: geo.windows, menuBarZ: geo.menuBar.zIndex, dockZ: geo.dock.zIndex });
    assert(res.ok, res.violations.join(' | '));
  });

  await runner.runCheck({ id: 'T2-STACK-03', tier, description: 'All 7 windows open simultaneously (28 focus ops) keep zIndex ceiling' }, async () => {
    for (let round = 0; round < 4; round += 1) {
      for (const appId of APP_IDS) await ensureAppOpen(page, appId);
    }
    const geo = await measureShellGeometry(page);
    const res = evaluateZIndexCeiling({ windows: geo.windows, menuBarZ: geo.menuBar.zIndex, dockZ: geo.dock.zIndex });
    assert(res.ok, res.violations.join(' | '));
  });

  await runner.runCheck({ id: 'T2-STACK-04', tier, description: 'MenuBar dropdown hit-tests cleanly over topmost window' }, async () => {
    await clickButtonContaining(page, 'DayanaOS');
    const hitOk = await page.evaluateFn(() => {
      const item = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.includes('SysAdmin Command Center'));
      if (!item) return false;
      const r = item.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return Boolean(hit && (item === hit || item.contains(hit)));
    });
    await page.pressKey('Escape');
    assert(hitOk, 'MenuBar dropdown occluded by topmost window');
  });

  await runner.runCheck({ id: 'T2-STACK-05', tier, description: 'LockScreen overlays MenuBar, Dock, and all windows' }, async () => {
    const alreadyOpen = await page.evaluateFn(() => document.body.innerText.includes('Verrouiller la station'));
    if (!alreadyOpen) await clickButtonContaining(page, 'DayanaOS');
    await clickButtonContaining(page, 'Verrouiller la station');
    await sleep(250);
    const lockOk = await page.evaluateFn(() => {
      const hit = document.elementFromPoint(window.innerWidth / 2, 14);
      return Boolean(hit && document.body.innerText.toLowerCase().includes('cliquer pour déverrouiller dayanaos'));
    });
    await page.clickPoint(VIEWPORTS.desktopLaptop.width / 2, VIEWPORTS.desktopLaptop.height / 2);
    await sleep(300);
    assert(lockOk, 'LockScreen failed to overlay desktop shell');
  });

  await runner.runCheck({ id: 'T2-FINDER-01', tier, description: 'Whitespace-only search treats query as empty' }, async () => {
    await bootFreshRoute(ctx, '/projects', VIEWPORTS.desktopLaptop);
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '   ');
    await sleep(120);
    const txt = await getWindowText(page, 'projects');
    assert(!txt.includes('Aucun système trouvé.'), 'Whitespace search hid all projects');
  });

  await runner.runCheck({ id: 'T2-FINDER-02', tier, description: 'Zero-match search displays empty state cleanly' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'zzzz_nonexistent_999');
    await sleep(120);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('Aucun système trouvé.'), 'Zero-match empty state not shown');
  });

  await runner.runCheck({ id: 'T2-FINDER-03', tier, description: 'Regex special chars in search do not throw runtime error' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '[.*+?^${}()|\\]');
    await sleep(120);
    assert(telemetry.state.pageErrors.length === 0, 'Regex metacharacters threw pageerror');
  });

  await runner.runCheck({ id: 'T2-FINDER-04', tier, description: 'Cross-filter mismatch shows empty state and clears cleanly' }, async () => {
    await clickInsideWindow(page, 'projects', 'R&D Labs');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'OpenStats');
    await sleep(120);
    const emptyTxt = await getWindowText(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    await clickInsideWindow(page, 'projects', 'Tous (');
    assert(emptyTxt.includes('Aucun système trouvé.'), 'Cross-filter mismatch did not yield empty state');
  });

  await runner.runCheck({ id: 'T2-FINDER-05', tier, description: 'Clearing search recovers project selection without blank inspector' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'zzzz_none');
    await sleep(100);
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    await sleep(140);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('Architecture & Spécifications'), 'Inspector remained blank after clearing search');
  });

  await runner.runCheck({ id: 'T2-NET-01', tier, description: 'Invalid route /does-not-exist-404 falls back cleanly to DayanaOS' }, async () => {
    await page.navigate('/does-not-exist-404');
    const geo = await measureShellGeometry(page);
    assert(geo.windows.some((w) => w.appId === 'projects' && !w.isMinimized), '404 fallback did not mount projects window');
  });

  await runner.runCheck({ id: 'T2-NET-02', tier, description: 'GitHub API 403 rate-limit triggers graceful local fallback' }, async () => {
    const beforeConsole = telemetry.state.consoleErrors.length;
    telemetry.setSuppressedPatterns(['403', 'github']);
    await telemetry.setFetchRules([{ pattern: '*api.github.com*', urlContains: 'api.github.com', status: 403, body: { message: 'rate limit' } }]);
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('OpenStats') && txt.includes('NerdsBattle'), 'GitHub 403 failed to render curated catalog fallback');
    assert(telemetry.state.pageErrors.length === 0 && telemetry.state.consoleErrors.length === beforeConsole, 'GitHub 403 triggered unexpected runtime/console errors');
  });

  await runner.runCheck({ id: 'T2-NET-03', tier, description: 'GitHub API 500 server error triggers graceful local fallback' }, async () => {
    const beforeConsole = telemetry.state.consoleErrors.length;
    telemetry.setSuppressedPatterns(['500', 'github']);
    await telemetry.setFetchRules([{ pattern: '*api.github.com*', urlContains: 'api.github.com', status: 500, body: { message: 'err' } }]);
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('OpenStats') && txt.includes('NerdsBattle'), 'GitHub 500 failed to render curated catalog fallback');
    assert(telemetry.state.pageErrors.length === 0 && telemetry.state.consoleErrors.length === beforeConsole, 'GitHub 500 triggered unexpected runtime/console errors');
  });

  await runner.runCheck({ id: 'T2-NET-04', tier, description: 'GitHub API offline abort falls back cleanly without uncaught exception' }, async () => {
    const beforeConsole = telemetry.state.consoleErrors.length;
    telemetry.setSuppressedPatterns(['api.github.com', 'Failed']);
    await telemetry.setFetchRules([{ pattern: '*api.github.com*', urlContains: 'api.github.com', action: 'abort' }]);
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('OpenStats') && txt.includes('NerdsBattle'), 'GitHub offline abort failed to render curated catalog fallback');
    assert(telemetry.state.pageErrors.length === 0 && telemetry.state.consoleErrors.length === beforeConsole, 'GitHub offline abort triggered unexpected runtime/console errors');
  });

  await runner.runCheck({ id: 'T2-NET-05', tier, description: 'Supabase offline abort boots curated fallback catalog without crash' }, async () => {
    telemetry.setSuppressedPatterns(['supabase.co', 'Failed']);
    await telemetry.setFetchRules([{ pattern: '*supabase.co*', urlContains: 'supabase.co', action: 'abort' }]);
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('Registres') && telemetry.state.pageErrors.length === 0, 'Supabase offline broke boot');
  });

  await runner.runCheck({ id: 'T2-NET-06', tier, description: 'Terminal whitespace input and empty Shamir secret handle boundaries safely' }, async () => {
    await ensureAppOpen(page, 'terminal');
    await fillInputInWindow(page, { appId: 'terminal', selector: 'input[placeholder*="help, projects"]', value: '   ' });
    await page.pressKey('Enter');
    await ensureAppOpen(page, 'ghost-shard');
    await fillInputInWindow(page, { appId: 'ghost-shard', selector: 'input[type="text"]', value: '' });
    await clickInsideWindow(page, 'ghost-shard', 'Fragmenter');
    assert(telemetry.state.pageErrors.length === 0, 'Empty Terminal/Shamir input threw error');
  });
}
