import { VIEWPORTS } from '../config/suite-config.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { inspectDomImages } from '../assertions/visual-telemetry.mjs';
import { auditSrcCharter, scanDistBundle, scanSecretsInRepo } from '../assertions/charter-security.mjs';

const PUBLIC_ROUTES = ['/', '/projects', '/datascience', '/skills', '/studio', '/contact'];
const EXPECTED_DATASCIENCE_COUNT = 25;
const EXPECTED_FEATURED_ORDER = ['DataScience Hub', 'DaloaMarket', 'OpenStats', 'LSFB Live'];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function bootRoute(ctx, routePath) {
  await ctx.page.setViewport(VIEWPORTS.desktopLaptop);
  await ctx.page.navigate(routePath);
  await sleep(400);
}

function readMainNav() {
  const nav = document.querySelector('nav[aria-label="Navigation principale"]');
  return nav ? Array.from(nav.querySelectorAll('a, button')).map((el) => el.textContent.trim()) : [];
}

function countDataScienceRows() {
  const links = Array.from(document.querySelectorAll('a[href^="https://github.com/elm-as/"]'));
  return links.filter((a) => !a.href.endsWith('/DataScience')).length;
}

function readProjectTitles() {
  return Array.from(document.querySelectorAll('button span.font-editorial')).map((el) => el.textContent.trim());
}

function listSupabaseRequests() {
  return performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.includes('supabase.co'));
}

async function runRouteChecks(ctx, tier) {
  const { page, runner, telemetry } = ctx;
  for (const route of PUBLIC_ROUTES) {
    await runner.runCheck({ id: `ROUTE${route}`, tier, description: `${route} renders with the main navigation` }, async () => {
      telemetry.resetCounters();
      await bootRoute(ctx, route);
      const nav = await page.evaluateFn(readMainNav);
      assert(nav.length >= 6, `Main navigation missing or incomplete on ${route}: ${JSON.stringify(nav)}`);
      const imgs = await inspectDomImages(page);
      assert(imgs.broken.length === 0, `Broken images: ${JSON.stringify(imgs.broken)}`);
      const { consoleErrors, pageErrors, assetFailures } = telemetry.state;
      assert(pageErrors.length === 0, `Page errors: ${pageErrors.map((e) => e.text).join(' | ')}`);
      assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.map((e) => e.text).join(' | ')}`);
      assert(assetFailures.length === 0, `Asset failures: ${assetFailures.map((f) => f.url).join(' | ')}`);
    });
  }
}

async function runContentChecks(ctx, tier) {
  const { page, runner } = ctx;
  await runner.runCheck({ id: 'DS-COUNT', tier, description: `Data Science page lists ${EXPECTED_DATASCIENCE_COUNT} systems` }, async () => {
    await bootRoute(ctx, '/datascience');
    const count = await page.evaluateFn(countDataScienceRows);
    assert(count === EXPECTED_DATASCIENCE_COUNT, `Expected ${EXPECTED_DATASCIENCE_COUNT} rows, found ${count}`);
  });

  await runner.runCheck({ id: 'HOME-COUNTER', tier, description: 'Home counter shows the Data Science total' }, async () => {
    await bootRoute(ctx, '/');
    const text = await page.evaluateFn(() => document.body.innerText);
    assert(text.includes(`${EXPECTED_DATASCIENCE_COUNT} études Data`), 'Home counter does not show the expected total');
  });

  await runner.runCheck({ id: 'PROJECTS-ORDER', tier, description: 'Featured projects are listed first' }, async () => {
    await bootRoute(ctx, '/projects');
    const titles = await page.evaluateFn(readProjectTitles);
    const head = titles.slice(0, EXPECTED_FEATURED_ORDER.length);
    const ok = EXPECTED_FEATURED_ORDER.every((name, i) => (head[i] || '').startsWith(name));
    assert(ok, `Unexpected order: ${JSON.stringify(head)}`);
  });
}

async function runSecurityChecks(ctx, tier) {
  const { page, runner, options } = ctx;
  await runner.runCheck({ id: 'SEC-ADMIN-OFF', tier, description: 'Admin portal is not reachable' }, async () => {
    await bootRoute(ctx, '/sys-portal-admin');
    const hasPassword = await page.evaluateFn(() => Boolean(document.querySelector('input[type="password"]')));
    assert(!hasPassword, 'A password field is rendered on /sys-portal-admin');
  });

  await runner.runCheck({ id: 'SEC-NO-BACKEND', tier, description: 'No request is sent to Supabase' }, async () => {
    await bootRoute(ctx, '/contact');
    const calls = await page.evaluateFn(listSupabaseRequests);
    assert(calls.length === 0, `Supabase requests: ${calls.join(' | ')}`);
  });

  await runner.runCheck({ id: 'SEC-SECRETS', tier, description: 'No secret pattern in sources or dist' }, async () => {
    const findings = [...scanSecretsInRepo(options.repoRoot), ...scanDistBundle(options.repoRoot)];
    assert(findings.length === 0, findings.join(' | '));
  });

  await runner.runCheck({ id: 'CHARTER', tier, description: 'ELMAS.md file-level rules hold in src/' }, async () => {
    const audit = auditSrcCharter(options.repoRoot);
    assert(audit.issues.length === 0, audit.issues.join(' | '));
  });
}

/**
 * Acceptance suite for the multi-tab portfolio: routes, content, and security switches.
 */
export async function runPortfolioAcceptance(ctx) {
  await runRouteChecks(ctx, 1);
  await runContentChecks(ctx, 2);
  await runSecurityChecks(ctx, 3);
}
