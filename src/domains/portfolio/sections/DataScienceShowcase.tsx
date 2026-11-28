import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DATASCIENCE_SYSTEMS } from '../data/datascience-showcase';

/**
 * Ultra-simplified, sheer-glass 15-project Data Science index (zero nested cards, zero jargon bloat).
 */
export default function DataScienceShowcase() {
  return (
    <section className="meadow-enter meadow-panel w-full max-w-[580px] p-5 sm:p-6 space-y-3">
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#FAF6EE]/14">
        <div className="flex items-baseline gap-2">
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
            Data Science
          </h1>
          <span className="font-mono text-xs text-[#FAF6EE]/60 tabular-nums">
            {DATASCIENCE_SYSTEMS.length}
          </span>
        </div>

        <a
          href="https://github.com/elm-as/DataScience"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors"
        >
          <span>Hub</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      <div className="meadow-scroll max-h-[44svh] overflow-y-auto divide-y divide-[#FAF6EE]/10 pr-1">
        {DATASCIENCE_SYSTEMS.map((sys) => (
          <a
            key={sys.code}
            href={sys.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group py-2.5 px-2 rounded-md flex items-center justify-between gap-4 hover:bg-[#FAF6EE]/[0.08] transition-colors focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
          >
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="font-mono text-[11px] text-[#FBBF24] shrink-0">{sys.code}</span>
              <span className="font-editorial text-xl text-[#FAF6EE] group-hover:text-[#FBBF24] transition-colors truncate">
                {sys.name}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-[11px] text-[#FAF6EE]/70 tabular-nums hidden sm:inline">
                {sys.headlineMetric.split('·')[0].split('(')[0].trim()}
              </span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[#FAF6EE]/45 group-hover:text-[#FBBF24] transition-colors"
                aria-hidden="true"
              />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
