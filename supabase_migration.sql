-- ============================================================================
-- ELMAS CORE // DAYANA-OS WEB — MIGRATION D'INITIALISATION COMPLÈTE (SUPABASE)
-- Exécutez ce script unique dans l'éditeur SQL de votre projet Supabase.
-- Idempotent : peut être relancé sans perte ni erreur de doublon.
-- ============================================================================

BEGIN;

-- 0. Extensions requises
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table des rôles de gouvernance (Role-Based Access Control sans mot de passe)
CREATE TABLE IF NOT EXISTS system_roles (
    role_key TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    badge TEXT NOT NULL,
    can_write BOOLEAN DEFAULT false,
    can_delete BOOLEAN DEFAULT false,
    can_manage_apps BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO system_roles (role_key, label, badge, can_write, can_delete, can_manage_apps)
VALUES
    ('founder', 'Founder // Root', 'ROOT ACCESS', true, true, true),
    ('admin', 'Admin Système', 'SYS-ADMIN', true, true, true),
    ('editor', 'Éditeur Technique', 'WRITE-ONLY', true, false, false),
    ('viewer', 'Observateur', 'READ-ONLY', false, false, false)
ON CONFLICT (role_key) DO UPDATE SET
    label = EXCLUDED.label,
    badge = EXCLUDED.badge,
    can_write = EXCLUDED.can_write,
    can_delete = EXCLUDED.can_delete,
    can_manage_apps = EXCLUDED.can_manage_apps;

-- 2. Table des projets & systèmes
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    short_desc TEXT NOT NULL,
    full_desc TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Operational',
    tags TEXT[] DEFAULT '{}',
    stats JSONB DEFAULT '{}'::jsonb,
    features TEXT[] DEFAULT '{}',
    screenshots TEXT[] DEFAULT '{}',
    logo_url TEXT DEFAULT NULL,
    links JSONB DEFAULT '{}'::jsonb,
    is_new BOOLEAN DEFAULT true,
    type TEXT DEFAULT 'System',
    domain TEXT DEFAULT 'Enterprise',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Table des membres de l'équipe (Collectif Elmas Core)
CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT,
    avatar_url TEXT DEFAULT NULL,
    skills TEXT[] DEFAULT '{}',
    github_url TEXT,
    linkedin_url TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Table de liaison Projet <-> Membre
CREATE TABLE IF NOT EXISTS project_members (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    member_id UUID REFERENCES team_members(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, member_id)
);

-- 5. Table des candidatures (Recrutement d'associés)
CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role_applied TEXT NOT NULL,
    portfolio_url TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Table du journal d'audit RBAC
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_email TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Table du Livre d'or DayanaOS (Notes de l'équipage)
CREATE TABLE IF NOT EXISTS guestbook_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Activer RLS (Row Level Security)
ALTER TABLE system_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE guestbook_notes ENABLE ROW LEVEL SECURITY;

-- 9. Politiques RLS
-- Principe : la clé publique (anon) est visible dans le site, donc elle ne donne que
--   * la lecture des tables affichées publiquement ;
--   * l'insertion (sans lecture) pour le livre d'or et les candidatures.
-- Aucune politique d'écriture n'est accordée à anon ou authenticated : les modifications
-- passent par le tableau de bord Supabase ou la clé service_role (qui ignore RLS).
-- Avant de réactiver la console /sys-portal-admin, ajouter des politiques d'écriture
-- limitées au compte administrateur (par exemple via une table system_roles liée à auth.uid()).

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('system_roles', 'projects', 'team_members', 'project_members',
                        'job_applications', 'audit_logs', 'guestbook_notes')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END $$;

CREATE POLICY "Public read projects" ON projects FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read team" ON team_members FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read project members" ON project_members FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read guestbook" ON guestbook_notes FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public insert guestbook" ON guestbook_notes FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(author) BETWEEN 1 AND 80 AND char_length(message) BETWEEN 1 AND 1000);

CREATE POLICY "Public insert applications" ON job_applications FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(full_name) BETWEEN 1 AND 120
    AND char_length(email) BETWEEN 3 AND 254
    AND char_length(message) BETWEEN 1 AND 4000
    AND status = 'pending'
  );

-- system_roles, audit_logs et la lecture de job_applications : aucune politique, donc aucun accès public.

