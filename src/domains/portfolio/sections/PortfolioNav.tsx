import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ElmasLogo } from '../../branding/ElmasLogo';
import { navigateWithTransition } from '../motion/view-transition';

const NAV_TABS = [
  { path: '/', label: 'Accueil', match: (p: string) => p === '/' },
  { path: '/projects', label: 'Projets', match: (p: string) => p.startsWith('/projects') },
  { path: '/datascience', label: 'Data Science', match: (p: string) => p.startsWith('/datascience') },
  { path: '/skills', label: 'Skills & Stats', match: (p: string) => p.startsWith('/skills') },
  {
    path: '/studio',
    label: 'Studio',
    match: (p: string) => ['/studio', '/team', '/about', '/join'].some((k) => p.startsWith(k)),
  },
  { path: '/contact', label: 'Contact', match: (p: string) => p.startsWith('/contact') },
] as const;

/**
 * Featherlight pill navigation floating cleanly at the top of the sky.
 */
export default function PortfolioNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleTabClick = (targetPath: string) => {
    if (pathname === targetPath) return;
    navigateWithTransition(() => navigate(targetPath), 'portfolio-main');
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleTabClick('/')}
          className="flex items-center gap-2 text-[#FAF6EE] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
        >
          <ElmasLogo className="w-4 h-4 text-[#FAF6EE]" />
          <span className="text-xs font-semibold tracking-tight">ElmasCore</span>
        </button>

        <nav aria-label="Navigation principale" className="hidden sm:flex items-center gap-0.5 p-1 meadow-pill">
          {NAV_TABS.map((tab) => {
            const active = tab.match(pathname);
            return (
              <button
                key={tab.path}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleTabClick(tab.path)}
                className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24] ${
                  active
                    ? 'bg-[#FAF6EE] text-[#120E14] font-semibold'
                    : 'text-[#FAF6EE]/80 hover:text-[#FAF6EE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <a
          href="https://github.com/elm-as"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1 meadow-pill text-xs text-[#FAF6EE]/85 hover:text-[#FAF6EE] transition-colors"
        >
          <span>GitHub</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      <nav
        aria-label="Navigation mobile"
        className="sm:hidden flex items-center justify-between gap-1 mx-4 px-2 py-1 meadow-pill overflow-x-auto"
      >
        {NAV_TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <button
              key={tab.path}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => handleTabClick(tab.path)}
              className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap cursor-pointer ${
                active ? 'bg-[#FAF6EE] text-[#120E14] font-semibold' : 'text-[#FAF6EE]/80'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
