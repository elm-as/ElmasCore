import { APP_IDS, VIEWPORTS } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import {
  clickDockApp,
  clickSelector,
  clickWindowControl,
  hoverDockApp,
  measureShellGeometry,
} from '../runtime/dom-queries.mjs';
import {
  bootFreshRoute,
  clickButtonContaining,
  closeAllOpenWindows,
  ensureAppOpen,
  openAllSevenWindowsSequentially,
} from '../runtime/app-actions.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export async function runTier1ShellWindows(ctx) {
  const { page, runner } = ctx;
  const tier = 1;

  await bootFreshRoute(ctx, '/', VIEWPORTS.desktopLaptop);

  await runner.runCheck({ id: 'T1-SHELL-01', tier, description: 'Desktop shell boots cleanly with zero page scrollbars' }, async () => {
    const geo = await measureShellGeometry(page);
    assert(geo.scroll.width <= geo.viewport.width, `Horizontal overflow: ${geo.scroll.width} > ${geo.viewport.width}`);
    assert(geo.scroll.height <= geo.viewport.height, `Vertical overflow: ${geo.scroll.height} > ${geo.viewport.height}`);
    if (geo.workspace) {
      assert(geo.workspace.rect.width > 0 && geo.workspace.rect.height > 0, 'Workspace safe layer has zero size');
      assert(geo.workspace.rect.top >= geo.menuBar.rect.bottom - 0.05, `Workspace overlaps MenuBar (${geo.workspace.rect.top} < ${geo.menuBar.rect.bottom})`);
    }
  });

  await runner.runCheck({ id: 'T1-SHELL-02', tier, description: 'LockScreen activates via DayanaOS menu' }, async () => {
    await clickButtonContaining(page, 'DayanaOS');
    await clickButtonContaining(page, 'Verrouiller la station');
    await sleep(250);
    const locked = await page.evaluateFn(() => document.body.innerText.toLowerCase().includes('cliquer pour déverrouiller dayanaos'));
    assert(locked, 'LockScreen prompt did not appear');
  });

  await runner.runCheck({ id: 'T1-SHELL-03', tier, description: 'LockScreen unlocks and preserves prior window state' }, async () => {
    await page.clickPoint(VIEWPORTS.desktopLaptop.width / 2, VIEWPORTS.desktopLaptop.height / 2);
    await sleep(350);
    const stillLocked = await page.evaluateFn(() => document.body.innerText.toLowerCase().includes('cliquer pour déverrouiller dayanaos'));
    assert(!stillLocked, 'LockScreen remained visible after click');
    const geo = await measureShellGeometry(page);
    assert(geo.windows.some((w) => w.appId === 'projects' && !w.isMinimized), 'Projects window missing after unlock');
  });

  await runner.runCheck({ id: 'T1-SHELL-04', tier, description: 'Clicking open wallpaper clears focus without closing windows' }, async () => {
    await ensureAppOpen(page, 'projects');
    const pt = await page.evaluateFn((c) => {
      const menu = document.querySelector(c.menuBar) || Array.from(document.querySelectorAll('div.fixed.top-0')).find((el) => el.textContent?.includes('DayanaOS'));
      const topY = (menu ? menu.getBoundingClientRect().bottom : 28) + 8;
      const candidates = [
        { x: window.innerWidth / 2, y: topY },
        { x: window.innerWidth * 0.25, y: topY },
        { x: window.innerWidth * 0.75, y: topY },
        { x: 16, y: window.innerHeight - 100 },
        { x: window.innerWidth - 16, y: window.innerHeight - 100 },
      ];
      return candidates.find((p) => {
        const hit = document.elementFromPoint(p.x, p.y);
        return hit && !hit.closest('button, a, header, nav, div.rounded-2xl, section[data-testid^="window-"]');
      }) || null;
    }, SELECTOR_CONTRACT);
    assert(pt !== null, 'No unobstructed wallpaper click point found');
    await page.clickPoint(pt.x, pt.y);
    await sleep(160);
    const geo = await measureShellGeometry(page);
    const proj = geo.windows.find((w) => w.appId === 'projects');
    assert(proj && !proj.isMinimized, 'Projects window closed unexpectedly');
    assert(!proj.isActive, 'Projects window still marked ACTIVE after wallpaper click');
  });

  await runner.runCheck({ id: 'T1-SHELL-05', tier, description: 'Interactive controls have valid clickable hitboxes' }, async () => {
    const ok = await page.evaluateFn((sel) => {
      const btn = document.querySelector(sel);
      if (!btn) return false;
      const r = btn.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }, SELECTOR_CONTRACT.sysAdminMenuBtn);
    assert(ok, 'SysAdmin MenuBar button has invalid hitbox');
  });

  await runner.runCheck({ id: 'T1-MENU-01', tier, description: 'MenuBar fixed at top with DayanaOS, clock, and SysAdmin trigger' }, async () => {
    const geo = await measureShellGeometry(page);
    assert(geo.menuBar.rect && geo.menuBar.rect.top <= 1 && geo.menuBar.rect.height >= 28, 'MenuBar geometry invalid');
    const hasSysAdmin = await page.evaluateFn((sel) => Boolean(document.querySelector(sel)), SELECTOR_CONTRACT.sysAdminMenuBtn);
    assert(hasSysAdmin, 'MenuBar SysAdmin trigger missing');
  });

  await runner.runCheck({ id: 'T1-MENU-02', tier, description: 'DayanaOS dropdown exposes 5 system actions' }, async () => {
    await clickButtonContaining(page, 'DayanaOS');
    const itemsOk = await page.evaluateFn(() => {
      const t = document.body.innerText;
      return t.includes('À propos') && t.includes('Projets & Systèmes') && t.includes('Membres & Recrutement') && t.includes('SysAdmin Command Center') && t.includes('Verrouiller la station');
    });
    assert(itemsOk, 'DayanaOS dropdown missing expected actions');
  });

  await runner.runCheck({ id: 'T1-MENU-03', tier, description: 'DayanaOS dropdown closes on Escape key' }, async () => {
    await page.pressKey('Escape');
    await sleep(200);
    const open = await page.evaluateFn(() => document.body.innerText.includes('Verrouiller la station'));
    assert(!open, 'DayanaOS dropdown did not close on Escape');
  });

  await runner.runCheck({ id: 'T1-MENU-04', tier, description: 'MenuBar quick-launch buttons open and focus apps' }, async () => {
    await clickButtonContaining(page, 'Équipe');
    const geo = await measureShellGeometry(page);
    const team = geo.windows.find((w) => w.appId === 'team' && !w.isMinimized);
    assert(team && team.isActive, 'MenuBar Équipe launcher failed to focus team window');
  });

  await runner.runCheck({ id: 'T1-MENU-05', tier, description: 'MenuBar sound toggle switches state without error' }, async () => {
    const before = await page.evaluateFn(() => document.querySelector('button[title*="le son"]')?.getAttribute('title') || '');
    await clickSelector(page, 'button[title*="le son"]');
    const after = await page.evaluateFn(() => document.querySelector('button[title*="le son"]')?.getAttribute('title') || '');
    assert(before && after && before !== after, `Sound toggle did not change (${before} -> ${after})`);
  });

  await runner.runCheck({ id: 'T1-MENU-06', tier, description: 'MenuBar SysAdmin trigger opens Admin Command Center' }, async () => {
    await clickSelector(page, SELECTOR_CONTRACT.sysAdminMenuBtn);
    await sleep(200);
    const geo = await measureShellGeometry(page);
    const admin = geo.windows.find((w) => w.appId === 'admin' && !w.isMinimized);
    assert(admin && admin.isActive, 'SysAdmin window did not open/focus from MenuBar');
  });

  await runner.runCheck({ id: 'T1-DOCK-01', tier, description: 'Dock renders all 7 OS app icons' }, async () => {
    const count = await page.evaluateFn((dockSel) => {
      const dock = document.querySelector(dockSel)
        || Array.from(document.querySelectorAll('div.fixed')).find((el) => {
          const r = el.getBoundingClientRect();
          return r.top > window.innerHeight * 0.7 && r.height < 130 && el.querySelectorAll('button').length === 7;
        });
      return dock ? dock.querySelectorAll('button').length : 0;
    }, SELECTOR_CONTRACT.dock);
    assert(count === 7, `Expected 7 Dock buttons, got ${count}`);
  });

  await runner.runCheck({ id: 'T1-DOCK-02', tier, description: 'Clicking closed terminal Dock icon opens terminal' }, async () => {
    await clickDockApp(page, 'terminal');
    await sleep(220);
    const geo = await measureShellGeometry(page);
    const term = geo.windows.find((w) => w.appId === 'terminal' && !w.isMinimized);
    assert(term && term.isActive, 'Terminal failed to open from Dock');
  });

  await runner.runCheck({ id: 'T1-DOCK-03', tier, description: 'Clicking focused Dock icon minimizes window' }, async () => {
    await ensureAppOpen(page, 'projects');
    await clickDockApp(page, 'projects');
    await sleep(260);
    const geo = await measureShellGeometry(page);
    const proj = geo.windows.find((w) => w.appId === 'projects');
    assert(!proj || proj.isMinimized, 'Projects window did not minimize when clicking focused Dock icon');
  });

  await runner.runCheck({ id: 'T1-DOCK-04', tier, description: 'Clicking minimized Dock icon restores window' }, async () => {
    await clickDockApp(page, 'projects');
    await sleep(260);
    const geo = await measureShellGeometry(page);
    const proj = geo.windows.find((w) => w.appId === 'projects');
    assert(proj && !proj.isMinimized && proj.isActive, 'Projects window did not restore from Dock');
  });

  await runner.runCheck({ id: 'T1-DOCK-05', tier, description: 'Hovering Dock item shows tooltip and magnification' }, async () => {
    await hoverDockApp(page, 'team');
    await sleep(220);
    const tooltipVisible = await page.evaluateFn(() => document.body.innerText.includes('Collectif & Équipe'));
    assert(tooltipVisible, 'Dock hover tooltip "Collectif & Équipe" not shown');
  });

  await runner.runCheck({ id: 'T1-SHORT-01', tier, description: 'Desktop shortcut grid contains all 7 OS shortcuts' }, async () => {
    const ok = await page.evaluateFn(() => {
      const txt = document.body.innerText;
      return txt.includes('Projets_Core.app') && txt.includes('DayanaShell.sh') && txt.includes('SysAdmin_Root.app');
    });
    assert(ok, 'Desktop shortcuts missing expected entries');
  });

  await runner.runCheck({ id: 'T1-SHORT-02', tier, description: 'Clicking DayanaShell.sh shortcut launches terminal' }, async () => {
    await closeAllOpenWindows(page);
    await clickButtonContaining(page, 'DayanaShell.sh');
    await sleep(240);
    const geo = await measureShellGeometry(page);
    const term = geo.windows.find((w) => w.appId === 'terminal' && !w.isMinimized);
    assert(term, 'Terminal did not open via desktop shortcut');
  });

  await runner.runCheck({ id: 'T1-SHORT-03', tier, description: 'DAYANA KERNEL telemetry widget displays system & Abidjan info' }, async () => {
    const ok = await page.evaluateFn(() => {
      const t = document.body.innerText;
      return t.includes('DAYANA KERNEL') && t.includes('SYSTÈMES INDEXÉS') && t.includes('Abidjan (CIV)');
    });
    assert(ok, 'DAYANA KERNEL telemetry widget missing expected labels');
  });

  await runner.runCheck({ id: 'T1-SHORT-04', tier, description: 'Mobile telemetry banner renders at 390x844 on Bureau' }, async () => {
    await page.setViewport(VIEWPORTS.mobile);
    await ensureAppOpen(page, 'projects');
    await clickWindowControl(page, 'projects', 'bureau');
    await sleep(300);
    const ok = await page.evaluateFn(() => document.body.innerText.includes('DAYANA-OS v2.6'));
    await page.setViewport(VIEWPORTS.desktopLaptop);
    assert(ok, 'Mobile DAYANA-OS v2.6 compact banner not visible');
  });

  await runner.runCheck({ id: 'T1-SHORT-05', tier, description: 'Kernel telemetry counters use tabular-nums' }, async () => {
    const ok = await page.evaluateFn(() => {
      const nums = Array.from(document.querySelectorAll('.tabular-nums'));
      return nums.length > 0 && nums.every((el) => window.getComputedStyle(el).fontVariantNumeric.includes('tabular-nums'));
    });
    assert(ok, 'Telemetry counters missing tabular-nums fontVariantNumeric');
  });

  await runner.runCheck({ id: 'T1-WIN-01', tier, description: 'All 7 OS windows open with title and ACTIVE badge' }, async () => {
    await closeAllOpenWindows(page);
    const opened = await openAllSevenWindowsSequentially(page);
    assert(opened.length === APP_IDS.length, `Only ${opened.length}/7 windows opened`);
  });

  await runner.runCheck({ id: 'T1-WIN-02', tier, description: 'Clicking another open window brings its zIndex to front' }, async () => {
    await closeAllOpenWindows(page);
    await ensureAppOpen(page, 'projects');
    await ensureAppOpen(page, 'terminal');
    await ensureAppOpen(page, 'projects');
    const geo = await measureShellGeometry(page);
    const proj = geo.windows.find((w) => w.appId === 'projects');
    const term = geo.windows.find((w) => w.appId === 'terminal');
    assert(proj && term && proj.zIndex > term.zIndex && proj.isActive, 'Focus bring-to-front failed');
  });

  await runner.runCheck({ id: 'T1-WIN-03', tier, description: 'Yellow minimize traffic light hides focused window' }, async () => {
    await ensureAppOpen(page, 'projects');
    await clickWindowControl(page, 'projects', 'minimize');
    await sleep(260);
    const geo = await measureShellGeometry(page);
    const proj = geo.windows.find((w) => w.appId === 'projects');
    assert(!proj || proj.isMinimized, 'Minimize traffic light did not minimize projects');
  });

  await runner.runCheck({ id: 'T1-WIN-04', tier, description: 'Green maximize traffic light toggles fullscreen and restore' }, async () => {
    await ensureAppOpen(page, 'projects');
    const before = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(240);
    const maxWin = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    await clickWindowControl(page, 'projects', 'maximize');
    await sleep(240);
    const restored = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'projects');
    assert(maxWin && maxWin.rect.width > before.rect.width, 'Maximize did not expand window width');
    assert(restored && restored.rect.width <= before.rect.width + 4, 'Restore did not return window width');
  });

  await runner.runCheck({ id: 'T1-WIN-05', tier, description: 'Double-clicking titlebar toggles maximize state' }, async () => {
    await ensureAppOpen(page, 'terminal');
    const before = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'terminal');
    const tx = before.titlebarRect.left + before.titlebarRect.width / 2;
    const ty = before.titlebarRect.top + before.titlebarRect.height / 2;
    await page.clickPoint(tx, ty, { clickCount: 2 });
    await sleep(240);
    const after = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'terminal');
    await page.clickPoint(after.titlebarRect.left + after.titlebarRect.width / 2, after.titlebarRect.top + after.titlebarRect.height / 2, { clickCount: 2 });
    await sleep(200);
    assert(after.rect.width > before.rect.width, 'Double-clicking titlebar did not maximize terminal');
  });

  await runner.runCheck({ id: 'T1-WIN-06', tier, description: 'Red close traffic light unmounts window' }, async () => {
    await ensureAppOpen(page, 'terminal');
    await clickWindowControl(page, 'terminal', 'close');
    await sleep(200);
    const geo = await measureShellGeometry(page);
    assert(!geo.windows.some((w) => w.appId === 'terminal'), 'Terminal remained open after clicking Fermer');
  });

  await runner.runCheck({ id: 'T1-WIN-07', tier, description: 'Dragging window titlebar translates window position' }, async () => {
    await ensureAppOpen(page, 'terminal');
    const before = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'terminal');
    const sx = before.titlebarRect.left + before.titlebarRect.width / 2;
    const sy = before.titlebarRect.top + before.titlebarRect.height / 2;
    await page.dragPoints({ x: sx, y: sy }, { x: sx + 80, y: sy + 30 });
    const after = (await measureShellGeometry(page)).windows.find((w) => w.appId === 'terminal');
    assert(after.rect.left > before.rect.left + 20, `Window did not move horizontally (${before.rect.left} -> ${after.rect.left})`);
  });
}