-- 10. Buckets de stockage (avatars & downloads) : lecture publique, écriture réservée à service_role
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('avatars', 'avatars', true, 10485760)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('downloads', 'downloads', true, 209715200)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Avatar Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Admin Avatar Management" ON storage.objects;
DROP POLICY IF EXISTS "Role Avatar Management" ON storage.objects;
DROP POLICY IF EXISTS "Downloads Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Admin Downloads Management" ON storage.objects;
DROP POLICY IF EXISTS "Role Downloads Management" ON storage.objects;
DROP POLICY IF EXISTS "Public read site buckets" ON storage.objects;
CREATE POLICY "Public read site buckets" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('avatars', 'downloads'));

-- 11. Nettoyage strict des anciens logos mocks ou placeholders éventuels
UPDATE projects
SET logo_url = NULL
WHERE logo_url LIKE '%DA-1%'
   OR logo_url LIKE '%DA-2%'
   OR logo_url LIKE '%Nouvelle DA%'
   OR logo_url LIKE '%elmas-dev%'
   OR logo_url LIKE '%ai-recruit%'
   OR logo_url LIKE '%placehold.co%'
   OR logo_url LIKE '%placeholder%'
   OR logo_url LIKE '%unsplash.com%';

UPDATE projects
SET screenshots = '{}'::text[]
WHERE array_to_string(screenshots, ',') LIKE '%unsplash.com%'
   OR array_to_string(screenshots, ',') LIKE '%DA-1%'
   OR array_to_string(screenshots, ',') LIKE '%DA-2%'
   OR array_to_string(screenshots, ',') LIKE '%ai-recruit%'
   OR array_to_string(screenshots, ',') LIKE '%placehold.co%';

UPDATE team_members
SET avatar_url = NULL
WHERE avatar_url LIKE '%placeholder%'
   OR avatar_url LIKE '%placehold.co%'
   OR avatar_url LIKE '%ai-recruit%'
   OR avatar_url LIKE '%elmas-dev%'
   OR avatar_url LIKE '%unsplash.com%';

-- 11b. Purge des projets placeholders, vides ou retirés du catalogue actif
DELETE FROM projects
WHERE slug IN (
  'netguard', 'ai-recrut', 'ai-recruit', 'neural-recruit',
  'med-connect', 'bio-archive-icd10', 'datasci-os', 'scholarly-erp',
  'ghost-shard', 'orion-os', 'vanguard-sec', 'morphic',
  'commit-sonata', 'helios-vision', 'helix-cognitive', 'pulse-ui',
  'zenith-quantum', 'kripton', 'aether', 'daloamarket'
);

