import { APP_IDS, APP_TITLES } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';
import { sleep } from './page-driver.mjs';
import {
  clickDockApp,
  clickWindowControl,
  measureShellGeometry,
} from './dom-queries.mjs';

export async function bootFreshRoute(ctx, routePath, viewport) {
  const { page } = ctx;
  if (viewport) await page.setViewport(viewport);
  await page.navigate(routePath);
  await page.evaluateFn(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.navigate(routePath);
  await sleep(250);
}

export async function ensureAppOpen(page, appId) {
  const geo = await measureShellGeometry(page);
  const existing = geo.windows.find((w) => w.appId === appId);
  if (!existing || existing.isMinimized || !existing.isActive) {
    await clickDockApp(page, appId);
    await sleep(240);
  }
}

export async function closeAllOpenWindows(page) {
  const geo = await measureShellGeometry(page);
  const ordered = [...geo.windows].sort((a, b) => b.zIndex - a.zIndex);
  for (const win of ordered) {
    await clickWindowControl(page, win.appId, 'close');
    await sleep(120);
  }
}

export async function getWindowText(page, appId) {
  return page.evaluateFn((args) => {
    const contracted = document.querySelector(`${args.contract.windowPrefix}${args.appId}"]`);
    const titleHint = args.titles[args.appId];
    const frame = contracted || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
    return frame ? `${frame.textContent || ''}\n${frame.innerText || ''}` : '';
  }, { appId, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
}

export async function getWindowLinks(page, appId) {
  return page.evaluateFn((args) => {
    const contracted = document.querySelector(`${args.contract.windowPrefix}${args.appId}"]`);
    const titleHint = args.titles[args.appId];
    const frame = contracted || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
    if (!frame) return [];
    return Array.from(frame.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') || '');
  }, { appId, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
}

export async function clickInsideWindow(page, appId, matcherText) {
  const pt = await page.evaluateFn((args) => {
    const contracted = document.querySelector(`${args.contract.windowPrefix}${args.appId}"]`);
    const titleHint = args.titles[args.appId];
    const frame = contracted || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
    if (!frame) return null;
    const candidates = Array.from(frame.querySelectorAll('button, a')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const target = candidates.find((el) => el.textContent?.includes(args.text));
    if (!target) return null;
    const r = target.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, { appId, text: matcherText, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
  if (!pt) throw new Error(`Button "${matcherText}" not found inside window "${appId}"`);
  await page.clickPoint(pt.x, pt.y);
  await sleep(150);
}

export async function clickButtonContaining(page, text) {
  const pt = await page.evaluateFn((label) => {
    const visible = Array.from(document.querySelectorAll('button')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const btn = visible.find((el) => el.textContent?.includes(label));
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, text);
  if (!pt) throw new Error(`Button containing "${text}" not found`);
  await page.clickPoint(pt.x, pt.y);
  await sleep(160);
}

export async function openAllSevenWindowsSequentially(page) {
  const opened = [];
  for (const appId of APP_IDS) {
    await ensureAppOpen(page, appId);
    const geo = await measureShellGeometry(page);
    const win = geo.windows.find((w) => w.appId === appId && !w.isMinimized);
    if (!win) throw new Error(`Window "${appId}" did not open`);
    opened.push(win);
  }
  return opened;
}
