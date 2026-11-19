import fs from 'node:fs';
import path from 'node:path';

export async function inspectDomImages(page) {
  return page.evaluateFn(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const broken = [];
    for (const img of imgs) {
      const style = window.getComputedStyle(img);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (!img.complete || img.naturalWidth <= 0) {
        broken.push({ src: img.getAttribute('src') || '', complete: img.complete, naturalWidth: img.naturalWidth });
      }
    }
    return { total: imgs.length, broken };
  });
}

export async function inspectTabularNums(page) {
  return page.evaluateFn(() => {
    const candidates = Array.from(document.querySelectorAll('.tabular-nums'));
    const invalid = [];
    for (const el of candidates) {
      const cs = window.getComputedStyle(el);
      if (!cs.fontVariantNumeric.includes('tabular-nums')) {
        invalid.push({ text: (el.textContent || '').trim().slice(0, 40), value: cs.fontVariantNumeric });
      }
    }
    const bodyText = document.body.innerText || '';
    return { count: candidates.length, invalid, hasBodyText: bodyText.length > 0 };
  });
}

export function inspectBrandAssetsOnDisk(repoRoot) {
  const issues = [];
  const htmlPath = path.join(repoRoot, 'index.html');
  const manifestPath = path.join(repoRoot, 'public', 'manifest.json');
  const faviconPath = path.join(repoRoot, 'public', 'favicon.svg');
  const ogSourcePath = path.join(repoRoot, 'public', 'og-source.svg');

  for (const filePath of [htmlPath, manifestPath, faviconPath, ogSourcePath]) {
    if (!fs.existsSync(filePath)) {
      issues.push(`Missing brand file: ${path.relative(repoRoot, filePath)}`);
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('#0A0014') || content.includes('#0a0014')) {
      issues.push(`${path.relative(repoRoot, filePath)} still references legacy #0A0014`);
    }
    if (content.includes('#3b82f6') || content.includes('#2563eb')) {
      issues.push(`${path.relative(repoRoot, filePath)} still references legacy blue #3b82f6/#2563eb`);
    }
  }

  return { ok: issues.length === 0, issues };
}
