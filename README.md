# ElmasCore — Portfolio & Registre des Systèmes

> Vitrine officielle d'**Elmas Tresor Oulobo** et du studio **ElmasCore**, construite autour d'un monde 3D voxel temps réel (`Still Sunset Meadow` & scènes atmosphériques automatiques) et de panneaux minimalistes en verre dépoli.

**Stack :** React 19 · TypeScript · Three.js (WebGL Voxel Shaders) · Tailwind CSS v4 · React Router 7 · Supabase (PostgreSQL + Auth) · Vite 6

---

## Aperçu & Décisions d'architecture

- **Monde 3D atmosphérique automatique (`src/domains/portfolio/scenes/`) :** moteur Three.js léger (`instanced voxel flora`, shaders GLSL de vent et de ciel, soleil couchant en blocs, nuages dérivants). La scène évolue automatiquement selon l'onglet actif et l'heure locale (`Still Sunset Meadow`, `Aetherglint Dusk`, `Glimmer Vale`, `Golden Cloud Sky`, `Moonpetal Meadow`), sans boutons de contrôle superflus.
- **Interface épurée en verre léger (`src/domains/portfolio/sections/`) :** coque plein écran `100svh` sans défilement externe, panneaux translucides compacts alignés à gauche pour laisser respirer l'horizon, et horloge temps réel `HH:MM:SS` (`tabular-nums`) + date en anglais (`SkyClockHud`) dans le ciel supérieur droit.
- **Catalogue unifié :** synchronisation des dépôts publics [`github.com/elm-as`](https://github.com/elm-as) et index dédié aux **15 systèmes souverains de Data Science** ([`elm-as/DataScience`](https://github.com/elm-as/DataScience), `1,48M+` observations auditées).
- **Portail d'administration verrouillé (`/sys-portal-admin`) :** aucun lien public exposé dans l'interface ; accès strictement protégé par `Supabase Auth` (`getSession` / `signInWithPassword`).
- **Charte d'ingénierie :** [`ELMAS.md`](./ELMAS.md) (`<= 350` lignes/fichier, `<= 3` paramètres/fonction, `<= 3` niveaux d'indentation, organisation par domaine métier, `tabular-nums`).

---

## Lancer en local

**Prérequis :** Node.js 18+

```bash
# 1. Installer les dépendances
npm install

# 2. Copier les variables d'environnement
cp .env.example .env.local
# Optionnel : renseigner VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY

# 3. Démarrer le serveur de développement (http://localhost:3000)
npm run dev
```

---

## Scripts disponibles

| Script | Description |
|---|---|
| `npm run dev` | Démarre Vite sur `http://localhost:3000` (`--host=0.0.0.0`) |
| `npm run lint` | Vérification statique TypeScript (`tsc --noEmit`) |
| `npm run gen:og` | Génère `public/og-default.png` depuis `public/og-source.svg` (`@resvg/resvg-js`) |
| `npm run build` | Exécute `gen:og`, `vite build` (chunking `three` / `supabase`) et `scripts/prerender.mjs` |
| `npm run preview` | Prévisualise le bundle de production `dist/` |
| `npm run sync:github` | Met à jour `src/domains/github/elm-as-snapshot.json` depuis l'API GitHub `elm-as` |

---

## Architecture (`src/`)

```text
src/
├── App.tsx                             # Routes publiques + /sys-portal-admin (lazy + Supabase Auth)
├── index.css                           # Système de design verre dépoli (.meadow-panel) & Tailwind v4
├── pages/                              # HomePage, ProjectsPage, DataSciencePage, StudioPage, ContactPage, AdminPortalPage
├── domains/
│   ├── portfolio/
│   │   ├── scenes/                     # StillSunsetMeadowStage, engine Three.js voxel & presets auto
│   │   ├── sections/                   # PortfolioLayout, PortfolioNav, SkyClockHud, vues épurées
│   │   ├── motion/                     # IntroCurtain & View Transitions API
│   │   └── data/                       # Registre unifié + 15 systèmes Data Science
│   ├── projects/                       # Modèles, catalogue curé et service Supabase
│   ├── github/                         # Client API REST elm-as + snapshot de repli
│   ├── team/                           # Pôles techniques & formulaire de candidature
│   ├── guestbook/                      # Livre d'or
│   ├── admin/                          # Console SysAdmin privée
│   ├── branding/                       # ElmasLogo
│   └── seo/                            # Métadonnées dynamiques & JSON-LD
└── lib/                                # Client Supabase & effets sonores Web Audio
```

---

## Contribuer

1. Lire et respecter intégralement [`ELMAS.md`](./ELMAS.md) avant toute modification.
2. Vérifier `npm run lint` et `npm run build` avant tout commit ou déploiement Netlify (`netlify.toml`).
