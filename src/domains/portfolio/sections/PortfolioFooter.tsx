import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useMagnetic } from '../motion/use-magnetic';

/**
 * Light architectural closing chapter with monumental serif statement and magnetic circular GitHub stamp.
 */
export default function PortfolioFooter() {
  const stampMag = useMagnetic<HTMLAnchorElement>(0.32);

  return (
    <footer className="py-20 px-5 sm:px-8 md:px-12 bg-[#FFFFFF] text-[#52525B] border-t border-[#0A0A0D]/10">
      <div className="max-w-[1440px] mx-auto space-y-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14 border-b border-[#0A0A0D]/12">
          <h2
            className="font-editorial text-[#0A0A0D] leading-[0.92]"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 6.4rem)' }}
          >
            Bâtissons un système
            <span className="block italic text-[#0A0A0D]/68">qui dure.</span>
          </h2>

          <a
            ref={stampMag.ref}
            href="https://github.com/elm-as"
            target="_blank"
            rel="noopener noreferrer"
            onPointerMove={stampMag.onPointerMove}
            onPointerLeave={stampMag.onPointerLeave}
            data-cursor="expand"
            className="group relative w-32 h-32 md:w-36 md:h-36 rounded-full border border-[#0A0A0D]/30 flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#0A0A0D] overflow-hidden will-change-transform shrink-0 focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[#0A0A0D] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <span className="relative z-10 group-hover:text-[#F5F4F0] transition-colors">
              GitHub
            </span>
            <ArrowUpRight
              className="relative z-10 w-4 h-4 group-hover:text-[#F5F4F0] transition-colors"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs">
          <p className="font-mono text-[11px] text-[#71717A]">
            Elmas Tresor Oulobo · ElmasCore Studio — From Data to Systems.
          </p>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8 font-medium text-[#52525B]">
            <a
              href="mailto:elmastresoroulobo@gmail.com"
              className="hover:text-[#0A0A0D] transition-colors"
            >
              elmastresoroulobo@gmail.com
            </a>
            <a
              href="https://www.linkedin.com/in/elmas-dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0A0A0D] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/elm-as/DataScience"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0A0A0D] transition-colors"
            >
              DataScience Hub
            </a>
            <Link to="/admin" className="hover:text-[#0A0A0D] transition-colors">
              Portail Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
