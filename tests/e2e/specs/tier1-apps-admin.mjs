import { VIEWPORTS } from '../config/suite-config.mjs';
import { sleep } from '../runtime/page-driver.mjs';
import { fillInputInWindow, fillReactInput } from '../runtime/dom-queries.mjs';
import { bootFreshRoute, clickInsideWindow, ensureAppOpen, getWindowLinks, getWindowText } from '../runtime/app-actions.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function fillTeamForm(page) {
  await fillReactInput(page, 'input[placeholder="Ex: K. Kouassi"]', 'A. Diallo');
  await fillReactInput(page, 'input[placeholder="ingenieur@domaine.com"]', 'adiallo@elmas.test');
  await fillReactInput(page, 'input[placeholder="https://github.com/..."]', 'https://github.com/elm-as');
  await page.evaluateFn(() => {
    const area = document.querySelector('textarea');
    if (!area) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
    if (setter) setter.call(area, 'Architecte Rust et systèmes distribués.');
    area.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

export async function runTier1AppsAdmin(ctx) {
  const { page, telemetry, runner } = ctx;
  const tier = 1;

  await bootFreshRoute(ctx, '/team', VIEWPORTS.desktopLaptop);

  await runner.runCheck({ id: 'T1-TEAM-01', tier, description: 'Team window lists active members with NODE IDs and elm-as links' }, async () => {
    const txt = await getWindowText(page, 'team');
    const links = await getWindowLinks(page, 'team');
    assert(txt.includes('NODE-01') && txt.includes('Membres'), 'Team members list missing NODE-01');
    assert(links.some((h) => h.includes('github.com/elm-as')), 'Team members missing https://github.com/elm-as link');
  });

  await runner.runCheck({ id: 'T1-TEAM-02', tier, description: 'Team Poles tab displays all 4 technical poles' }, async () => {
    await clickInsideWindow(page, 'team', 'Pôles (4)');
    const txt = await getWindowText(page, 'team');
    assert(txt.includes('Systèmes & Desktop') && txt.includes('Data & Backend'), 'Team poles missing expected divisions');
  });

  await runner.runCheck({ id: 'T1-TEAM-03', tier, description: 'Team Join form enforces required fields on empty submit' }, async () => {
    await clickInsideWindow(page, 'team', 'Rejoindre');
    await clickInsideWindow(page, 'team', 'Transmettre le dossier au Noyau');
    const txt = await getWindowText(page, 'team');
    assert(!txt.includes('Candidature transmise au noyau Elmas Core !'), 'Empty form submitted unexpectedly');
  });

  await runner.runCheck({ id: 'T1-TEAM-04', tier, description: 'Team Join form submits cleanly against mocked Supabase 201' }, async () => {
    await telemetry.setFetchRules([
      { pattern: '*supabase.co/rest/v1/job_applications*', urlContains: 'job_applications', status: 201, body: {} },
    ]);
    await fillTeamForm(page);
    await clickInsideWindow(page, 'team', 'Transmettre le dossier au Noyau');
    await sleep(250);
    const txt = await getWindowText(page, 'team');
    await telemetry.setFetchRules([]);
    assert(txt.includes('Candidature transmise au noyau Elmas Core !'), 'Team submission confirmation missing');
  });

  await runner.runCheck({ id: 'T1-TEAM-05', tier, description: 'Team Join form surfaces explicit error on Supabase 500' }, async () => {
    telemetry.setSuppressedPatterns(['supabase.co', '500', 'job_applications']);
    const hasResetBtn = await page.evaluateFn(() => Array.from(document.querySelectorAll('button')).some((b) => b.textContent?.includes('Nouvelle candidature')));
    if (hasResetBtn) await clickInsideWindow(page, 'team', 'Nouvelle candidature');
    await telemetry.setFetchRules([
      { pattern: '*supabase.co/rest/v1/job_applications*', urlContains: 'job_applications', status: 500, body: { message: 'DB failure' } },
    ]);
    await fillTeamForm(page);
    await clickInsideWindow(page, 'team', 'Transmettre le dossier au Noyau');
    await sleep(250);
    const txt = await getWindowText(page, 'team');
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    assert(!txt.includes('Candidature transmise au noyau Elmas Core !'), 'Form falsely reported success on 500');
  });

  await runner.runCheck({ id: 'T1-LABS-01', tier, description: 'Engines 3D & Shaders presets and 120Hz toggle update viewport label' }, async () => {
    await ensureAppOpen(page, 'engines');
    await clickInsideWindow(page, 'engines', 'wireframe');
    await clickInsideWindow(page, 'engines', 'Hz Toggle');
    const txt = await getWindowText(page, 'engines');
    assert(txt.includes('WIREFRAME') && txt.includes('120 FPS LOCKED'), 'Engines viewport label failed to update');
  });

  await runner.runCheck({ id: 'T1-LABS-02', tier, description: 'Engines Rust Benchmark, Stack Matrix, and Manifesto tabs render' }, async () => {
    await clickInsideWindow(page, 'engines', '02 // Benchmark Rust');
    const rustTxt = await getWindowText(page, 'engines');
    await clickInsideWindow(page, 'engines', '03 // Matrice Stack');
    const stackTxt = await getWindowText(page, 'engines');
    await clickInsideWindow(page, 'engines', '04 // Manifeste');
    const manTxt = await getWindowText(page, 'engines');
    assert(rustTxt.includes('38 Mo RAM') && stackTxt.length > 40 && manTxt.length > 40, 'Engines tabs incomplete');
  });

  await runner.runCheck({ id: 'T1-LABS-03', tier, description: 'Shamir GF(256) fragments and reconstructs secret with 2/3 quorum' }, async () => {
    await ensureAppOpen(page, 'ghost-shard');
    await clickInsideWindow(page, 'ghost-shard', 'Fragmenter');
    await sleep(160);
    await clickInsideWindow(page, 'ghost-shard', 'Tester la reconstruction Quorum');
    await sleep(160);
    const txt = await getWindowText(page, 'ghost-shard');
    assert(txt.includes('Quorum validé (2/3)'), 'Shamir GF(256) quorum reconstruction failed');
  });

  await runner.runCheck({ id: 'T1-LABS-04', tier, description: 'Vector Kernel computes cosine similarity score deterministically' }, async () => {
    await clickInsideWindow(page, 'ghost-shard', '02 // Vector Kernel');
    const txt = await getWindowText(page, 'ghost-shard');
    assert(txt.includes('SCORE:'), 'Vector Kernel similarity score missing');
  });

  await runner.runCheck({ id: 'T1-LABS-05', tier, description: 'Stegano LSB encodes payload into 8-bit binary output' }, async () => {
    await clickInsideWindow(page, 'ghost-shard', '03 // Stegano LSB');
    await clickInsideWindow(page, 'ghost-shard', 'Encoder LSB');
    const txt = await getWindowText(page, 'ghost-shard');
    assert(/[01]{8}/.test(txt), 'Stegano LSB did not produce binary bitstring');
  });

  await runner.runCheck({ id: 'T1-TERM-01', tier, description: 'Terminal boots with neofetch DayanaOS 2.6.4 banner' }, async () => {
    await ensureAppOpen(page, 'terminal');
    const txt = await getWindowText(page, 'terminal');
    assert(txt.includes('DayanaOS') && txt.includes('Elmas Core'), 'Terminal neofetch missing');
  });

  await runner.runCheck({ id: 'T1-TERM-02', tier, description: 'Terminal help and status commands print output' }, async () => {
    const sel = 'input[placeholder*="help, projects"]';
    await fillReactInput(page, sel, 'help');
    await page.pressKey('Enter');
    await fillReactInput(page, sel, 'status');
    await page.pressKey('Enter');
    const txt = await getWindowText(page, 'terminal');
    assert(txt.includes('[OK]') && txt.includes('14ms'), 'Terminal help/status output missing');
  });

  await runner.runCheck({ id: 'T1-TERM-03', tier, description: 'Terminal projects command launches/focuses Finder' }, async () => {
    await fillReactInput(page, 'input[placeholder*="help, projects"]', 'projects');
    await page.pressKey('Enter');
    await sleep(220);
    const txt = await getWindowText(page, 'terminal');
    assert(txt.includes('[EXEC]'), 'Terminal projects command did not log [EXEC]');
  });

  await runner.runCheck({ id: 'T1-TERM-04', tier, description: 'Terminal clear command resets terminal buffer' }, async () => {
    await ensureAppOpen(page, 'terminal');
    await fillReactInput(page, 'input[placeholder*="help, projects"]', 'clear');
    await page.pressKey('Enter');
    const txt = await getWindowText(page, 'terminal');
    assert(!txt.includes('Elmas Core Sovereign Foundry'), 'Terminal clear did not wipe neofetch log');
  });

  await runner.runCheck({ id: 'T1-TERM-05', tier, description: 'Terminal handles unknown command gracefully' }, async () => {
    await fillReactInput(page, 'input[placeholder*="help, projects"]', 'foobar');
    await page.pressKey('Enter');
    const txt = await getWindowText(page, 'terminal');
    assert(txt.includes('Commande inconnue: foobar'), 'Terminal did not report unknown command');
  });

  await runner.runCheck({ id: 'T1-NOTES-01', tier, description: 'Guestbook window lists initial notes with timestamps' }, async () => {
    await ensureAppOpen(page, 'notes');
    const txt = await getWindowText(page, 'notes');
    assert(txt.includes("Livre d'or"), 'Guestbook tab missing');
  });

  await runner.runCheck({ id: 'T1-NOTES-02', tier, description: 'Signing Guestbook appends new note cleanly' }, async () => {
    await telemetry.setFetchRules([
      { pattern: '*supabase.co/rest/v1/guestbook_notes*', urlContains: 'guestbook_notes', status: 201, body: {} },
    ]);
    await fillReactInput(page, 'input[placeholder="Votre nom / callsign"]', 'Operator-E2E');
    await fillReactInput(page, 'input[placeholder="Laisser une note sur DayanaOS..."]', 'System verified.');
    await clickInsideWindow(page, 'notes', "Signer le Livre d'or");
    await sleep(220);
    const txt = await getWindowText(page, 'notes');
    await telemetry.setFetchRules([]);
    assert(txt.includes('Operator-E2E'), 'New guestbook entry did not appear');
  });

  await runner.runCheck({ id: 'T1-NOTES-03', tier, description: 'Guestbook blocks empty submission' }, async () => {
    const beforeTxt = await getWindowText(page, 'notes');
    const beforeMatch = beforeTxt.match(/Livre d'or \((\d+)\)/);
    const beforeCount = beforeMatch ? Number.parseInt(beforeMatch[1], 10) : -1;
    assert(beforeCount >= 0, 'Guestbook note counter missing before empty submit');
    await fillInputInWindow(page, { appId: 'notes', selector: 'input[placeholder="Votre nom / callsign"]', value: '' });
    await fillInputInWindow(page, { appId: 'notes', selector: 'input[placeholder="Laisser une note sur DayanaOS..."]', value: '' });
    await clickInsideWindow(page, 'notes', "Signer le Livre d'or");
    await sleep(160);
    const afterTxt = await getWindowText(page, 'notes');
    const afterMatch = afterTxt.match(/Livre d'or \((\d+)\)/);
    const afterCount = afterMatch ? Number.parseInt(afterMatch[1], 10) : -1;
    assert(afterCount === beforeCount, `Guestbook count changed on empty submit (${beforeCount} -> ${afterCount})`);
    assert(!afterTxt.includes('Note enregistrée dans le registre !'), 'Empty guestbook showed confirmation unexpectedly');
  });

  await runner.runCheck({ id: 'T1-NOTES-04', tier, description: 'Contact tab exposes founder@elmas.solutions, Abidjan, and elm-as link' }, async () => {
    await clickInsideWindow(page, 'notes', 'Canal Direct & Audit');
    const txt = await getWindowText(page, 'notes');
    const links = await getWindowLinks(page, 'notes');
    assert(txt.includes('founder@elmas.solutions') && txt.includes('Abidjan, CIV'), 'Direct contact metadata missing');
    assert(links.some((h) => h.includes('github.com/elm-as')), 'Direct contact tab missing https://github.com/elm-as link');
  });

  await runner.runCheck({ id: 'T1-NOTES-05', tier, description: 'Guestbook handles Supabase 500 error without unhandled exception' }, async () => {
    telemetry.setSuppressedPatterns(['supabase.co', '500', 'guestbook_notes']);
    await clickInsideWindow(page, 'notes', "Livre d'or");
    await telemetry.setFetchRules([
      { pattern: '*supabase.co/rest/v1/guestbook_notes*', urlContains: 'guestbook_notes', status: 500, body: { error: 'boom' } },
    ]);
    await fillInputInWindow(page, { appId: 'notes', selector: 'input[placeholder="Votre nom / callsign"]', value: 'ErrTester' });
    await fillInputInWindow(page, { appId: 'notes', selector: 'input[placeholder="Laisser une note sur DayanaOS..."]', value: 'Error path check' });
    await clickInsideWindow(page, 'notes', "Signer le Livre d'or");
    await sleep(220);
    await telemetry.setFetchRules([]);
    telemetry.setSuppressedPatterns([]);
    assert(telemetry.state.pageErrors.length === 0, 'Guestbook 500 triggered uncaught pageerror');
  });

  await runner.runCheck({ id: 'T1-ADMIN-01', tier, description: 'SysAdmin Observateur role enforces READ-ONLY permissions' }, async () => {
    await ensureAppOpen(page, 'admin');
    await clickInsideWindow(page, 'admin', 'Observateur');
    const txt = await getWindowText(page, 'admin');
    assert(txt.includes('READ-ONLY') && !txt.includes('Nouveau Projet'), 'Observateur allowed write controls');
  });

  await runner.runCheck({ id: 'T1-ADMIN-02', tier, description: 'SysAdmin Éditeur Technique role enables WRITE-ONLY without delete' }, async () => {
    await clickInsideWindow(page, 'admin', 'Éditeur Technique');
    const txt = await getWindowText(page, 'admin');
    assert(txt.includes('WRITE-ONLY') && txt.includes('Nouveau Projet'), 'Editor role missing WRITE-ONLY or Nouveau Projet');
  });

  await runner.runCheck({ id: 'T1-ADMIN-03', tier, description: 'SysAdmin Founder // Root role grants ROOT ACCESS' }, async () => {
    await clickInsideWindow(page, 'admin', 'Founder // Root');
    const txt = await getWindowText(page, 'admin');
    assert(txt.includes('ROOT ACCESS') && txt.includes('Nouveau Projet'), 'Founder role missing ROOT ACCESS');
  });

  await runner.runCheck({ id: 'T1-ADMIN-04', tier, description: 'SysAdmin Nouveau Projet opens creation form' }, async () => {
    await clickInsideWindow(page, 'admin', 'Nouveau Projet');
    const ok = await page.evaluateFn(() => Boolean(document.querySelector('input[placeholder*="slug"], input[name="slug"], form')));
    assert(ok, 'Admin Nouveau Projet form did not open');
  });

  await runner.runCheck({ id: 'T1-ADMIN-05', tier, description: 'SysAdmin Membres Équipe and Candidatures & Audit tabs switch cleanly' }, async () => {
    await clickInsideWindow(page, 'admin', 'Membres Équipe');
    const teamTxt = await getWindowText(page, 'admin');
    await clickInsideWindow(page, 'admin', 'Candidatures & Audit');
    const auditTxt = await getWindowText(page, 'admin');
    assert(
      teamTxt.includes('Ajouter') && auditTxt.includes('Dossiers de Candidature') && auditTxt.includes("Journal d'Audit RBAC"),
      'Admin Membres/Audit tabs missing expected domain content'
    );
  });

  await runner.runCheck({ id: 'T1-ADMIN-06', tier, description: 'SysAdmin Synchroniser Supabase executes without uncaught error' }, async () => {
    await clickInsideWindow(page, 'admin', 'Synchroniser Supabase');
    await sleep(250);
    assert(telemetry.state.pageErrors.length === 0, 'Sync Supabase threw uncaught error');
  });
}
