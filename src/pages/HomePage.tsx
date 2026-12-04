import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { GitHubSnapshot } from '../domains/github/github-types';
import { navigateWithTransition } from '../domains/portfolio/motion/view-transition';
import {
  SoftwareBrandLogo,
  type SoftwareLogoId,
} from '../domains/portfolio/sections/SoftwareBrandLogos';
import { DATASCIENCE_SYSTEMS } from '../domains/portfolio/data/datascience-showcase';
import { getOrganizationSchema, getWebSiteSchema } from '../domains/seo/seo-schemas';
import { useSeo } from '../domains/seo/use-seo';

interface HomePageProps {
  totalProjects: number;
  totalStars: number;
  githubSnapshot: GitHubSnapshot;
}

const HERO_LOGOS: Array<{ id: SoftwareLogoId; label: string }> = [
  { id: 'excel', label: 'Excel' },
  { id: 'powerbi', label: 'Power BI' },
  { id: 'stata', label: 'Stata' },
  { id: 'eviews', label: 'EViews' },
  { id: 'r-studio', label: 'R' },
  { id: 'python', label: 'Python' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'postgres', label: 'PostgreSQL' },
  { id: 'supabase', label: 'Supabase' },
  { id: 'rust', label: 'Rust' },
  { id: 'go', label: 'Go' },
  { id: 'flutter', label: 'Flutter' },
];

/**
 * Pure, airy sheer-glass centerpiece leaving the animated 3D sunset meadow wide open.
 */
export default function HomePage({
  totalProjects,
  githubSnapshot,
}: HomePageProps) {
  const navigate = useNavigate();

  useSeo({
    title: 'Elmas Tresor Oulobo (ElmasCore) | Systèmes, Data Science & Ingénierie Créative',
    description:
      'Portfolio d’Elmas Tresor Oulobo et du studio ElmasCore : architectures systèmes, Data Science (Excel, Power BI, Stata, EViews, Python) et moteurs natifs.',
    keywords: [
      'ElmasCore',
      'Elmas Tresor Oulobo',
      'Data Science',
      'Excel',
      'Power BI',
      'Stata',
      'EViews',
      'Python',
      'Rust',
    ],
    jsonLd: [getOrganizationSchema(), getWebSiteSchema()],
  });

  const openRoute = (path: string) => {
    navigateWithTransition(() => navigate(path), 'portfolio-main');
  };

  const publicRepos = githubSnapshot.profile.publicRepos || 54;

  return (
    <section className="meadow-enter meadow-panel w-full max-w-[540px] p-6 sm:p-8 text-center space-y-4">
      <h1
        className="font-editorial text-[#FAF6EE] leading-[0.96]"
        style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
      >
        Elmas Tresor Oulobo
      </h1>

      <p className="text-xs sm:text-sm text-[#FAF6EE]/82 leading-relaxed max-w-[40ch] mx-auto">
        Ingénierie logicielle, systèmes natifs et modélisation statistique.
      </p>

      <div className="flex items-center justify-center gap-3.5 font-mono text-[11px] text-[#FAF6EE]/70 tabular-nums pt-0.5">
        <span>{totalProjects} projets</span>
        <span aria-hidden="true">·</span>
        <span>{DATASCIENCE_SYSTEMS.length} études Data</span>
        <span aria-hidden="true">·</span>
        <a
          href="https://github.com/elm-as"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FAF6EE]/90 hover:text-[#FBBF24] transition-colors"
        >
          {publicRepos} dépôts GitHub
        </a>
      </div>

      {/* Minimalist Official Brand Logos Row (No nested box, no clutter) */}
      <div className="pt-1 pb-0.5 flex flex-wrap items-center justify-center gap-3.5">
        {HERO_LOGOS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openRoute('/skills')}
            title={item.label}
            aria-label={item.label}
            className="opacity-85 hover:opacity-100 hover:scale-110 transition-all cursor-pointer"
          >
            <SoftwareBrandLogo id={item.id} className="w-5 h-5" />
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2.5 pt-1.5">
        <button
          type="button"
          onClick={() => openRoute('/projects')}
          className="px-4 py-2 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
        >
          Projets
        </button>
        <button
          type="button"
          onClick={() => openRoute('/datascience')}
          className="px-4 py-2 rounded-full meadow-input text-xs font-medium text-[#FAF6EE] hover:border-[#FAF6EE]/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
        >
          Data Science
        </button>
        <button
          type="button"
          onClick={() => openRoute('/skills')}
          className="px-4 py-2 rounded-full meadow-input text-xs font-medium text-[#FAF6EE] hover:border-[#FAF6EE]/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
        >
          Skills
        </button>
      </div>
    </section>
  );
}
