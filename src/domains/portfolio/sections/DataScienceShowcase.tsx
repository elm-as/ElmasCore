import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DATASCIENCE_SYSTEMS, type DataScienceSystemItem } from '../data/datascience-showcase';

const DOMAIN_ORDER: DataScienceSystemItem['domain'][] = [
  'Banque & Régulation',
  'Finance & Risque',
  'Santé & Clinique',
  'Industrie, Climat & Supply',
  'Sécurité, Éco & NLP',
];

const GROUPS = DOMAIN_ORDER.map((domain) => ({
  domain,
  items: DATASCIENCE_SYSTEMS.filter((sys) => sys.domain === domain),
})).filter((group) => group.items.length > 0);

function SystemRow({ sys }: { sys: DataScienceSystemItem } & React.Attributes) {
  return (
    <a
      href={sys.githubUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`${sys.dataset} · ${sys.summary}`}
      className="group py-2.5 px-2 rounded-md flex items-center justify-between gap-4 hover:bg-[#FAF6EE]/[0.08] transition-colors focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
    >
      <div className="flex items-baseline gap-2.5 min-w-0">
        <span className="font-mono text-[11px] text-[#FBBF24] shrink-0 w-[4.5rem]">{sys.code}</span>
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
  );
}

/**
 * Sheer-glass Data Science index, grouped by domain (count derived from the registry).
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

      <div className="meadow-scroll max-h-[44svh] overflow-y-auto pr-1 space-y-3">
        {GROUPS.map((group) => (
          <div key={group.domain}>
            <h2 className="sticky top-0 z-10 py-1 px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FAF6EE]/55 bg-[#120E14]/60 backdrop-blur-sm rounded">
              {group.domain} <span className="tabular-nums">· {group.items.length}</span>
            </h2>
            <div className="divide-y divide-[#FAF6EE]/10">
              {group.items.map((sys) => (
                <SystemRow key={sys.code} sys={sys} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