-- 12. Insertion des 15 projets réels curés depuis https://github.com/elm-as
INSERT INTO projects (slug, title, category, short_desc, full_desc, status, tags, stats, features, screenshots, logo_url, links, is_new, type, domain)
VALUES
(
  'openstats',
  'OpenStats — Studio Statistique Souverain',
  'Data & AI',
  'Suite analytique desktop open-source (Python, DuckDB, SciPy) pour statistiques inférentielles et exploration locale sans cloud.',
  'Station d''analyse statistique et économétrique exécutée intégralement en local. OpenStats embarque DuckDB, SciPy et des tests paramétriques/non-paramétriques reproductibles avec export natif Windows (.exe v1.0.0-rc.2).',
  'Operational',
  '{"Python", "DuckDB", "SciPy", "Statistics", "Desktop"}',
  '{"Release": "v1.0.0-rc.2", "Moteur": "DuckDB + SciPy", "Exécution": "100% Local"}'::jsonb,
  '{"Tests statistiques paramétriques, non-paramétriques et intervalles bootstrap", "Ingestion haute vitesse CSV/Parquet via DuckDB embarqué", "Pipeline reproductible exportable sans dépendance cloud", "Binaire Windows autonome packagé via PyInstaller"}',
  '{"/projects/openstats.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/OpenStats", "exe": "https://github.com/elm-as/OpenStats/releases/latest", "docs": "https://github.com/elm-as/OpenStats#readme"}'::jsonb,
  true,
  'System',
  'Data Science'
),
(
  'dm-dd',
  'DaloaMarket & DaloaDelivery (DM & DD)',
  'Production Systems',
  'Écosystème e-commerce et logistique au dernier kilomètre en production (Web, Google Play, Escrow DaloaPay & Dispatch temps réel).',
  'Plateforme multi-services unifiant DaloaMarket-v2, les applications mobiles DaloaMarket-App (Google Play Live) et DaloaDelivery-App, le portail logistique DaloaDelivery, le microservice séquestre DaloaPay et la documentation VitePress officielle.',
  'Operational',
  '{"TypeScript", "PostgreSQL RLS", "Escrow", "Mobile", "Production"}',
  '{"Modules": "6 Dépôts", "Store": "Google Play Live", "Paiement": "Escrow RLS"}'::jsonb,
  '{"Marketplace temps réel connectant commerçants et acheteurs à Daloa", "Dispatch de coursiers et suivi géolocalisé au dernier kilomètre (DaloaDelivery)", "Microservice de séquestre financier, webhooks et payouts (DaloaPay)", "Portail documentaire VitePress & monitoring Upptime automatisé"}',
  '{"/projects/dm-dd.png"}',
  NULL,
  '{"website": "https://daloamarket.com", "demo": "https://delivery.daloamarket.com", "playstore": "https://play.google.com/store/apps/details?id=com.daloamarket.app", "github": "https://github.com/elm-as/DaloaMarket-v2", "docs": "https://github.com/elm-as/docs.daloamarket.ci"}'::jsonb,
  true,
  'Mobile',
  'FinTech & Logistics'
),
(
  'nerdsbattle',
  'NerdsBattle — Arène Éducative Compétitive',
  'Production Systems',
  'Plateforme mobile et moteur temps réel de duels de révisions scolaires (Flutter, Supabase, WebSockets & microservice IA).',
  'Écosystème EdTech compétitif structuré en trois dépôts complémentaires : le client mobile Flutter (NerdsBattle_app), le noyau temps réel et classement ELO (NerdsBattle) et le microservice de génération adaptative (nerdsbattle-ai-service).',
  'Operational',
  '{"Flutter", "Dart", "Supabase", "Node.js", "EdTech"}',
  '{"Modules": "3 Dépôts", "Client": "Flutter + APK", "Mode": "Duels Temps Réel"}'::jsonb,
  '{"Matchmaking compétitif et duels chronométrés en temps réel", "Application mobile Flutter avec persistance et classement Supabase", "Microservice dédié de calibration et génération de questions (nerdsbattle-ai-service)", "Build Android distribué directement depuis le dépôt principal"}',
  '{"/projects/nerdsbattle.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/NerdsBattle", "apk": "https://github.com/elm-as/NerdsBattle/blob/main/nerdsbattle.apk", "docs": "https://github.com/elm-as/NerdsBattle_app"}'::jsonb,
  true,
  'Mobile',
  'EdTech'
),
(
  'lsfb-live',
  'LSFB Live — Reconnaissance Langue des Signes',
  'Data & AI',
  'Pipeline temps réel de reconnaissance de la langue des signes par vision par ordinateur et estimation squelettique.',
  'Système Python de vision par ordinateur exploitant la capture vidéo temps réel et l''extraction de points clés corporels pour traduire et classifier des séquences de langue des signes.',
  'Operational',
  '{"Python", "Computer Vision", "MediaPipe", "Real-Time"}',
  '{"Langage": "Python", "Latence": "Temps Réel", "Domaine": "Accessibilité"}'::jsonb,
  '{"Extraction de landmarks mains/visage/posture en flux continu", "Classification séquentielle optimisée pour webcam standard"}',
  '{"/projects/lsfb-live.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/lsfb-live"}'::jsonb,
  false,
  'AI',
  'Accessibility'
),
(
  'escode',
  'ESCode — Éditeur & Runtime Léger',
  'System Architecture',
  'Environnement de développement et d''exécution TypeScript haute vélocité orienté ergonomie clavier.',
  'Outil développeur conçu en TypeScript pour offrir une édition de code réactive, un outillage modulaire et une exécution directe sans lourdeur.',
  'Operational',
  '{"TypeScript", "IDE", "Developer Tools"}',
  '{"Langage": "TypeScript", "Empreinte": "Légère", "Focus": "Productivité"}'::jsonb,
  '{"Architecture modulaire centrée sur le flux clavier", "Exécution et retour diagnostic immédiat"}',
  '{"/projects/escode.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/ESCode"}'::jsonb,
  false,
  'System',
  'Developer Tools'
),
(
  'kiln',
  'Kiln — Moteur 2D C++17 & Jeu Lueur',
  'System Architecture',
  'Moteur 2D natif écrit en C++17 (Win32 + OpenGL 3.3, zéro dépendance externe) accompagné du jeu Lueur.',
  'Rendu matériel OpenGL 3.3 pur sur couche Win32 sans framework tiers. Kiln démontre la maîtrise bas-niveau de la boucle de jeu, des shaders et de la gestion mémoire manuelle.',
  'In Progress',
  '{"C++17", "OpenGL 3.3", "Win32", "Game Engine"}',
  '{"Dépendances": "Zéro", "Rendu": "OpenGL 3.3", "Cible": "60 FPS Natif"}'::jsonb,
  '{"Abstraction fenêtre/contexte Win32 écrite from scratch", "Pipeline de rendu 2D OpenGL 3.3 et démonstrateur Lueur"}',
  '{"/projects/kiln.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/Kiln"}'::jsonb,
  true,
  'System',
  'Graphics'
),
(
  'klasnet',
  'KlasNet — Plateforme Collaborative Académique',
  'Production Systems',
  'Réseau structuré par filières pour le partage de ressources, exercices et coordination étudiante.',
  'Application web TypeScript conçue pour centraliser les supports de cours, structurer les promotions académiques et fluidifier la collaboration entre étudiants.',
  'Operational',
  '{"TypeScript", "EdTech", "Web Platform"}',
  '{"Langage": "TypeScript", "Domaine": "Éducation", "Accès": "Web"}'::jsonb,
  '{"Indexation par filière, niveau et matière", "Partage structuré de documents et annales"}',
  '{"/projects/klasnet.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/KlasNet"}'::jsonb,
  false,
  'Web Application',
  'Education'
),
(
  'hydrogen',
  'Hydrogen — Runtime & Systèmes Rust',
  'System Architecture',
  'Exploration systèmes et architecture bas-niveau haute performance développée en Rust.',
  'Projet R&D consacré à la conception de briques systèmes déterministes en Rust, mettant l''accent sur la sûreté mémoire et l''isolation.',
  'In Progress',
  '{"Rust", "Systems", "Runtime"}',
  '{"Langage": "Rust", "Sûreté": "Zero-UB", "Statut": "R&D Lab"}'::jsonb,
  '{"Gestion mémoire déterministe sans garbage collector", "Architecture modulaire orientée faible latence"}',
  '{"/projects/hydrogen.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/Hydrogen"}'::jsonb,
  false,
  'System',
  'Systems'
),
(
  'gateshield',
  'GateShield — Reverse-Proxy Défensif Go',
  'Security Concepts',
  'Reverse-proxy HTTP défensif avec rate-limiting Token Bucket, protection anti-Slowloris et télémétrie temps réel.',
  'Passerelle réseau écrite en Go protégeant les services amont contre les rafales abusives et attaques par épuisement de connexions lentes, avec observabilité directe.',
  'Operational',
  '{"Go", "Reverse-Proxy", "Token Bucket", "Cybersecurity"}',
  '{"Langage": "Go", "Algorithme": "Token Bucket", "Protection": "Anti-Slowloris"}'::jsonb,
  '{"Limitation de débit par client via Token Bucket concurrent", "Timeouts stricts anti-Slowloris et télémétrie HTTP temps réel"}',
  '{"/projects/gateshield.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/GateShield"}'::jsonb,
  true,
  'System',
  'Security'
),
(
  'netsentinel',
  'NetSentinel — Sonde Réseau & Z-Score Go',
  'Security Concepts',
  'Sonde passive d''analyse de flux TCP/IP et détection statistique d''anomalies réseau (Welford & Z-Score).',
  'Outil d''inspection réseau en Go calculant en streaming la variance de Welford et les scores Z sur les paquets TCP/IP afin de signaler les dérives de trafic.',
  'Operational',
  '{"Go", "TCP/IP", "PCAP", "Anomaly Detection"}',
  '{"Langage": "Go", "Méthode": "Welford + Z-Score", "Mode": "Sonde Passive"}'::jsonb,
  '{"Calcul statistique incrémental en flux (algorithme de Welford)", "Détection d''anomalies TCP/IP sans signature statique figée"}',
  '{"/projects/netsentinel.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/NetSentinel"}'::jsonb,
  true,
  'System',
  'Security'
),
(
  'statrag',
  'StatRAG — Pipeline RAG Auditée PostgreSQL',
  'Data & AI',
  'Pipeline RAG PostgreSQL/pgvector sécurisée par RLS et évaluée par intervalles de confiance bootstrap.',
  'Architecture de génération augmentée par récupération combinant isolation stricte par Row-Level Security PostgreSQL/pgvector et évaluation statistique rigoureuse.',
  'Operational',
  '{"Python", "PostgreSQL", "pgvector", "RLS", "Bootstrap"}',
  '{"Vecteurs": "pgvector", "Sécurité": "PostgreSQL RLS", "Éval": "Bootstrap CI"}'::jsonb,
  '{"Cloisonnement multi-tenant appliqué directement via PostgreSQL RLS", "Validation empirique des métriques RAG avec intervalles bootstrap"}',
  '{"/projects/statrag.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/StatRAG"}'::jsonb,
  true,
  'AI',
  'Data Science'
),
(
  'elmasguard',
  'ElmasGuard — Linter CLI Charte ELMAS.md',
  'System Architecture',
  'Gardien automatisé et linter CLI en Go vérifiant la conformité à la charte d''ingénierie ElmasCore.',
  'Outil en ligne de commande conçu en Go pour auditer automatiquement la taille des fichiers, la complexité structurelle et les invariants définis dans ELMAS.md.',
  'Operational',
  '{"Go", "CLI", "Linter", "ELMAS.md"}',
  '{"Langage": "Go", "Cible": "Charte ELMAS.md", "Exécution": "CLI Rapide"}'::jsonb,
  '{"Audit statique des limites de lignes et règles d''architecture", "Intégration directe en pré-commit ou pipeline CI"}',
  '{"/projects/elmasguard.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/elmasguard"}'::jsonb,
  false,
  'System',
  'Developer Tools'
),
(
  'datascience-hub',
  'DataScience Hub — Recherche & ML Compétitif',
  'Data & AI',
  'Hub centralisant 5 systèmes d''analyse et de ML (Pneumonia ResNet-18, PCCF Kaggle, ISML, GCMDL, GGVCF).',
  'Portail unifié regroupant les travaux de recherche appliquée et modélisation quantitative d''ElmasCore : diagnostic radiographique pédiatrique, détection de fraude bancaire, psychométrie sur 4 500 étudiants et dynamique de liquidité crypto sur 1 000 actifs.',
  'Operational',
  '{"Python", "PyTorch", "Grad-CAM", "Quantitative Research"}',
  '{"Projets": "5 Études", "Imagerie": "ResNet-18", "Marchés": "1 000 Actifs"}'::jsonb,
  '{"Pneumonia : diagnostic radiologique ResNet-18 & explicabilité Grad-CAM", "ISML & GCMDL : études empiriques 4 500 étudiants et 1 000 actifs crypto", "PCCF & GGVCF : détection de fraude Kaggle S6E11 et modélisation multi-pays"}',
  '{"/projects/datascience-hub.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/DataScience"}'::jsonb,
  true,
  'AI',
  'Data Science'
),
(
  '4myheart',
  '4myHeart — Simulations Physiques Génératives',
  'Data & AI',
  'Programmes courts génératifs et simulations physiques mathématiques au format 9:16 écrits en C et Python.',
  'Collection d''expériences visuelles et mathématiques mêlant physique numérique, rendu Pygame et calcul C haute fréquence.',
  'In Progress',
  '{"Python", "C", "Physics Simulation", "Generative Art"}',
  '{"Langages": "Python + C", "Format": "9:16", "Étoiles": "2 GitHub"}'::jsonb,
  '{"Simulations physiques et géométrie générative temps réel", "Modules critiques accélérés en C couplés à Python/Pygame"}',
  '{"/projects/4myheart.png"}',
  NULL,
  '{"github": "https://github.com/elm-as/4myHeart"}'::jsonb,
  false,
  'System',
  'Creative Coding'
),
(
  'dayana-os',
  'ElmasCore — DayanaOS Web',
  'System Architecture',
  'Station de travail interactive macOS-inspired et vitrine officielle d''Elmas Core (React 19, TypeScript, Tailwind v4, Supabase).',
  'Interface bureau unifiée d''Elmas Core exposant le registre système, les laboratoires locaux (Shamir GF(256), Vector Kernel, Stegano LSB), le terminal interactif et la console SysAdmin RBAC.',
  'Operational',
  '{"React 19", "TypeScript", "Tailwind v4", "Supabase"}',
  '{"Port": "3000", "Charte": "ELMAS.md", "Cible": "elmas.solutions"}'::jsonb,
  '{"Environnement multi-fenêtres avec Dock, barre de menus et raccourcis", "Synchronisation hybride GitHub elm-as et base PostgreSQL Supabase"}',
  '{"/projects/dayana-os.png"}',
  NULL,
  '{"website": "https://elmas.solutions", "github": "https://github.com/elm-as/ElmasCore"}'::jsonb,
  true,
  'System',
  'Enterprise'
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  short_desc = EXCLUDED.short_desc,
  full_desc = EXCLUDED.full_desc,
  status = EXCLUDED.status,
  tags = EXCLUDED.tags,
  stats = EXCLUDED.stats,
  features = EXCLUDED.features,
  screenshots = EXCLUDED.screenshots,
  logo_url = NULL,
  links = EXCLUDED.links,
  is_new = EXCLUDED.is_new,
  type = EXCLUDED.type,
  domain = EXCLUDED.domain;

-- 13. Insertion des membres du Collectif Elmas Core
INSERT INTO team_members (name, role, bio, avatar_url, skills, github_url, linkedin_url, order_index)
SELECT
  'Elmas Tresor',
  'Architecte Systèmes & Data // Founder',
  'Concepteur de DayanaOS et fondateur d''Elmas Core. Spécialisé dans les architectures distribuées, l''ingénierie de données et les systèmes souverains.',
  NULL,
  '{"Architecture Système", "Rust / Tauri", "React & TypeScript", "Data Science", "PostgreSQL / Supabase"}',
  'https://github.com/elm-as',
  'https://www.linkedin.com/in/elmas-dev',
  0
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name = 'Elmas Tresor');

