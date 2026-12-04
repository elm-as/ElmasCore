<div align="center">

# ElmasCore

### Portfolio d'Elmas Tresor Oulobo : projets, Data Science et studio, dans un paysage 3D temps réel

[![Site](https://img.shields.io/badge/Site-elmas.solutions-0F1419?style=for-the-badge&logo=netlify&logoColor=white)](https://elmas.solutions)
[![GitHub](https://img.shields.io/badge/GitHub-elm--as-181717?style=for-the-badge&logo=github)](https://github.com/elm-as)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)

</div>

Le site présente les projets d'ElmasCore sur une scène voxel Three.js qui change selon la page et l'heure locale. Les contenus viennent d'un catalogue versionné dans le code, enrichi par l'API GitHub. Le backend Supabase et la console d'administration sont **désactivés pour l'instant** (voir [Sécurité](#sécurité)) : le site fonctionne entièrement sans eux.

| | |
|---|---|
| **Projets mis en avant** | DataScience Hub, Daloa Market & Delivery, OpenStats, LSFB Live |
| **Data Science** | 25 études du [Hub DataScience](https://github.com/elm-as/DataScience), regroupées par domaine |
| **Pages** | 6 onglets publics (console d'administration désactivée) |
| **Rendu** | SPA React prérendue en HTML statique pour le SEO, déployée sur Netlify |

---

## Table des matières

1. [Pages](#pages)
2. [Architecture](#architecture)
3. [D'où viennent les données](#doù-viennent-les-données)
4. [Scène 3D](#scène-3d)
5. [Démarrage rapide](#démarrage-rapide)
6. [Scripts](#scripts)
7. [SEO, prérendu et déploiement](#seo-prérendu-et-déploiement)
8. [Sécurité](#sécurité)
9. [Tests end-to-end](#tests-end-to-end)
10. [Structure du projet](#structure-du-projet)
11. [Mettre à jour le contenu](#mettre-à-jour-le-contenu)
12. [Charte de développement](#charte-de-développement)
13. [Auteur](#auteur)

---

## Pages

| Route | Onglet | Contenu |
|---|---|---|
| `/` | Accueil | Présentation, compteurs (projets, études Data, dépôts GitHub), logos des outils |
| `/projects`, `/projects/:id` | Projets | Index des projets, fiche détaillée en fenêtre modale |
| `/datascience` | Data Science | Les 25 études du Hub, groupées par domaine, avec leur métrique principale |
| `/skills` | Skills & Stats | Compétences et statistiques GitHub |
| `/studio` (`/team`, `/join`, `/about`) | Studio | Manifeste, équipe, formulaire de candidature |
| `/contact` | Contact | Coordonnées et livre d'or |
| `/sys-portal-admin` | désactivée | Console d'administration (Supabase Auth). Ni la route ni son code ne sont inclus dans le build tant que `ADMIN_PORTAL_ENABLED` vaut `false` |

---

## Architecture

```mermaid
flowchart LR
    A["Catalogue versionné<br/>curated-*.ts, datascience-showcase.ts"] --> D["usePortfolioRegistry"]
    B["API GitHub elm-as<br/>+ snapshot JSON de repli"] --> D
    C["Supabase (désactivé)<br/>projects, team_members, guestbook"] --> D
    D --> E["PortfolioLayout"]
    E --> F["Pages : Accueil, Projets,<br/>Data Science, Skills, Studio, Contact"]
    E --> G["Scène Three.js voxel<br/>preset selon route et heure"]
    H["/sys-portal-admin<br/>(désactivé)"] --> C

    style A fill:#F1F5F9,stroke:#0F2942,color:#0F172A
    style C fill:#CCFBF1,stroke:#0F766E,color:#0F172A
    style G fill:#FEF3C7,stroke:#B45309,color:#0F172A
    style H fill:#FEE2E2,stroke:#B91C1C,color:#0F172A
```

### Chargement d'une page

```mermaid
sequenceDiagram
    autonumber
    participant U as Visiteur
    participant R as usePortfolioRegistry
    participant G as API GitHub
    participant S as Supabase
    U->>R: Ouverture du site
    R-->>U: Rendu immédiat avec le catalogue local et le snapshot GitHub
    R->>G: Profil et dépôts elm-as (mis en cache dans le navigateur)
    R->>S: Projets et équipe (seulement si BACKEND_ENABLED)
    S-->>R: Lignes ou erreur
    R-->>U: Catalogue fusionné, ou catalogue local en cas d'échec
```

---

## D'où viennent les données

| Source | Fichiers | Rôle |
|---|---|---|
| **Catalogue des projets** | `src/domains/projects/curated-flagships.ts`, `curated-systems.ts` | Titres, descriptions, captures, liens. L'ordre d'affichage suit `TIER1_FEATURED_SLUGS` dans `curated-catalog.ts` |
| **Études Data Science** | `src/domains/portfolio/data/datascience-showcase.ts` | Une entrée par dépôt du Hub. Les compteurs du site sont calculés à partir de cette liste |
| **GitHub** | `src/domains/github/github-elmas-service.ts`, `elm-as-snapshot.json` | Étoiles, langages, nombre de dépôts. Le snapshot sert de repli hors ligne ou quand le quota API est atteint |
| **Supabase** | `src/lib/supabase.ts`, `supabase_migration.sql` | Projets modifiables depuis l'admin, équipe, candidatures, livre d'or. Pour un même `slug`, une ligne Supabase remplace les champs du catalogue local |

---

## Scène 3D

Le moteur (`src/domains/portfolio/scenes/`) dessine prairie, collines, soleil et nuages en voxels instanciés, avec des shaders GLSL pour le vent et le ciel. `resolveSceneFromContext(pathname, hour)` choisit le preset selon la page et l'heure locale :

| Preset | Ambiance |
|---|---|
| `still-sunset-meadow` | Coucher de soleil (par défaut) |
| `dawn-meadow` | Aube |
| `twilight-meadow` | Crépuscule |
| `moonpetal-meadow` | Nuit |

Three.js et Supabase sont placés dans des chunks séparés (`vite.config.ts`) pour alléger le premier chargement.

---

## Démarrage rapide

**Prérequis :** Node.js 18+

1. **Installer les dépendances**
   ```bash
   npm install
   ```
2. **Configurer l'environnement (optionnel)**
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Usage |
   |---|---|
   | `VITE_SUPABASE_URL` | URL du projet Supabase |
   | `VITE_SUPABASE_ANON_KEY` | Clé publique Supabase. Elle est visible dans le bundle : ne jamais y mettre la clé `service_role` |
   | `GITHUB_TOKEN` | Uniquement pour `npm run sync:github`, jamais préfixé par `VITE_` |

   Sans ces variables, le site tourne sur le catalogue local.
3. **Lancer le serveur de développement** (`http://localhost:3000`)
   ```bash
   npm run dev
   ```
4. **Vérifier avant de livrer**
   ```bash
   npm run lint
   npm run build
   ```

---

## Scripts

| Script | Rôle |
|---|---|
| `npm run dev` | Vite sur `http://localhost:3000` (`--host=0.0.0.0`) |
| `npm run lint` | Vérification TypeScript (`tsc --noEmit`) |
| `npm run build` | Génère l'image Open Graph, build Vite, puis prérendu statique (`scripts/prerender.mjs`) |
| `npm run preview` | Sert le dossier `dist/` en local |
| `npm run gen:og` | Rend `public/og-default.png` à partir de `public/og-source.svg` |
| `npm run gen:assets` | Génère les visuels de `public/projects/` et les fonds d'écran (`@resvg/resvg-js`) |
| `npm run sync:github` | Met à jour `elm-as-snapshot.json` depuis l'API GitHub |

---

## SEO, prérendu et déploiement

- **Prérendu :** `scripts/prerender.mjs` écrit un `index.html` par route avec son titre, sa description, ses mots-clés et son URL canonique.
- **Métadonnées dynamiques :** `useSeo` met à jour le titre et les balises à chaque navigation. `seo-schemas.ts` fournit le JSON-LD (`Organization`, `WebSite`, fil d'Ariane, applications, FAQ, offre d'emploi).
- **Netlify :** `netlify.toml` lance `npm run build`, publie `dist/`, renvoie toutes les routes vers `index.html` et ajoute les en-têtes de sécurité (`X-Frame-Options: DENY`, `nosniff`, HSTS, `Permissions-Policy`) ainsi qu'un cache long sur `/assets/*`.

---

## Sécurité

Deux interrupteurs dans `src/lib/feature-flags.ts` :

| Drapeau | Valeur | Effet |
|---|---|---|
| `BACKEND_ENABLED` | `false` | Aucun appel à Supabase. Catalogue local, profils d'équipe locaux, livre d'or limité à la visite en cours, candidatures redirigées vers l'e-mail |
| `ADMIN_PORTAL_ENABLED` | `false` | La route `/sys-portal-admin` et le code de la console ne sont pas compilés |

**Pourquoi :** la clé `anon` de Supabase est publique par nature (elle est dans le JavaScript du site). Seules les politiques RLS de la base protègent les données. Les anciennes politiques donnaient tous les droits à cette clé sur toutes les tables, y compris la lecture des candidatures.

`supabase_migration.sql` applique maintenant le moindre privilège :
- lecture publique de `projects`, `team_members`, `project_members` et `guestbook_notes` ;
- insertion seule, avec contrôle de longueur, pour `guestbook_notes` et `job_applications` ;
- aucun accès public à `job_applications` en lecture, ni à `audit_logs` et `system_roles` ;
- aucune écriture publique dans le stockage.

**Pour réactiver :** créer ou restaurer le projet Supabase, exécuter `supabase_migration.sql`, ajouter des politiques d'écriture limitées au compte administrateur, puis passer les deux drapeaux à `true`.

---

## Tests end-to-end

`tests/e2e/` contient une suite sans framework externe : elle builde le site, le sert avec `vite preview`, lance Chrome ou Edge en headless et le pilote par le protocole Chrome DevTools.

```bash
node tests/e2e/run-e2e.mjs              # suite complète
node tests/e2e/run-e2e.mjs --self-test  # vérifie le harnais sans navigateur
```

| Groupe | Vérifications |
|---|---|
| **Routes** | Les 6 pages publiques s'affichent avec la navigation, sans erreur console, sans image cassée ni ressource manquante |
| **Contenu** | 25 études sur la page Data Science, compteur de l'accueil, projets mis en avant en tête |
| **Sécurité** | Console admin inaccessible, aucun appel à Supabase, aucun secret dans les sources ou le build, règles de `ELMAS.md` respectées |

Le rapport est écrit dans `tests/e2e/artifacts/e2e-report.json`.

---

## Structure du projet

```text
ElmasCore/
├── public/                      # Favicon, manifest, image OG, visuels de projets, robots.txt, sitemap.xml
├── scripts/
│   ├── generate-assets.mjs      # Visuels de projets (resvg)
│   ├── generate-og.mjs          # Image Open Graph
│   ├── prerender.mjs            # HTML statique par route
│   └── sync-github.mjs          # Snapshot GitHub
├── src/
│   ├── App.tsx                  # Routes publiques et admin en lazy
│   ├── index.css                # Design system verre dépoli et Tailwind v4
│   ├── pages/                   # Home, Projects, DataScience, Skills, Studio, Contact, AdminPortal
│   ├── components/admin/        # Onglets de la console (projets, équipe, candidatures)
│   ├── domains/
│   │   ├── portfolio/
│   │   │   ├── scenes/          # Moteur Three.js voxel et presets
│   │   │   ├── sections/        # Nav, horloge, index des projets, Data Science, contact
│   │   │   ├── motion/          # Rideau d'intro, View Transitions API
│   │   │   └── data/            # Études Data Science, skills, hook de registre
│   │   ├── projects/            # Catalogue versionné et service Supabase
│   │   ├── github/              # Client API GitHub et snapshot de repli
│   │   ├── team/                # Équipe et formulaire de candidature
│   │   ├── guestbook/           # Livre d'or
│   │   ├── admin/               # Services de la console
│   │   ├── branding/            # Logo
│   │   └── seo/                 # useSeo et JSON-LD
│   └── lib/                     # Drapeaux de fonctionnalités, client Supabase, effets sonores
├── tests/e2e/                   # Suite end-to-end (Chrome DevTools Protocol)
├── supabase_migration.sql       # Schéma, RLS, buckets de stockage
├── netlify.toml                 # Build, redirections, en-têtes
├── ELMAS.md                     # Charte de développement
└── vite.config.ts
```

---

## Mettre à jour le contenu

| Pour... | Modifier |
|---|---|
| Ajouter une étude Data Science | Une entrée dans `datascience-showcase.ts`. Les compteurs de l'accueil et de la page Data Science suivent seuls. Mettre aussi à jour le texte de `scripts/prerender.mjs` et `index.html` |
| Ajouter un projet | Une entrée dans `curated-systems.ts` (ou `curated-flagships.ts`) et un visuel dans `public/projects/` |
| Changer les projets mis en avant | `TIER1_FEATURED_SLUGS` dans `curated-catalog.ts` |
| Rafraîchir les statistiques GitHub | `npm run sync:github` |

---

## Charte de développement

Toute contribution suit [`ELMAS.md`](./ELMAS.md) : 350 lignes maximum par fichier, 3 paramètres maximum par fonction, 3 niveaux d'indentation maximum, organisation par domaine métier, chiffres en `tabular-nums`. Lancer `npm run lint` et `npm run build` avant chaque commit.

---

## Auteur

<div align="center">

**ElmasCore** &bull; *From Data to Systems*

[![Site](https://img.shields.io/badge/elmas.solutions-0F1419?style=for-the-badge&logo=netlify&logoColor=white)](https://elmas.solutions)
[![GitHub](https://img.shields.io/badge/GitHub-elm--as-181717?style=for-the-badge&logo=github)](https://github.com/elm-as)

</div>
