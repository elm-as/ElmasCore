import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import KineticFieldCanvas from '../webgl/KineticFieldCanvas';
import { useMagnetic } from '../motion/use-magnetic';

interface HeroStageProps {
  totalProjects: number;
  totalStars: number;
  onExploreWork: () => void;
}

function formatLocalClock(): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Africa/Abidjan',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

/**
 * Luminous light architectural studio hero backed by a continuous 3D raymarched platinum/obsidian WebGL sculpture.
 */
export default function HeroStage({
  totalProjects,
  totalStars,
  onExploreWork,
}: HeroStageProps) {
  const [clock, setClock] = useState<string>(() => formatLocalClock());
  const stampMag = useMagnetic<HTMLButtonElement>(0.32);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(formatLocalClock()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex flex-col justify-between pt-[112px] md:pt-[76px] pb-5 md:pb-6 px-5 sm:px-8 md:px-12 overflow-hidden bg-[#F5F4F0] border-b border-[#0A0A0D]/12"
    >
      <KineticFieldCanvas />

      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#F5F4F0]/90 via-[#F5F4F0]/76 to-[#F5F4F0]/92 lg:bg-gradient-to-r lg:from-[#F5F4F0]/94 lg:via-[#F5F4F0]/52 lg:to-transparent"
      />

      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-between gap-3 pt-2">
        <p className="font-mono text-[11px] text-[#3F3F46] tabular-nums">
          Abidjan · Daloa<span className="hidden sm:inline"> — {clock} UTC</span>
        </p>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto my-auto py-4 md:py-6">
        <div className="max-w-4xl">
          <h1
            className="font-editorial text-[#0A0A0D] leading-[0.94] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(2.35rem, min(6.6vw, 10.4vh), 6.6rem)' }}
          >
            <span className="block overflow-hidden pb-1.5 -mb-1.5">
              <span className="block mask-rise-1">Elmas Tresor Oulobo,</span>
            </span>
            <span className="block overflow-hidden pb-1.5 -mb-1.5">
              <span className="block mask-rise-2">
                <em className="italic text-[#0A0A0D]/68">architecte</em> de
              </span>
            </span>
            <span className="block overflow-hidden pb-2.5 -mb-2.5">
              <span className="block mask-rise-3">systèmes &amp; data.</span>
            </span>
          </h1>
        </div>

        <div className="mt-5 md:mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <p className="text-sm md:text-[15px] text-[#27272A] leading-relaxed max-w-[46ch]">
            Fondateur d&apos;ElmasCore. Logiciels souverains, moteurs natifs C++17 &amp; Rust,
            plateformes mobiles en production et onze systèmes de Data Science validés sans fuite.
          </p>

          <button
            ref={stampMag.ref}
            type="button"
            onClick={onExploreWork}
            onPointerMove={stampMag.onPointerMove}
            onPointerLeave={stampMag.onPointerLeave}
            data-cursor="expand"
            className="group relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full border border-[#0A0A0D]/25 bg-[#FFFFFF]/92 shadow-[0_8px_24px_rgba(10,10,13,0.08)] flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#0A0A0D] overflow-hidden cursor-pointer will-change-transform shrink-0 focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[#0A0A0D] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <span className="relative z-10 group-hover:text-[#F5F4F0] transition-colors">
              Explorer
            </span>
            <ArrowDown
              className="relative z-10 w-4 h-4 group-hover:text-[#F5F4F0] group-hover:translate-y-0.5 transition-all"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-4 border-t border-[#0A0A0D]/12 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-6 sm:gap-10 md:gap-14">
          <div>
            <span className="text-[#52525B] block text-[11px]">Systèmes</span>
            <span className="font-mono font-medium text-[#0A0A0D] tabular-nums">{totalProjects} livrés</span>
          </div>
          <div>
            <span className="text-[#52525B] block text-[11px]">Recherche ML</span>
            <span className="font-mono font-medium text-[#0A0A0D] tabular-nums">11 dépôts souverains</span>
          </div>
          <div>
            <span className="text-[#52525B] block text-[11px]">GitHub @elm-as</span>
            <span className="font-mono font-medium text-[#0A0A0D] tabular-nums">{totalStars} étoiles</span>
          </div>
        </div>

        <span className="hidden sm:inline-block font-mono text-[11px] text-[#3F3F46] bg-[#F5F4F0]/88 backdrop-blur-sm px-2.5 py-0.5">
          From Data to Systems
        </span>
      </div>
    </section>
  );
}
