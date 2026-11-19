import { VIEWPORTS } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { clickDockApp, clickSelector, clickWindowControl, fillReactInput, measureShellGeometry } from '../runtime/dom-queries.mjs';
import { bootFreshRoute, clickButtonContaining, clickInsideWindow, closeAllOpenWindows, ensureAppOpen, getWindowText } from '../runtime/app-actions.mjs';
import { evaluateWindowBounds } from '../assertions/geometry-bounds.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function verifyRouteOpensApp(ctx, routePath, expectedApp) {
  const { page } = ctx;
  await page.navigate(routePath);
  const geo = await measureShellGeometry(page);
  const win = geo.windows.find((w) => w.appId === expectedApp && !w.isMinimized);
  assert(win && win.isActive, `Route ${routePath} did not open/focus "${expectedApp}"`);
  const bounds = evaluateWindowBounds({ win, menuBarRect: geo.menuBar.rect, dockRect: geo.dock.rect, viewport: geo.viewport });
  assert(bounds.ok, `Route ${routePath} bounds violated: ${bounds.violations.join(' | ')}`);
}

export async function runTier3Combinations(ctx) {
  const { page, runner } = ctx;
  const tier = 3;

  await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);

  await runner.runCheck({ id: 'T3-ROUTE-01', tier, description: 'Deep-links /projects and /projects/:id open and focus Finder' }, async () => {
    await verifyRouteOpensApp(ctx, '/projects', 'projects');
    await verifyRouteOpensApp(ctx, '/projects/openstats', 'projects');
  });

  await runner.runCheck({ id: 'T3-ROUTE-02', tier, description: 'Deep-links /team and /join open Team window' }, async () => {
    await verifyRouteOpensApp(ctx, '/team', 'team');
    await verifyRouteOpensApp(ctx, '/join', 'team');
  });

  await runner.runCheck({ id: 'T3-ROUTE-03', tier, description: 'Deep-links /labs and /labs/ghost-shard open R&D Labs' }, async () => {
    await verifyRouteOpensApp(ctx, '/labs', 'ghost-shard');
    await verifyRouteOpensApp(ctx, '/labs/ghost-shard', 'ghost-shard');
  });

  await runner.runCheck({ id: 'T3-ROUTE-04', tier, description: 'Deep-link /terminal opens Dayana Shell with neofetch' }, async () => {
    await verifyRouteOpensApp(ctx, '/terminal', 'terminal');
    const txt = await getWindowText(page, 'terminal');
    assert(txt.includes('DayanaOS'), 'Terminal missing neofetch on /terminal boot');
  });

  await runner.runCheck({ id: 'T3-ROUTE-05', tier, description: 'Deep-links /admin and /sys-portal-admin open SysAdmin Command Center' }, async () => {
    await verifyRouteOpensApp(ctx, '/admin', 'admin');
    const txt = await getWindowText(page, 'admin');
    assert(txt.includes('ROOT ACCESS'), 'Admin missing ROOT ACCESS on /admin boot');
    await verifyRouteOpensApp(ctx, '/sys-portal-admin', 'admin');
  });

  await runner.runCheck({ id: 'T3-ROUTE-06', tier, description: 'Deep-links /skills, /about, and /contact open Engines and Notes' }, async () => {
    await verifyRouteOpensApp(ctx, '/skills', 'engines');
    await verifyRouteOpensApp(ctx, '/about', 'engines');
    await verifyRouteOpensApp(ctx, '/contact', 'notes');
  });

  await runner.runCheck({ id: 'T3-COMBO-01', tier, description: 'Multi-window cascade + Dock toggle + MenuBar quick-switch consistency' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await clickDockApp(page, 'team');
    await sleep(200);
    await clickDockApp(page, 'terminal');
    await sleep(200);
    await clickDockApp(page, 'notes');
    await sleep(200);
    await clickDockApp(page, 'terminal');
    await sleep(200);
    await clickDockApp(page, 'terminal');
    await sleep(260);
    await clickButtonContaining(page, 'Équipe');
    const geo = await measureShellGeometry(page);
    const term = geo.windows.find((w) => w.appId === 'terminal');
    const team = geo.windows.find((w) => w.appId === 'team');
    assert((!term || term.isMinimized) && team && team.isActive && !team.isMinimized, 'Cascade + Dock + MenuBar focus state inconsistent');
  });

  await runner.runCheck({ id: 'T3-COMBO-02', tier, description: 'Terminal -> Window launcher -> Finder -> Labs Shamir chain' }, async () => {
    await closeAllOpenWindows(page);
    await ensureAppOpen(page, 'terminal');
    await fillReactInput(page, 'input[placeholder*="help, projects"]', 'projects');
    await page.pressKey('Enter');
    await sleep(240);
    await ensureAppOpen(page, 'terminal');
    await fillReactInput(page, 'input[placeholder*="help, projects"]', 'labs');
    await page.pressKey('Enter');
    await sleep(240);
    await clickInsideWindow(page, 'ghost-shard', 'Fragmenter');
    await clickInsideWindow(page, 'ghost-shard', 'Tester la reconstruction Quorum');
    const labsTxt = await getWindowText(page, 'ghost-shard');
    assert(labsTxt.includes('Quorum validé (2/3)'), 'Cross-app Terminal -> Labs chain failed');
  });

  await runner.runCheck({ id: 'T3-COMBO-03', tier, description: 'Mobile 390x844 Bureau minimize -> shortcut launch -> Dock switch flow' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.mobile);
    await clickWindowControl(page, 'projects', 'bureau');
    await sleep(320);
    await clickButtonContaining(page, 'Terminal');
    await sleep(260);
    const termGeo = await measureShellGeometry(page);
    assert(termGeo.windows.some((w) => w.appId === 'terminal' && !w.isMinimized), 'Mobile Terminal shortcut failed after Bureau minimize');
    await clickWindowControl(page, 'terminal', 'bureau');
    await sleep(300);
    await clickDockApp(page, 'team');
    await sleep(260);
    const teamGeo = await measureShellGeometry(page);
    assert(teamGeo.windows.some((w) => w.appId === 'team' && !w.isMinimized), 'Mobile Dock team switch failed');
  });

  await runner.runCheck({ id: 'T3-COMBO-04', tier, description: 'SysAdmin RBAC role persists across window close and MenuBar reopen' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await ensureAppOpen(page, 'admin');
    await clickInsideWindow(page, 'admin', 'Éditeur Technique');
    await clickWindowControl(page, 'admin', 'close');
    await sleep(200);
    await clickSelector(page, SELECTOR_CONTRACT.sysAdminMenuBtn);
    await sleep(220);
    const txt = await getWindowText(page, 'admin');
    assert(txt.includes('WRITE-ONLY'), 'Admin RBAC role did not persist across close/reopen');
  });

  await runner.runCheck({ id: 'T3-COMBO-05', tier, description: 'Lock/Unlock retains maximized, floating, and minimized window states' }, async () => {
    await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);
    await ensureAppOpen(page, 'projects');
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(220);
    await ensureAppOpen(page, 'terminal');
    await ensureAppOpen(page, 'notes');
    await clickWindowControl(page, 'notes', 'minimize');
    await sleep(260);
    await clickButtonContaining(page, 'DayanaOS');
    await clickButtonContaining(page, 'Verrouiller la station');
    await sleep(250);
    await page.clickPoint(VIEWPORTS.desktopLaptop.width / 2, VIEWPORTS.desktopLaptop.height / 2);
    await sleep(300);
    const geo = await measureShellGeometry(page);
    const notes = geo.windows.find((w) => w.appId === 'notes');
    const term = geo.windows.find((w) => w.appId === 'terminal');
    const proj = geo.windows.find((w) => w.appId === 'projects');
    assert(proj && !proj.isMinimized && term && !term.isMinimized && (!notes || notes.isMinimized), 'Window states altered by Lock/Unlock');
  });
}
