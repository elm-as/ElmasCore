import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ElmasLogo } from '../../branding/ElmasLogo';
import { navigateWithTransition } from '../motion/view-transition';

export interface NavTabItem {
  path: string;
  label: string;
  match: (pathname: string) => boolean;
}

const NAV_TABS: NavTabItem[] = [
  { path: '/', label: 'Accueil', match: (p) => p === '/' },
  { path: '/projects', label: 'Systèmes', match: (p) => p.startsWith('/projects') },
  { path: '/datascience', label: 'Data Science', match: (p) => p.startsWith('/datascience') },
  {
    path: '/studio',
    label: 'Studio',
    match: (p) => ['/studio', '/team', '/about', '/skills', '/join'].some((k) => p.startsWith(k)),
  },
  { path: '/contact', label: 'Contact', match: (p) => p.startsWith('/contact') },
];

/**
 * Light architectural studio navigation bar with active tab indicator,
 * mobile tab strip, and native CSS scroll-timeline progress hairline.
 */
export default function PortfolioNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (CSS.supports('animation-timeline', 'scroll()')) return;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [pathname]);

  const handleTabClick = (targetPath: string) => {
    if (pathname === targetPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigateWithTransition(() => navigate(targetPath), 'portfolio-main');
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#F5F4F0]/88 backdrop-blur-md border-b border-[#0A0A0D]/10 text-[#0A0A0D]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleTabClick('/')}
          className="flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
        >
          <ElmasLogo className="w-6 h-6 text-[#0A0A0D]" />
          <span className="text-sm font-semibold tracking-tight text-[#0A0A0D]">ElmasCore</span>
        </button>

        <nav aria-label="Navigation par onglets" className="hidden md:flex items-center gap-9 h-full">
          {NAV_TABS.map((tab) => {
            const active = tab.match(pathname);
            return (
              <button
                key={tab.path}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleTabClick(tab.path)}
                className={`relative h-full inline-flex items-center text-[13px] font-medium border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D] ${
                  active
                    ? 'border-[#0A0A0D] text-[#0A0A0D]'
                    : 'border-transparent text-[#63636A] hover:text-[#0A0A0D]'
                }`}
              >
                <span className="roll-link h-5">
                  <span className="roll-link-track">
                    <span className="h-5 leading-5">{tab.label}</span>
                    <span aria-hidden="true" className="h-5 leading-5 font-editorial italic text-base">
                      {tab.label}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <a
          href="https://github.com/elm-as"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="expand"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0A0A0D] border-b border-[#0A0A0D]/30 pb-0.5 hover:border-[#0A0A0D] transition-colors focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
        >
          <span>GitHub</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <nav
        aria-label="Navigation mobile"
        className="md:hidden flex items-center justify-between gap-2 px-4 overflow-x-auto border-t border-[#0A0A0D]/10"
      >
        {NAV_TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <button
              key={tab.path}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => handleTabClick(tab.path)}
              className={`py-2.5 text-[11px] font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#0A0A0D] text-[#0A0A0D]'
                  : 'border-transparent text-[#63636A] hover:text-[#0A0A0D]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div aria-hidden="true" className="portfolio-scroll-progress h-[1.5px] w-full bg-[#0A0A0D]" />
    </header>
  );
}
