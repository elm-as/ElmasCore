# Elmas Core — DayanaOS Web

> Station de travail interactive macOS-inspired et registre officiel des systèmes, recherches Data/IA et productions du collectif **Elmas Core**.

**Stack :** React 19 · TypeScript · Tailwind CSS v4 · Motion (`motion/react`) · Lucide · Supabase · Vite 6

---

## Aperçu

**DayanaOS Web** est l'interface bureau officielle d'Elmas Core. Elle regroupe dans un environnement multi-fenêtres le registre des projets réels issus de [`github.com/elm-as`](https://github.com/elm-as), les laboratoires locaux (`Shamir GF(256)`, `Vector Kernel`, `Stegano LSB`), les moteurs 3D/systèmes, le terminal interactif et la console SysAdmin RBAC.

- 🌐 **Site live :** [elmas.solutions](https://elmas.solutions)
- 🐙 **GitHub officiel :** [github.com/elm-as](https://github.com/elm-as)
- 📜 **Charte d'ingénierie :** [`ELMAS.md`](./ELMAS.md) (organisation par domaine métier, <= 350 lignes/fichier, <= 3 paramètres/fonction, gestion explicite des erreurs, `tabular-nums`)
- 🗄️ **Backend & Migration :** Supabase PostgreSQL + RLS via [`supabase_migration.sql`](./supabase_migration.sql)

---

## Lancer en local

**Prérequis :** Node.js 18+

```bash
# 1. Installer les dépendances
npm install

# 2. Copier les variables d'environnement
cp .env.example .env.local
# Optionnel : remplir VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY
# Sans variables Supabase, DayanaOS fonctionne proprement sur le catalogue curé local.

# 3. Lancer le serveur de développement
npm run dev
```

L'application est accessible sur **`http://localhost:3000`**.

---

## Scripts disponibles

| Script | Description |
|---|---|
| `npm run dev` | Démarre Vite sur `http://localhost:3000` (`--host=0.0.0.0`) |
| `npm run lint` | Vérification statique TypeScript (`tsc --noEmit`) |
| `npm run gen:og` | Génère `public/og-default.png` depuis `public/og-source.svg` (`@resvg/resvg-js`) |
| `npm run build` | Exécute `prebuild` (`gen:og`), `vite build` et `scripts/prerender.mjs` |
| `npm run preview` | Prévisualise le bundle `dist/` en local |
| `npm run sync:github` | Met à jour `src/domains/github/elm-as-snapshot.json` depuis l'API GitHub `elm-as` |

---

## Intégration GitHub `elm-as` & Sécurité

- **Côté navigateur (`src/domains/github/github-elmas-service.ts`) :** interroge l'API REST publique sans authentification (`https://api.github.com/users/elm-as` et `/repos?per_page=100&sort=updated`) avec un cache local TTL de 30 minutes et un repli déterministe sur `src/domains/github/elm-as-snapshot.json`.
- **Côté Node (`scripts/sync-github.mjs`) :** lit optionnellement `process.env.GITHUB_TOKEN` (jamais préfixé par `VITE_`, jamais embarqué dans `src/` ni dans `dist/`) pour rafraîchir le snapshot local sans limite de quota.

---

## Architecture (`src/domains/`)

```text
ElmasCore/
├── ELMAS.md                          # Charte d'ingénierie non négociable
├── supabase_migration.sql            # Schéma SQL, purge des placeholders & seed curé
├── scripts/
│   ├── generate-og.mjs               # Génération image OpenGraph
│   ├── prerender.mjs                 # Prerendering statique des routes
│   └── sync-github.mjs               # Synchronisation snapshot elm-as (Node-only)
└── src/
    ├── App.tsx                       # Routeur SPA -> <Home initialApp="..." />
    ├── index.css                     # Tokens Tailwind v4 & utilitaires
    ├── lib/
    │   ├── supabase.ts               # Client Supabase + isSupabaseConfigured()
    │   ├── soundFx.ts                # Synthétiseur Web Audio API procédural
    │   └── theme.ts                  # Gestion du thème
    ├── pages/
    │   └── Home.tsx                  # Orchestrateur léger DayanaOS
    ├── domains/
    │   ├── branding/                 # ElmasLogo
    │   ├── github/                   # github-types, github-elmas-service, elm-as-snapshot.json
    │   ├── projects/                 # project-types, curated-*, projects-service, project-links
    │   ├── team/                     # team-types, team-service
    │   ├── guestbook/                # guestbook-service
    │   ├── admin/                    # admin-types, admin-service
    │   └── seo/                      # seo-schemas, use-seo
    └── components/
        ├── desktop/                  # Shell macOS (MenuBar, Dock, Window, Shortcuts, fenêtres)
        ├── admin/                    # Onglets console SysAdmin RBAC
        └── layout/                   # CustomCursor
```

---

## Déploiement & Base de données

1. Exécuter [`supabase_migration.sql`](./supabase_migration.sql) dans l'éditeur SQL Supabase pour initialiser les tables, nettoyer les anciens slugs placeholders et synchroniser le catalogue curé `elm-as`.
2. Lancer `npm run lint && npm run build` pour produire `dist/` (prêt pour Netlify via `netlify.toml`).
