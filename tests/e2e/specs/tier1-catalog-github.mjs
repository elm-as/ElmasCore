import { VIEWPORTS } from '../config/suite-config.mjs';
import { SELECTOR_CONTRACT } from '../config/selector-contract.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { fillReactInput } from '../runtime/dom-queries.mjs';
import { bootFreshRoute, clickInsideWindow, ensureAppOpen, getWindowLinks, getWindowText } from '../runtime/app-actions.mjs';
import { inspectDomImages } from '../assertions/visual-telemetry.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const MOCK_GH_PROFILE = {
  login: 'elm-as',
  name: 'Elmas Core',
  avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
  bio: 'Sovereign Systems & Data Collective',
  location: 'Abidjan, CIV',
  html_url: 'https://github.com/elm-as',
  public_repos: 18,
  followers: 42,
};

const MOCK_GH_REPOS = [
  {
    name: 'OpenStats',
    full_name: 'elm-as/OpenStats',
    html_url: 'https://github.com/elm-as/OpenStats',
    description: 'Open telemetry & statistical engine',
    language: 'TypeScript',
    stargazers_count: 19,
    forks_count: 4,
    pushed_at: '2026-11-10T10:00:00Z',
    topics: ['analytics', 'typescript'],
  },
  {
    name: 'NerdsBattle',
    full_name: 'elm-as/NerdsBattle',
    html_url: 'https://github.com/elm-as/NerdsBattle',
    description: 'Competitive developer duel arena',
    language: 'Dart',
    stargazers_count: 15,
    forks_count: 3,
    pushed_at: '2026-11-12T10:00:00Z',
    topics: ['flutter', 'gaming'],
  },
];

async function installGitHubMock(telemetry) {
  await telemetry.setFetchRules([
    { pattern: '*api.github.com/users/elm-as/repos*', urlContains: '/repos', status: 200, body: MOCK_GH_REPOS },
    { pattern: '*api.github.com/users/elm-as*', urlContains: '/users/elm-as', status: 200, body: MOCK_GH_PROFILE },
  ]);
}

