import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';

const ROUNDING_EPSILON = 0.05;

export function evaluateWindowBounds(input) {
  const { win, menuBarRect, dockRect, viewport } = input;
  const violations = [];
  if (!win || !win.rect) {
    return { ok: false, violations: ['Window rect missing'] };
  }
  if (!menuBarRect) {
    return { ok: false, violations: ['MenuBar rect missing'] };
  }

  const r = win.rect;
  if (r.top < menuBarRect.bottom - ROUNDING_EPSILON) {
    violations.push(`${win.appId} top (${r.top.toFixed(1)}) < menuBar.bottom (${menuBarRect.bottom.toFixed(1)})`);
  }
  if (dockRect && r.bottom > dockRect.top + ROUNDING_EPSILON) {
    violations.push(`${win.appId} bottom (${r.bottom.toFixed(1)}) > dock.top (${dockRect.top.toFixed(1)})`);
  }
  if (r.left < -ROUNDING_EPSILON) {
    violations.push(`${win.appId} left (${r.left.toFixed(1)}) < 0`);
  }
  if (r.right > viewport.width + ROUNDING_EPSILON) {
    violations.push(`${win.appId} right (${r.right.toFixed(1)}) > viewport.width (${viewport.width})`);
  }
  if (win.titlebarRect && win.titlebarRect.top < menuBarRect.bottom - ROUNDING_EPSILON) {
    violations.push(`${win.appId} titlebar.top (${win.titlebarRect.top.toFixed(1)}) < menuBar.bottom (${menuBarRect.bottom.toFixed(1)})`);
  }
  if (win.titlebarRect && win.titlebarRect.height < 36) {
    violations.push(`${win.appId} titlebar height clipped (${win.titlebarRect.height.toFixed(1)}px)`);
  }
  return { ok: violations.length === 0, violations };
}

export function evaluateZIndexCeiling(input) {
  const { windows, menuBarZ, dockZ } = input;
  const violations = [];
  for (const win of windows) {
    if (win.isMinimized) continue;
    if (win.zIndex >= menuBarZ) {
      violations.push(`${win.appId} zIndex (${win.zIndex}) >= menuBarZ (${menuBarZ})`);
    }
    if (win.zIndex >= dockZ) {
      violations.push(`${win.appId} zIndex (${win.zIndex}) >= dockZ (${dockZ})`);
    }
  }
  return { ok: violations.length === 0, violations };
}

export async function inspectFinderOcclusion(page) {
  return page.evaluateFn((c) => {
    const root = document.querySelector(`${c.windowPrefix}projects"]`)
      || Array.from(document.querySelectorAll('div.rounded-2xl')).find((el) => el.firstElementChild?.textContent?.includes('Dayana Finder'));
    if (!root) return { ok: false, reasons: ['Finder window not found'] };

    const titlebar = root.querySelector(`${c.titlebarPrefix}projects"]`)
      || (root.firstElementChild?.classList.contains('h-11') ? root.firstElementChild : root.querySelector('.h-11'))
      || root.firstElementChild;
    const win = titlebar?.parentElement && titlebar.parentElement !== root && root.contains(titlebar.parentElement)
      ? titlebar.parentElement
      : root;
    const menuBarEl = document.querySelector(c.menuBar)
      || Array.from(document.querySelectorAll('div.fixed.top-0')).find((el) => el.textContent?.includes('DayanaOS'))
      || null;
    const scrollBody = titlebar?.nextElementSibling || win.querySelector('.overflow-y-auto') || null;
    const regEl = Array.from(win.querySelectorAll('*')).find((el) => {
      const txt = el.textContent?.trim() || '';
      if (!txt.startsWith('Registres')) return false;
      const hasMatchingDescendant = Array.from(el.querySelectorAll('*')).some((d) => d.textContent?.trim().startsWith('Registres'));
      return !hasMatchingDescendant;
    }) || null;
    const searchEl = win.querySelector(c.finderSearchInput);
    const reasons = [];

    const menuBottom = menuBarEl ? menuBarEl.getBoundingClientRect().bottom : 0;
    const titleBottom = titlebar ? titlebar.getBoundingClientRect().bottom : 0;
    const bodyRect = scrollBody ? scrollBody.getBoundingClientRect() : null;

    if (titlebar && menuBarEl && titlebar.getBoundingClientRect().top < menuBottom - 0.05) {
      reasons.push(`titlebar top (${titlebar.getBoundingClientRect().top.toFixed(1)}) < menuBar.bottom (${menuBottom.toFixed(1)})`);
    }

    const checkPoint = (el, label) => {
      if (!el) return reasons.push(`${label} element missing`);
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return reasons.push(`${label} zero size`);
      if (label !== 'titlebar' && titlebar && rect.top < titleBottom - 0.05) {
        reasons.push(`${label} top (${rect.top.toFixed(1)}) clipped under titlebar (${titleBottom.toFixed(1)})`);
      }
      if (label !== 'titlebar' && bodyRect && (rect.top < bodyRect.top - 0.05 || rect.bottom > bodyRect.bottom + 0.05)) {
        reasons.push(`${label} [${rect.top.toFixed(1)},${rect.bottom.toFixed(1)}] outside scroll body [${bodyRect.top.toFixed(1)},${bodyRect.bottom.toFixed(1)}]`);
      }
      const cx = rect.left + rect.width / 2;
      const edgePad = Math.min(3, rect.height / 4);
      const sampleYs = [rect.top + edgePad, rect.top + rect.height / 2, rect.bottom - edgePad];
      for (const py of sampleYs) {
        const hit = document.elementFromPoint(cx, py);
        if (!hit || (!el.contains(hit) && !hit.contains(el))) {
          reasons.push(`${label} occluded at (${cx.toFixed(0)},${py.toFixed(0)}) by ${hit?.tagName || 'null'}`);
          break;
        }
      }
    };

    checkPoint(titlebar, 'titlebar');
    checkPoint(regEl, 'REGISTRES');
    checkPoint(searchEl, 'search-input');
    return { ok: reasons.length === 0, reasons };
  }, SELECTOR_CONTRACT);
}
