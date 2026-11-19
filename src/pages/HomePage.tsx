import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { navigateWithTransition } from '../domains/portfolio/motion/view-transition';
import HeroStage from '../domains/portfolio/sections/HeroStage';
import KineticMarquee from '../domains/portfolio/sections/KineticMarquee';
import { getOrganizationSchema, getWebSiteSchema } from '../domains/seo/seo-schemas';
import { useSeo } from '../domains/seo/use-seo';

interface HomePageProps {
  totalProjects: number;
  totalStars: number;
}

const CHAPTER_LINKS = [
  {
    path: '/projects',
    code: '01',
    title: 'Systèmes & Produits',
    desc: 'OpenStats, DaloaMarket & Delivery, NerdsBattle, moteur C++17 Kiln et sécurité Go/Rust.',
  },
  {
    path: '/datascience',
    code: '02',
    title: 'DataScience Hub (11 dépôts)',
    desc: 'Monographies Kaggle, économétrie causale, imagerie ResNet-18, survie NASA et ROI bancaire.',
  },
  {
    path: '/studio',
    code: '03',
    title: 'Studio & Manifeste',
    desc: 'Pôles techniques, membres associés, charte ELMAS.md et candidatures.',
  },
  {
    path: '/contact',
    code: '04',
    title: 'Contact & Livre d’or',
    desc: 'Échanger autour d’une architecture critique ou laisser une note dans le registre Supabase.',
  },
] as const;

/**
 * Concise editorial landing tab: 3D liquid-chrome WebGL hero, kinetic ribbon, and chapter gateway.
 */
export default function HomePage({ totalProjects, totalStars }: HomePageProps) {
  const navigate = useNavigate();

  useSeo({
    title: 'Elmas Tresor Oulobo — ElmasCore | Systèmes, Data Science & Ingénierie Créative',
    description:
      'Portfolio multi-onglets d’Elmas Tresor Oulobo et du studio ElmasCore : systèmes souverains, 11 dépôts Data Science et moteurs 2D/3D.',
    keywords: ['ElmasCore', 'Elmas Tresor Oulobo', 'Portfolio', 'Data Science', 'Rust', 'C++', 'WebGL'],
    jsonLd: [getOrganizationSchema(), getWebSiteSchema()],
  });

  const openTab = (path: string) => {
    navigateWithTransition(() => navigate(path), 'portfolio-main');
  };

  return (
    <>
      <HeroStage
        totalProjects={totalProjects}
        totalStars={totalStars}
        onExploreWork={() => openTab('/projects')}
      />

      <KineticMarquee />

      <section className="py-20 px-5 sm:px-8 md:px-12 bg-[#F5F4F0] border-b border-[#0A0A0D]/12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-end justify-between pb-8 border-b border-[#0A0A0D]/12">
            <h2 className="font-editorial text-4xl md:text-5xl text-[#0A0A0D]">
              Explorer par <em className="italic text-[#0A0A0D]/68">chapitre</em>
            </h2>
            <span className="font-mono text-xs text-[#71717A]">4 sections dédiées</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#0A0A0D]/12 border-x border-b border-[#0A0A0D]/12">
            {CHAPTER_LINKS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => openTab(item.path)}
                data-cursor="expand"
                className="group bg-[#FFFFFF] p-8 md:p-10 text-left flex flex-col justify-between gap-8 hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#71717A] group-hover:text-[#A1A1AA] tabular-nums">
                    {item.code}
                  </span>
                  <ArrowUpRight
                    className="w-5 h-5 text-[#71717A] group-hover:text-[#F5F4F0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="font-editorial text-3xl md:text-4xl text-[#0A0A0D] group-hover:text-[#F5F4F0]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#52525B] group-hover:text-[#A1A1AA] leading-relaxed max-w-[46ch]">
                    {item.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