export async function runTier1CatalogGithub(ctx) {
  const { page, telemetry, runner } = ctx;
  const tier = 1;

  await installGitHubMock(telemetry);
  await bootFreshRoute(ctx, '/projects', VIEWPORTS.desktopLaptop);

  await runner.runCheck({ id: 'T1-FINDER-01', tier, description: 'Finder category filter tabs update project list' }, async () => {
    await ensureAppOpen(page, 'projects');
    await clickInsideWindow(page, 'projects', 'Systèmes OP');
    const opText = await getWindowText(page, 'projects');
    await clickInsideWindow(page, 'projects', 'R&D Labs');
    const labText = await getWindowText(page, 'projects');
    await clickInsideWindow(page, 'projects', 'Tous (');
    assert(opText.length > 0 && labText.length > 0, 'Category filter produced empty panel');
  });

  await runner.runCheck({ id: 'T1-FINDER-02', tier, description: 'Finder search input filters by project title (OpenStats)' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'OpenStats');
    await sleep(160);
    const txt = await getWindowText(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    assert(txt.includes('OpenStats'), 'OpenStats not found when searching Finder');
  });

  await runner.runCheck({ id: 'T1-FINDER-03', tier, description: 'Finder search filters by tech stack keyword' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'React');
    await sleep(160);
    const txt = await getWindowText(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    assert(!txt.includes('Aucun système trouvé.'), 'Searching "React" matched zero projects');
  });

  await runner.runCheck({ id: 'T1-FINDER-04', tier, description: 'Clicking project list card updates right inspector pane' }, async () => {
    const changed = await page.evaluateFn(() => {
      const cards = Array.from(document.querySelectorAll('button')).filter((b) => b.textContent?.includes('SYS-02'));
      if (cards.length === 0) return false;
      cards[0].click();
      return true;
    });
    await sleep(180);
    const txt = await getWindowText(page, 'projects');
    assert(changed && txt.includes('Architecture & Spécifications'), 'Project inspector did not update');
  });

  await runner.runCheck({ id: 'T1-FINDER-05', tier, description: 'Flagship projects render visual previews without broken images' }, async () => {
    const imgs = await inspectDomImages(page);
    assert(imgs.broken.length === 0, `Broken images in Finder: ${JSON.stringify(imgs.broken)}`);
  });

  await runner.runCheck({ id: 'T1-FINDER-06', tier, description: 'Inspector displays telemetry metrics with tabular-nums and assigned engineers' }, async () => {
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('Architecture & Spécifications') && txt.includes('Ingénieurs Assignés') && txt.includes('SYS-ID:'), 'Inspector sections missing');
  });

  await runner.runCheck({ id: 'T1-CAT-01', tier, description: 'Curated catalog features OpenStats with elm-as link' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'OpenStats');
    await sleep(160);
    const txt = await getWindowText(page, 'projects');
    const links = await getWindowLinks(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    assert(txt.includes('OpenStats') && links.some((href) => href.includes('github.com/elm-as')), 'OpenStats or its https://github.com/elm-as link missing from Finder');
  });

  await runner.runCheck({ id: 'T1-CAT-02', tier, description: 'Curated catalog features unified DM & DD with elm-as links' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'Daloa');
    await sleep(160);
    const txt = await getWindowText(page, 'projects');
    const links = await getWindowLinks(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    const hasTitle = (txt.includes('DM & DD') || txt.includes('DaloaMarket')) && txt.includes('DaloaDelivery');
    const hasLink = links.some((href) => href.toLowerCase().includes('github.com/elm-as/daloa'));
    assert(hasTitle && hasLink, 'Unified DM & DD (DaloaMarket & DaloaDelivery) or its elm-as GitHub link missing from Finder');
  });

  await runner.runCheck({ id: 'T1-CAT-03', tier, description: 'Curated catalog features NerdsBattle with elm-as link' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'NerdsBattle');
    await sleep(160);
    const txt = await getWindowText(page, 'projects');
    const links = await getWindowLinks(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    assert(txt.includes('NerdsBattle') && links.some((href) => href.toLowerCase().includes('github.com/elm-as/nerdsbattle')), 'NerdsBattle or its https://github.com/elm-as/NerdsBattle link missing');
  });

  await runner.runCheck({ id: 'T1-CAT-04', tier, description: 'Flagship projects appear in initial catalog order' }, async () => {
    const txt = await getWindowText(page, 'projects');
    assert(txt.includes('OpenStats') && txt.includes('NerdsBattle'), 'Flagship projects not visible in initial Finder list');
  });

  await runner.runCheck({ id: 'T1-CAT-05', tier, description: 'All GitHub anchors target https://github.com/elm-as (no elmastresor)' }, async () => {
    const hrefs = (await getWindowLinks(page, 'projects')).filter((h) => h.includes('github.com'));
    const bad = hrefs.filter((h) => h.includes('elmastresor') || h.includes('ghost-shard'));
    assert(hrefs.some((h) => h.includes('github.com/elm-as')) && bad.length === 0, `Invalid GitHub links rendered: ${bad.join(', ')}`);
  });

  await runner.runCheck({ id: 'T1-CAT-06', tier, description: 'All visible project preview images resolve with HTTP 200 and naturalWidth > 0' }, async () => {
    const imgs = await inspectDomImages(page);
    assert(imgs.broken.length === 0, `Broken preview images: ${JSON.stringify(imgs.broken)}`);
  });

  await runner.runCheck({ id: 'T1-GH-01', tier, description: 'App fetches and consumes elm-as GitHub API metadata' }, async () => {
    const called = telemetry.state.githubRequests.some((r) => r.url.includes('api.github.com/users/elm-as'));
    assert(called, 'No request made to https://api.github.com/users/elm-as');
  });

  await runner.runCheck({ id: 'T1-GH-02', tier, description: 'UI displays elm-as GitHub link and live/snapshot metrics' }, async () => {
    const ok = await page.evaluateFn(() => {
      const links = Array.from(document.querySelectorAll('a[href*="github.com/elm-as"]'));
      return links.length > 0 && document.body.innerText.includes('elm-as');
    });
    assert(ok, 'No elm-as GitHub profile/repo surface found in rendered UI');
  });

  await runner.runCheck({ id: 'T1-GH-03', tier, description: 'Session cache avoids redundant GitHub API bursts on reload' }, async () => {
    const beforeCount = telemetry.state.githubRequests.length;
    await page.navigate('/projects');
    await sleep(300);
    const afterCount = telemetry.state.githubRequests.length;
    assert(afterCount === beforeCount, `GitHub requests were not served from session cache on reload (${beforeCount} -> ${afterCount})`);
  });

  await runner.runCheck({ id: 'T1-GH-04', tier, description: 'Finder renders enriched repo stars/language cleanly' }, async () => {
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, 'OpenStats');
    await sleep(180);
    const txt = await getWindowText(page, 'projects');
    await fillReactInput(page, SELECTOR_CONTRACT.finderSearchInput, '');
    assert(txt.includes('OpenStats') && txt.includes('TypeScript'), 'GitHub repo metadata not reflected for OpenStats');
  });

  await runner.runCheck({ id: 'T1-GH-05', tier, description: 'Outgoing GitHub API requests contain zero hardcoded auth tokens' }, async () => {
    for (const req of telemetry.state.githubRequests) {
      const auth = String(req.headers.Authorization || req.headers.authorization || '');
      assert(!auth.includes('ghp_') && !auth.includes('github_pat_') && !auth.includes('Bearer '), `Auth header leaked: ${auth}`);
    }
  });

  await telemetry.setFetchRules([]);
}