INSERT INTO team_members (name, role, bio, avatar_url, skills, github_url, linkedin_url, order_index)
SELECT
  'Pôle Moteurs 3D & Shaders',
  'Lead Graphics & Game Engine Associate',
  'Unité dédiée à la modélisation Blender, aux shaders GLSL procéduraux et au développement de simulations physiques sous Godot et Unity.',
  NULL,
  '{"Blender 3D", "Godot Engine", "Unity C#", "GLSL Shaders", "Physique Temps-Réel"}',
  'https://github.com/elm-as',
  NULL,
  1
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name = 'Pôle Moteurs 3D & Shaders');

INSERT INTO team_members (name, role, bio, avatar_url, skills, github_url, linkedin_url, order_index)
SELECT
  'Pôle Architectures Mobiles',
  'Lead Mobile & Offline-First Associate',
  'Ingénierie d''applications mobiles natives et multiplateformes conçues pour résister aux coupures réseau avec synchronisation locale.',
  NULL,
  '{"Flutter / Dart", "Kotlin", "Swift", "IndexedDB / SQLite", "State Sync"}',
  'https://github.com/elm-as',
  NULL,
  2
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name = 'Pôle Architectures Mobiles');

INSERT INTO team_members (name, role, bio, avatar_url, skills, github_url, linkedin_url, order_index)
SELECT
  'Pôle Cryptographie & Sécurité',
  'Security & Zero-Trust Researcher',
  'Recherche appliquée en partage de secrets (Shamir SSS), stéganographie LSB, isolation WebAssembly et audit de politiques RLS.',
  NULL,
  '{"Shamir GF(256)", "Stéganographie LSB", "WebAssembly", "Zero-Trust", "Audit RLS"}',
  'https://github.com/elm-as',
  NULL,
  3
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE name = 'Pôle Cryptographie & Sécurité');

-- 14. Liaison automatique des membres aux projets
INSERT INTO project_members (project_id, member_id)
SELECT p.id, t.id
FROM projects p, team_members t
WHERE t.name = 'Elmas Tresor'
ON CONFLICT DO NOTHING;

-- 15. Notes initiales du Livre d'or DayanaOS
INSERT INTO guestbook_notes (author, message)
SELECT 'Farouk / Creative Dev', 'Masterclass de design et fluidité. Le feeling OS est ultra propre.'
WHERE NOT EXISTS (SELECT 1 FROM guestbook_notes WHERE author = 'Farouk / Creative Dev');

COMMIT;
