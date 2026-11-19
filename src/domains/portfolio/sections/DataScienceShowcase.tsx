import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  DATASCIENCE_SYSTEMS,
  type DataScienceDomainFilter,
} from '../data/datascience-showcase';

const DS_FILTERS: DataScienceDomainFilter[] = [
  'Tous',
  'Finance & Risque',
  'Santé & Clinique',
  'Énergie & Industrie',
  'Psychométrie & NLP',
];

/**
 * Contrast-inverted gallery-chalk chapter (#F3F2EE) showcasing all 11 sovereign Data Science systems.
 * Hovering any row sweeps cleanly into obsidian ink (#08080A) with metric callouts in tabular-nums.
 */
export default function DataScienceShowcase() {
  const [activeDomain, setActiveDomain] = useState<DataScienceDomainFilter>('Tous');

  const items = useMemo(() => {
    if (activeDomain === 'Tous') return DATASCIENCE_SYSTEMS;
    return DATASCIENCE_SYSTEMS.filter((item) => item.domain === activeDomain);
  }, [activeDomain]);

  return (
    <section
      id="datascience"
      className="pt-32 md:pt-28 pb-20 px-5 sm:px-8 md:px-12 bg-[#F5F4F0] text-[#0A0A0D] border-b border-[#0A0A0D]/12 min-h-[85svh]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="scroll-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div>
            <h1
              className="font-editorial text-[#08080A] leading-[0.95]"
              style={{ fontSize: 'clamp(2.35rem, min(5.6vw, 8vh), 5.2rem)' }}
            >
              Onze systèmes souverains,
              <span className="block italic text-[#08080A]/70">zéro fuite de données.</span>
            </h1>
            <p className="mt-4 text-sm md:text-base text-[#4A4A50] max-w-[60ch] leading-relaxed">
              Chaque dépôt du hub DataScience suit la charte ELMAS.md : validation sans fuite
              temporelle, calibration hors-pli, explicabilité SHAP/Grad-CAM et économie décisionnelle.
            </p>
          </div>

          <a
            href="https://github.com/elm-as/DataScience"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="expand"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#08080A] text-xs font-semibold text-[#08080A] hover:bg-[#08080A] hover:text-[#F3F2EE] transition-colors shrink-0 self-start lg:self-auto focus-visible:outline-2 focus-visible:outline-[#08080A]"
          >
            <span>Ouvrir elm-as/DataScience</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div
          className="flex gap-5 sm:gap-6 border-b border-[#08080A]/15 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrer par domaine Data Science"
        >
          {DS_FILTERS.map((domain) => {
            const active = activeDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className={`text-xs font-semibold pb-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#08080A] ${
                  active
                    ? 'text-[#08080A] border-[#08080A]'
                    : 'text-[#63636A] border-transparent hover:text-[#08080A]'
                }`}
              >
                {domain}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-[#08080A]/15 border-b border-[#08080A]/15">
          {items.map((sys) => (
            <a
              key={sys.code}
              href={sys.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="expand"
              className="group grid grid-cols-1 lg:grid-cols-12 gap-4 items-center py-6 px-2 transition-all duration-300 hover:bg-[#08080A] hover:text-[#F3F2EE] hover:px-6 focus-visible:outline-2 focus-visible:outline-[#08080A]"
            >
              <div className="lg:col-span-2 flex items-center gap-3">
                <span className="font-mono text-xs font-semibold tracking-tight">{sys.code}</span>
                <span className="text-[11px] text-[#63636A] group-hover:text-[#8E8E93]">
                  {sys.domain}
                </span>
              </div>

              <div className="lg:col-span-5">
                <h3 className="font-editorial text-2xl md:text-3xl leading-tight">{sys.name}</h3>
                <p className="text-xs text-[#5A5A60] group-hover:text-[#9A9AA0] mt-1">
                  {sys.summary}
                </p>
              </div>

              <div className="lg:col-span-3 text-xs text-[#5A5A60] group-hover:text-[#9A9AA0]">
                {sys.dataset}
              </div>

              <div className="lg:col-span-2 flex items-center lg:justify-end justify-between gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-right">
                  {sys.headlineMetric}
                </span>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
