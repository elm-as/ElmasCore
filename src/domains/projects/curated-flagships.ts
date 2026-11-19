import type { OsProject } from './project-types';

/**
 * Tier 1 Flagship systems led by Elmas Core on https://github.com/elm-as.
 */
export const CURATED_FLAGSHIPS: OsProject[] = [
  {
    id: 'openstats',
    slug: 'openstats',
    title: 'OpenStats — Studio Statistique Souverain',
    category: 'Data & AI',
    short_desc:
      'Suite analytique desktop open-source (Python, DuckDB, SciPy) pour statistiques inférentielles et exploration locale sans cloud.',
    full_desc:
      "Station d'analyse statistique et économétrique exécutée intégralement en local. OpenStats embarque DuckDB, SciPy et des tests paramétriques/non-paramétriques reproductibles avec export natif Windows (.exe v1.0.0-rc.2).",
    status: 'Operational',
    tags: ['Python', 'DuckDB', 'SciPy', 'Statistics', 'Desktop'],
    stats: { Release: 'v1.0.0-rc.2', Moteur: 'DuckDB + SciPy', Exécution: '100% Local' },
    features: [
      'Tests statistiques paramétriques, non-paramétriques et intervalles bootstrap',
      'Ingestion haute vitesse CSV/Parquet via DuckDB embarqué',
      'Pipeline reproductible exportable sans dépendance cloud',
      'Binaire Windows autonome packagé via PyInstaller',
    ],
    screenshots: ['/projects/openstats.png'],
    preview_image: '/projects/openstats.png',
    logo_url: null,
    links: {
      github: 'https://github.com/elm-as/OpenStats',
      exe: 'https://github.com/elm-as/OpenStats/releases/latest',
      docs: 'https://github.com/elm-as/OpenStats#readme',
    },
    type: 'System',
    domain: 'Data Science',
    is_new: true,
    github_repo: 'OpenStats',
    featured: true,
    tier: 1,
  },
  {
    id: 'dm-dd',
    slug: 'dm-dd',
    title: 'DaloaMarket & DaloaDelivery (DM & DD)',
    category: 'Production Systems',
    short_desc:
      'Écosystème e-commerce et logistique au dernier kilomètre en production (Web, Google Play, Escrow DaloaPay & Dispatch temps réel).',
    full_desc:
      'Plateforme multi-services unifiant DaloaMarket-v2, les applications mobiles DaloaMarket-App (Google Play Live) et DaloaDelivery-App, le portail logistique DaloaDelivery, le microservice séquestre DaloaPay et la documentation VitePress officielle.',
    status: 'Operational',
    tags: ['TypeScript', 'PostgreSQL RLS', 'Escrow', 'Mobile', 'Production'],
    stats: { Modules: '6 Dépôts', Store: 'Google Play Live', Paiement: 'Escrow RLS' },
    features: [
      'Marketplace temps réel connectant commerçants et acheteurs à Daloa',
      'Dispatch de coursiers et suivi géolocalisé au dernier kilomètre (DaloaDelivery)',
      'Microservice de séquestre financier, webhooks et payouts (DaloaPay)',
      'Portail documentaire VitePress & monitoring Upptime automatisé',
    ],
    screenshots: ['/projects/dm-dd.png'],
    preview_image: '/projects/dm-dd.png',
    logo_url: null,
    links: {
      website: 'https://daloamarket.com',
      demo: 'https://delivery.daloamarket.com',
      playstore: 'https://play.google.com/store/apps/details?id=com.daloamarket.app',
      github: 'https://github.com/elm-as/DaloaMarket-v2',
      docs: 'https://github.com/elm-as/docs.daloamarket.ci',
    },
    type: 'Mobile',
    domain: 'FinTech & Logistics',
    is_new: true,
    github_repo: 'DaloaMarket-v2',
    github_repos: [
      { label: 'DaloaMarket v2 (Web)', repo: 'DaloaMarket-v2', url: 'https://github.com/elm-as/DaloaMarket-v2' },
      { label: 'DaloaMarket App (Mobile)', repo: 'DaloaMarket-App', url: 'https://github.com/elm-as/DaloaMarket-App' },
      { label: 'DaloaDelivery (Web)', repo: 'DaloaDelivery', url: 'https://github.com/elm-as/DaloaDelivery' },
      { label: 'DaloaDelivery App', repo: 'DaloaDelivery-App', url: 'https://github.com/elm-as/DaloaDelivery-App' },
      { label: 'DaloaPay (Escrow)', repo: 'DaloaPay', url: 'https://github.com/elm-as/DaloaPay' },
      { label: 'Docs Officielle', repo: 'docs.daloamarket.ci', url: 'https://github.com/elm-as/docs.daloamarket.ci' },
    ],
    featured: true,
    tier: 1,
  },
  {
    id: 'nerdsbattle',
    slug: 'nerdsbattle',
    title: 'NerdsBattle — Arène Éducative Compétitive',
    category: 'Production Systems',
    short_desc:
      'Plateforme mobile et moteur temps réel de duels de révisions scolaires (Flutter, Supabase, WebSockets & microservice IA).',
    full_desc:
      "Écosystème EdTech compétitif structuré en trois dépôts complémentaires : le client mobile Flutter (NerdsBattle_app), le noyau temps réel et classement ELO (NerdsBattle) et le microservice de génération adaptative (nerdsbattle-ai-service).",
    status: 'Operational',
    tags: ['Flutter', 'Dart', 'Supabase', 'Node.js', 'EdTech'],
    stats: { Modules: '3 Dépôts', Client: 'Flutter + APK', Mode: 'Duels Temps Réel' },
    features: [
      'Matchmaking compétitif et duels chronométrés en temps réel',
      'Application mobile Flutter avec persistance et classement Supabase',
      'Microservice dédié de calibration et génération de questions (nerdsbattle-ai-service)',
      'Build Android distribué directement depuis le dépôt principal',
    ],
    screenshots: ['/projects/nerdsbattle.png'],
    preview_image: '/projects/nerdsbattle.png',
    logo_url: null,
    links: {
      github: 'https://github.com/elm-as/NerdsBattle',
      apk: 'https://github.com/elm-as/NerdsBattle/blob/main/nerdsbattle.apk',
      docs: 'https://github.com/elm-as/NerdsBattle_app',
    },
    type: 'Mobile',
    domain: 'EdTech',
    is_new: true,
    github_repo: 'NerdsBattle',
    github_repos: [
      { label: 'NerdsBattle Core & APK', repo: 'NerdsBattle', url: 'https://github.com/elm-as/NerdsBattle' },
      { label: 'NerdsBattle App (Flutter)', repo: 'NerdsBattle_app', url: 'https://github.com/elm-as/NerdsBattle_app' },
      { label: 'AI Quiz Service', repo: 'nerdsbattle-ai-service', url: 'https://github.com/elm-as/nerdsbattle-ai-service' },
    ],
    featured: true,
    tier: 1,
  },
];
