import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import type { OsProject } from '../../projects/project-types';

interface ProjectArchiveIndexProps {
  projects: OsProject[];
  onSelectProject: (project: OsProject) => void;
}

const ARCHIVE_FILTERS = ['Tous', 'Production', 'Data & AI', 'Systèmes & 3D', 'Sécurité'] as const;
type ArchiveFilter = (typeof ARCHIVE_FILTERS)[number];

function matchesFilter(project: OsProject, filter: ArchiveFilter): boolean {
  if (filter === 'Tous') return true;
  if (filter === 'Production') return project.category === 'Production Systems';
  if (filter === 'Data & AI') return project.category === 'Data & AI';
  if (filter === 'Systèmes & 3D') return project.category === 'System Architecture';
  return project.category === 'Security Concepts';
}

function matchesQuery(project: OsProject, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = `${project.title} ${project.short_desc} ${project.domain ?? ''} ${project.tags.join(' ')}`.toLowerCase();
  return hay.includes(q);
}

/**
 * Searchable light editorial archive with obsidian-inversion hover and inertia-damped gallery reel.
 */
export default function ProjectArchiveIndex({
  projects,
  onSelectProject,
}: ProjectArchiveIndexProps) {
  const [filter, setFilter] = useState<ArchiveFilter>('Tous');
  const [query, setQuery] = useState('');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });

  const visibleProjects = useMemo(
    () => projects.filter((item) => matchesFilter(item, filter) && matchesQuery(item, query)),
    [projects, filter, query]
  );

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    const current = { x: 0, y: 0 };
    let rafId = 0;

    const tick = () => {
      current.x += (pointerTarget.current.x - current.x) * 0.14;
      current.y += (pointerTarget.current.y - current.y) * 0.14;
      if (floatRef.current) {
        const clampedY = Math.min(Math.max(current.y - 105, 84), window.innerHeight - 240);
        const clampedX = Math.min(Math.max(current.x + 48, 24), window.innerWidth - 380);
        floatRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    pointerTarget.current.x = event.clientX;
    pointerTarget.current.y = event.clientY;
  };

  return (
    <section
      id="archive"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredIndex(null)}
      className="relative py-20 px-5 sm:px-8 md:px-12 bg-[#FFFFFF] text-[#0A0A0D] border-b border-[#0A0A0D]/12"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="font-editorial text-4xl md:text-5xl text-[#0A0A0D]">
              Archive complète <em className="italic text-[#0A0A0D]/65">({visibleProjects.length})</em>
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              Filtrez par discipline ou recherchez une technologie pour inspecter chaque système.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHoveredIndex(null);
              }}
              placeholder="Rust, C++, Go, Flutter..."
              aria-label="Rechercher un système"
              className="w-full pl-10 pr-4 py-2.5 bg-[#F5F4F0] border border-[#0A0A0D]/15 text-xs text-[#0A0A0D] placeholder:text-[#71717A] focus:border-[#0A0A0D] focus:outline-none"
            />
          </div>
        </div>

        <div
          className="flex gap-5 sm:gap-6 border-b border-[#0A0A0D]/12 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrer les systèmes"
        >
          {ARCHIVE_FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setFilter(item);
                  setHoveredIndex(null);
                }}
                className={`text-xs font-semibold pb-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D] ${
                  active
                    ? 'text-[#0A0A0D] border-[#0A0A0D]'
                    : 'text-[#71717A] border-transparent hover:text-[#0A0A0D]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="border-t border-[#0A0A0D]/12">
          {visibleProjects.length === 0 ? (
            <p className="py-12 text-sm text-[#52525B]">
              Aucun système ne correspond à « {query} ». Essayez un autre mot-clé ou réinitialisez le filtre.
            </p>
          ) : (
            visibleProjects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => setHoveredIndex(index)}
                data-cursor="expand"
                className="group w-full py-5 px-2 border-b border-[#0A0A0D]/12 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left transition-all duration-200 hover:bg-[#0A0A0D] hover:text-[#F5F4F0] hover:px-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono text-[11px] text-[#71717A] group-hover:text-[#A1A1AA] tabular-nums shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-2xl md:text-3xl text-[#0A0A0D] group-hover:text-[#F5F4F0] truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#52525B] group-hover:text-[#A1A1AA] line-clamp-1 mt-0.5">
                      {project.short_desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0 pl-8 md:pl-0">
                  <span className="hidden sm:inline text-xs text-[#71717A] group-hover:text-[#A1A1AA]">
                    {project.domain || project.category}
                  </span>
                  <span className="font-mono text-xs text-[#52525B] group-hover:text-[#F5F4F0] tabular-nums">
                    {project.github_metrics?.language || project.tags[0]}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#71717A] group-hover:text-[#F5F4F0] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Inertia-damped stacked vertical preview reel (desktop fine-pointer) */}
      <div
        ref={floatRef}
        aria-hidden="true"
        className={`hidden xl:block fixed top-0 left-0 z-30 w-[340px] h-[192px] overflow-hidden border border-[#0A0A0D]/20 bg-[#0C0C10] shadow-2xl pointer-events-none transition-opacity duration-200 will-change-transform ${
          hoveredIndex !== null && visibleProjects.length > 0 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(0, -${(hoveredIndex ?? 0) * 100}%, 0)` }}
        >
          {visibleProjects.map((project) => (
            <div key={project.id} className="w-full h-full bg-[#0C0C10]">
              <img
                src={project.preview_image || project.screenshots?.[0] || '/og-default.png'}
                alt=""
                className="w-full h-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
