import { APP_IDS, APP_TITLES } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';

export async function measureShellGeometry(page) {
  return page.evaluateFn((meta) => {
    const c = meta.contract;
    const toRect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const getZ = (el) => {
      if (!el) return 0;
      const raw = window.getComputedStyle(el).zIndex;
      if (!raw || raw === 'auto') return 0;
      const z = Number.parseInt(raw, 10);
      return Number.isNaN(z) ? 0 : z;
    };

    const menuBarEl = document.querySelector(c.menuBar)
      || Array.from(document.querySelectorAll('div.fixed.top-0')).find((el) => el.textContent?.includes('DayanaOS'))
      || null;
    const workspaceEl = document.querySelector(c.workspace) || null;
    const dockWrapper = document.querySelector(c.dock)
      || Array.from(document.querySelectorAll('div.fixed')).find((el) => {
        const r = el.getBoundingClientRect();
        return r.top > window.innerHeight * 0.7 && r.height < 130 && el.querySelectorAll('button').length === 7;
      })
      || null;
    const dockPill = dockWrapper && dockWrapper.getBoundingClientRect().width > window.innerWidth * 0.95 && dockWrapper.firstElementChild
      ? dockWrapper.firstElementChild
      : dockWrapper;

    const isMobile = window.innerWidth < 768;
    const windows = [];
    for (const appId of meta.appIds) {
      const contracted = document.querySelector(`${c.windowPrefix}${appId}"]`);
      const titleHint = meta.titles[appId];
      const fallback = contracted ? null : Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
      const root = contracted || fallback;
      if (!root) continue;
      const titlebar = root.querySelector(`${c.titlebarPrefix}${appId}"]`)
        || (root.firstElementChild?.classList.contains('h-11') ? root.firstElementChild : root.querySelector('.h-11'))
        || root.firstElementChild;
      const card = contracted && titlebar?.parentElement && titlebar.parentElement !== contracted && contracted.contains(titlebar.parentElement)
        ? titlebar.parentElement
        : root;
      const csCard = window.getComputedStyle(card);
      const stateAttr = root.getAttribute('data-window-state') || card.getAttribute('data-window-state');
      const isMinimized = stateAttr === 'minimized' || csCard.opacity === '0' || csCard.pointerEvents === 'none';
      const focusedAttr = root.getAttribute('data-focused') || card.getAttribute('data-focused');
      const zIndex = getZ(card) || getZ(card.parentElement) || getZ(root);
      const isActive = focusedAttr === 'true'
        ? !isMinimized
        : focusedAttr === 'false'
        ? false
        : Boolean(!isMinimized && titlebar && titlebar.textContent?.includes('ACTIVE'));
      windows.push({
        appId,
        isMinimized,
        isActive,
        hasExplicitFocusAttr: focusedAttr === 'true' || focusedAttr === 'false',
        isMaximized: root.getAttribute('data-maximized') === 'true' || card.getAttribute('data-maximized') === 'true',
        zIndex,
        rect: toRect(card),
        titlebarRect: toRect(titlebar),
      });
    }

    if (isMobile) {
      const openWins = windows.filter((w) => !w.isMinimized);
      const maxZ = openWins.reduce((acc, w) => Math.max(acc, w.zIndex), 0);
      for (const w of windows) {
        if (!w.hasExplicitFocusAttr) {
          w.isActive = !w.isMinimized && maxZ > 0 && w.zIndex === maxZ;
        }
      }
    }

    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scroll: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight },
      menuBar: { rect: toRect(menuBarEl), zIndex: menuBarEl ? (getZ(menuBarEl) || getZ(menuBarEl.parentElement)) : null },
      workspace: workspaceEl ? { rect: toRect(workspaceEl) } : null,
      dock: { rect: toRect(dockPill), zIndex: dockWrapper ? (getZ(dockWrapper) || getZ(dockWrapper.parentElement)) : null },
      windows,
    };
  }, { appIds: APP_IDS, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
}

export async function getDockItemRect(page, appId) {
  const index = APP_IDS.indexOf(appId);
  return page.evaluateFn((args) => {
    const byTestId = document.querySelector(`${args.contract.dockItemPrefix}${args.appId}"]`);
    if (byTestId) {
      const r = byTestId.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r };
    }
    const dockWrapper = document.querySelector(args.contract.dock)
      || Array.from(document.querySelectorAll('div.fixed')).find((el) => {
        const r = el.getBoundingClientRect();
        return r.top > window.innerHeight * 0.7 && r.height < 130 && el.querySelectorAll('button').length === 7;
      });
    if (!dockWrapper) return null;
    const btn = Array.from(dockWrapper.querySelectorAll('button'))[args.index];
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r };
  }, { appId, index, contract: SELECTOR_CONTRACT });
}

export async function clickDockApp(page, appId) {
  const target = await getDockItemRect(page, appId);
  if (!target) throw new Error(`Dock button not found for app "${appId}"`);
  await page.clickPoint(target.x, target.y);
}

export async function hoverDockApp(page, appId) {
  const target = await getDockItemRect(page, appId);
  if (!target) throw new Error(`Dock button not found for hover on "${appId}"`);
  await page.moveMouse(target.x, target.y);
}

export async function getElementCenter(page, selector, textFilter = null) {
  return page.evaluateFn((args) => {
    const matches = Array.from(document.querySelectorAll(args.selector)).filter((node) => {
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const el = args.textFilter ? matches.find((node) => node.textContent?.includes(args.textFilter)) : matches[0];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } };
  }, { selector, textFilter });
}

export async function clickSelector(page, selector, textFilter = null) {
  const point = await getElementCenter(page, selector, textFilter);
  if (!point) throw new Error(`Element not found/visible: ${selector} ${textFilter || ''}`);
  await page.clickPoint(point.x, point.y);
}

export async function clickWindowControl(page, appId, action) {
  const point = await page.evaluateFn((args) => {
    const contracted = document.querySelector(`${args.contract.windowPrefix}${args.appId}"]`);
    const titleHint = args.titles[args.appId];
    const frame = contracted || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
    if (!frame) return null;
    const selectorMap = {
      close: args.contract.closeButton,
      minimize: args.contract.minimizeButton,
      maximize: args.contract.maximizeButton,
    };
    const btn = args.action === 'bureau'
      ? Array.from(frame.querySelectorAll('button')).find((b) => b.textContent?.includes('Bureau'))
      : frame.querySelector(selectorMap[args.action]);
    if (!btn) return null;
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, { appId, action, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
  if (!point) throw new Error(`Window control "${action}" not found on "${appId}"`);
  await page.clickPoint(point.x, point.y);
}

export async function fillReactInput(page, selector, value) {
  const found = await page.evaluateFn((args) => {
    const el = document.querySelector(args.selector);
    if (!el) return false;
    el.focus();
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, args.value);
    else el.value = args.value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { selector, value });
  if (!found) throw new Error(`Input not found: ${selector}`);
}

export async function fillInputInWindow(page, opts) {
  const { appId, selector, value } = opts;
  const found = await page.evaluateFn((args) => {
    const contracted = document.querySelector(`${args.contract.windowPrefix}${args.appId}"]`);
    const titleHint = args.titles[args.appId];
    const frame = contracted || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes(titleHint));
    const el = frame ? frame.querySelector(args.selector) : null;
    if (!el) return false;
    el.focus();
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, args.value);
    else el.value = args.value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { appId, selector, value, titles: APP_TITLES, contract: SELECTOR_CONTRACT });
  if (!found) throw new Error(`Input "${selector}" not found inside window "${appId}"`);
}
