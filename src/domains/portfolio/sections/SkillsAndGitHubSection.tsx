import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { GitHubSnapshot } from '../../github/github-types';
import {
  SKILLS_ARSENAL,
  computeGitHubStatsSummary,
  type SkillTabId,
} from '../data/skills-arsenal';
import { SoftwareBrandLogo } from './SoftwareBrandLogos';

interface SkillsAndGitHubSectionProps {
  githubSnapshot: GitHubSnapshot;
}

const TABS: Array<{ id: SkillTabId; label: string }> = [
  { id: 'data', label: 'Logiciels Data' },
  { id: 'dev', label: 'Logiciels Dev' },
  { id: 'lang', label: 'Langages' },
  { id: 'github', label: 'Stats GitHub' },
];

/**
 * Editorial, sheer-glass Skills & GitHub index matching the exact minimalist structure of Projets and Data Science.
 */
export default function SkillsAndGitHubSection({ githubSnapshot }: SkillsAndGitHubSectionProps) {
  const [activeTab, setActiveTab] = useState<SkillTabId>('data');
  const stats = useMemo(() => computeGitHubStatsSummary(githubSnapshot), [githubSnapshot]);

  const activeItems = useMemo(
    () => SKILLS_ARSENAL.filter((item) => item.category === activeTab),
    [activeTab]
  );

  return (
    <section className="meadow-enter meadow-panel w-full max-w-[580px] p-5 sm:p-6 space-y-3">
      {/* Header matching ProjectArchiveIndex & DataScienceShowcase */}
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#FAF6EE]/14">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
            Skills &amp; Logiciels
          </h1>
          <span className="font-mono text-xs text-[#FAF6EE]/60 tabular-nums">
            {stats.publicRepos} dépôts · {stats.followers} followers
          </span>
        </div>

        <a
          href={stats.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors shrink-0"
        >
          <span>@{stats.login}</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      {/* Minimalist Pill Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FAF6EE] text-[#120E14] font-semibold'
                  : 'text-[#FAF6EE]/75 hover:text-[#FAF6EE] hover:bg-[#FAF6EE]/[0.08]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Single-column editorial list with zero nested dark cards */}
      {activeTab !== 'github' ? (
        <div className="meadow-scroll max-h-[42svh] overflow-y-auto divide-y divide-[#FAF6EE]/10 pr-1">
          {activeItems.map((item) => (
            <div
              key={item.id}
              className="py-2.5 px-2 rounded-md flex items-center justify-between gap-4 hover:bg-[#FAF6EE]/[0.06] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SoftwareBrandLogo id={item.id} className="w-6 h-6" />
                <span className="font-editorial text-xl text-[#FAF6EE] truncate">
                  {item.name}
                </span>
              </div>

              <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums shrink-0">
                {item.metric}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="meadow-scroll max-h-[42svh] overflow-y-auto divide-y divide-[#FAF6EE]/10 pr-1">
          <div className="py-2.5 px-2 flex items-center justify-between gap-4">
            <span className="font-editorial text-xl text-[#FAF6EE]">Dépôts publics GitHub</span>
            <span className="font-mono text-xs text-[#FBBF24] tabular-nums">
              {stats.publicRepos} dépôts
            </span>
          </div>
          <div className="py-2.5 px-2 flex items-center justify-between gap-4">
            <span className="font-editorial text-xl text-[#FAF6EE]">Communauté &amp; Followers</span>
            <span className="font-mono text-xs text-[#FAF6EE]/80 tabular-nums">
              {stats.followers} abonnés
            </span>
          </div>
          {stats.languages.map((lang) => (
            <div
              key={lang.language}
              className="py-2.5 px-2 flex items-center justify-between gap-4"
            >
              <span className="font-editorial text-xl text-[#FAF6EE]">{lang.language}</span>
              <span className="font-mono text-[11px] text-[#FAF6EE]/70 tabular-nums">
                {lang.count} dépôts · {lang.percent}%
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
