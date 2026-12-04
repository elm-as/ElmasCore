// @ts-nocheck
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const templatePath = path.resolve(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('[prerender] dist/index.html not found. Skipping prerender.');
  process.exit(0);
}

const template = fs.readFileSync(templatePath, 'utf-8');

const routes = [
  {
    route: '',
    title: 'Elmas Tresor Oulobo (ElmasCore) | Systèmes, Data Science & Ingénierie Créative',
    description: "Portfolio d'Elmas Tresor Oulobo et du studio ElmasCore : architectures systèmes, 25 systèmes Data Science reproductibles, moteurs 2D/3D et applications en production.",
    keywords: "ElmasCore, Elmas Tresor Oulobo, portfolio, architecte logiciel, Data Science, WebGL, Rust, Tauri, Flutter, React, Côte d'Ivoire",
    url: 'https://elmas.solutions/',
  },
  {
    route: 'datascience',
    title: 'DataScience Hub (25 Systèmes) | ElmasCore',
    description: "Vingt-cinq études reproductibles sur données publiques : stress tests bancaires FDIC, VaR / ES Bâle, IFRS 9, LCB-FT par graphes, fraude Kaggle #26 et santé.",
    keywords: "Data Science, risque bancaire, Bâle, IFRS 9, LCB-FT, Kaggle, LightGBM, PyTorch, ElmasCore",
    url: 'https://elmas.solutions/datascience',
  },
  {
    route: 'projects',
    title: 'Projets & Réalisations | Elmas Core',
    description: "Découvrez l'ensemble des systèmes d'exploitation, applications et laboratoires R&D développés par le collectif Elmas Core.",
    keywords: "Projets IT, OpenStats, DM & DD, NerdsBattle, DaloaMarket, DaloaDelivery, StatRAG, GateShield, Applications web, Systèmes distribués",
    url: 'https://elmas.solutions/projects',
  },
  {
    route: 'skills',
    title: 'Compétences & Stack Technique | Elmas Core',
    description: "Stack technique et expertise d'Elmas Core : Fullstack, Agent IA, Data Science, Sécurité, Apps Mobiles, Moteurs 3D et Cloud.",
    keywords: "Stack technique, Fullstack, IA, Data Science, Flutter, React, Tauri, Unity, Blender, Rust, Supabase",
    url: 'https://elmas.solutions/skills',
  },
  {
    route: 'team',
    title: "L'Équipe & Les Membres | Elmas Core",
    description: 'Découvrez les ingénieurs data, développeurs fullstack, architectes sécurité et créatifs formant le collectif Elmas Core.',
    keywords: "Équipe Elmas Core, Elmas Tresor Oulobo, Développeurs, Ingénieurs Data, Architecte logiciel, Créatifs IT",
    url: 'https://elmas.solutions/team',
  },
  {
    route: 'about',
    title: 'À propos & Manifeste | Elmas Core',
    description: "Découvrez l'histoire, la vision et le manifeste d'Elmas Core : bâtir une famille d'ingénieurs et de créatifs produisant des technologies souveraines.",
    keywords: "À propos Elmas Core, Manifeste Elmas Core, Vision IT, Collectif développeurs, Côte d'Ivoire IT",
    url: 'https://elmas.solutions/about',
  },
  {
    route: 'contact',
    title: 'Contact & Collaboration | Elmas Core',
    description: "Une idée de projet, un partenariat ou un besoin technique d'ingénierie ? Entrez directement en contact avec l'équipe d'Elmas Core.",
    keywords: "Contact Elmas Core, Devis projet IT, Partenariat développeur, Ingénierie logicielle Côte d'Ivoire",
    url: 'https://elmas.solutions/contact',
  },
  {
    route: 'join',
    title: 'Rejoindre le Collectif & Postuler | Elmas Core',
    description: 'Rejoins Elmas Core en tant que développeur associé (Game 3D, Mobile Native, Web Fullstack, Desktop System). Co-bâtissons les projets de demain.',
    keywords: "Rejoindre Elmas Core, Recrutement développeur, Associé tech, Game developer Unity, Flutter developer, React dev",
    url: 'https://elmas.solutions/join',
  },
  {
    route: 'studio',
    title: 'Studio & Manifeste | Elmas Core',
    description: "Le studio ElmasCore : manifeste, méthode de travail et équipe.",
    keywords: "Studio ElmasCore, Manifeste, Elmas Tresor Oulobo, Ingénierie logicielle, Data Science",
    url: 'https://elmas.solutions/studio',
  },
];

console.log('[prerender] Generating static HTML pages for SEO...');

for (const item of routes) {
  let html = template;

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/gi, `<title>${item.title}</title>`);

  // Replace Description
  html = html.replace(
    /<meta name="description" content=".*?" \/>/gi,
    `<meta name="description" content="${item.description}" />`
  );

  // Replace Keywords
  html = html.replace(
    /<meta name="keywords" content=".*?" \/>/gi,
    `<meta name="keywords" content="${item.keywords}" />`
  );

  // Replace Canonical
  html = html.replace(
    /<link rel="canonical" href=".*?" \/>/gi,
    `<link rel="canonical" href="${item.url}" />`
  );

  // Replace OpenGraph Title & Description & URL
  html = html.replace(
    /<meta property="og:title" content=".*?" \/>/gi,
    `<meta property="og:title" content="${item.title}" />`
  );
  html = html.replace(
    /<meta property="og:description" content=".*?" \/>/gi,
    `<meta property="og:description" content="${item.description}" />`
  );
  html = html.replace(
    /<meta property="og:url" content=".*?" \/>/gi,
    `<meta property="og:url" content="${item.url}" />`
  );

  // Replace Twitter Title & Description
  html = html.replace(
    /<meta name="twitter:title" content=".*?" \/>/gi,
    `<meta name="twitter:title" content="${item.title}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content=".*?" \/>/gi,
    `<meta name="twitter:description" content="${item.description}" />`
  );

  if (item.route === '') {
    // Overwrite root index.html
    fs.writeFileSync(templatePath, html, 'utf-8');
    console.log(`[prerender] Wrote static root html -> dist/index.html`);
  } else {
    const targetDir = path.resolve(distDir, item.route);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetFile = path.resolve(targetDir, 'index.html');
    fs.writeFileSync(targetFile, html, 'utf-8');
    console.log(`[prerender] Wrote static page -> dist/${item.route}/index.html`);
  }
}

console.log('[prerender] SSG Static pre-rendering completed successfully!');
