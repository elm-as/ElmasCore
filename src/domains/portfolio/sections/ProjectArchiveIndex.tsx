import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import type { OsProject } from '../../projects/project-types';

interface ProjectArchiveIndexProps {
  projects: OsProject[];
  onSelectProject: (project: OsProject) => void;
}

/**
 * Compact, sheer-glass single-column project list with zero nested boxes so the animated meadow shines around and through it.
 */
export default function ProjectArchiveIndex({
  projects,
  onSelectProject,
}: ProjectArchiveIndexProps) {
  const [query, setQuery] = useState('');

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) =>
      `${p.title} ${p.tags.join(' ')}`.toLowerCase().includes(q)
    );
  }, [projects, query]);

  return (
    <section className="meadow-enter meadow-panel w-full max-w-[580px] p-5 sm:p-6 space-y-3">
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#FAF6EE]/14">
        <div className="flex items-baseline gap-2">
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
            Projets
          </h1>
          <span className="font-mono text-xs text-[#FAF6EE]/60 tabular-nums">
            {visibleProjects.length}
          </span>
        </div>

        <div className="relative w-40 sm:w-48">
          <Search
            className="w-3.5 h-3.5 text-[#FAF6EE]/50 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer…"
            aria-label="Filtrer les projets"
            className="w-full pl-8 pr-2.5 py-1 meadow-input text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/45"
          />
        </div>
      </div>

      <div className="meadow-scroll max-h-[44svh] overflow-y-auto divide-y divide-[#FAF6EE]/10 pr-1">
        {visibleProjects.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => onSelectProject(project)}
            className="group w-full py-2.5 px-2 rounded-md flex items-center justify-between gap-4 text-left hover:bg-[#FAF6EE]/[0.08] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBBF24]"
          >
            <span className="font-editorial text-xl text-[#FAF6EE] group-hover:text-[#FBBF24] transition-colors truncate">
              {project.title.split(/\s[—:]\s/)[0].split('(')[0].trim()}
            </span>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-mono text-[11px] text-[#FAF6EE]/65 tabular-nums">
                {project.github_metrics?.language || project.tags[0]}
              </span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[#FAF6EE]/45 group-hover:text-[#FBBF24] transition-colors"
                aria-hidden="true"
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
