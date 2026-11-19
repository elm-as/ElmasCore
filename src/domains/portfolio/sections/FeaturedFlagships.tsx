import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { OsProject } from '../../projects/project-types';

interface FeaturedFlagshipsProps {
  projects: OsProject[];
  onSelectProject: (project: OsProject) => void;
}

const FLAGSHIP_SLUGS = ['openstats', 'dm-dd', 'nerdsbattle', 'datascience-hub'] as const;

/**
 * Light architectural cinema exhibition stage for the 4 flagship systems with keyboard/button switching,
 * 3D subtle tilt frame, live metrics, and direct case-study inspection.
 */
export default function FeaturedFlagships({
  projects,
  onSelectProject,
}: FeaturedFlagshipsProps) {
  const anchors = FLAGSHIP_SLUGS.map((slug) =>
    projects.find((item) => item.slug === slug || item.id === slug)
  ).filter((item): item is OsProject => Boolean(item));

  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const current = anchors[activeIdx] ?? anchors[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i + 1) % anchors.length);
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i - 1 + anchors.length) % anchors.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anchors.length]);

  if (!current) return null;

  const imageSrc = current.preview_image || current.screenshots?.[0] || '/og-default.png';
  const stats = Object.entries(current.stats ?? {}).slice(0, 3);
  const links = current.links ?? {};

  const handleFrameMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 5, ry: nx * 5 });
  };

  return (
    <section
      id="work"
      className="pt-32 md:pt-28 pb-16 px-5 sm:px-8 md:px-12 bg-[#F5F4F0] text-[#0A0A0D] border-b border-[#0A0A0D]/12"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0A0A0D]/12 pb-6">
          <div>
            <p className="font-mono text-xs text-[#71717A]">
              Exposition interactive · {String(activeIdx + 1).padStart(2, '0')} / {String(anchors.length).padStart(2, '0')}
            </p>
            <h1
              className="font-editorial text-[#0A0A0D] leading-[0.94] mt-2"
              style={{ fontSize: 'clamp(2.5rem, min(5.6vw, 8vh), 5.2rem)' }}
            >
              Systèmes <em className="italic text-[#0A0A0D]/68">phares</em>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Système phare précédent"
              onClick={() => setActiveIdx((i) => (i - 1 + anchors.length) % anchors.length)}
              className="w-11 h-11 rounded-full border border-[#0A0A0D]/20 bg-[#FFFFFF] flex items-center justify-center text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Système phare suivant"
              onClick={() => setActiveIdx((i) => (i + 1) % anchors.length)}
              className="w-11 h-11 rounded-full border border-[#0A0A0D]/20 bg-[#FFFFFF] flex items-center justify-center text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Selector strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#0A0A0D]/12 border border-[#0A0A0D]/12">
          {anchors.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0D] text-[#F5F4F0]'
                    : 'bg-[#FFFFFF] text-[#52525B] hover:bg-[#ECEAE3] hover:text-[#0A0A0D]'
                }`}
              >
                <span className="font-mono text-[10px] opacity-65 tabular-nums block">
                  {String(idx + 1).padStart(2, '0')} · {item.domain || item.category}
                </span>
                <span className="font-editorial text-lg sm:text-xl leading-tight block mt-1 truncate">
                  {item.title.split('—')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active cinema stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-2">
          <div className="lg:col-span-7" style={{ perspective: '1000px' }}>
            <button
              type="button"
              onClick={() => onSelectProject(current)}
              onPointerMove={handleFrameMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
              data-cursor="expand"
              style={{
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              }}
              className="group relative block w-full aspect-[1200/630] overflow-hidden bg-[#0C0C10] border border-[#0A0A0D]/15 shadow-lg text-left transition-transform duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
            >
              <img
                key={current.id}
                src={imageSrc}
                alt={current.title}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFFFFF]/95 border border-[#0A0A0D]/15 text-xs font-medium text-[#0A0A0D] group-hover:bg-[#0A0A0D] group-hover:text-[#F5F4F0] transition-colors">
                <span>Étude complète</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#71717A]">
              <span className="text-[#0A0A0D] font-medium">{current.status}</span>
              <span>/</span>
              <span>{current.tags.slice(0, 4).join(' · ')}</span>
            </div>

            <h2
              className="font-editorial text-[#0A0A0D] leading-[0.98]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.3rem)' }}
            >
              {current.title}
            </h2>

            <p className="text-sm text-[#52525B] leading-relaxed">
              {current.full_desc || current.short_desc}
            </p>

            {stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-3 py-4 border-y border-[#0A0A0D]/12">
                {stats.map(([label, val]) => (
                  <div key={label}>
                    <dt className="font-mono text-[10px] text-[#71717A]">{label}</dt>
                    <dd className="text-xs font-semibold text-[#0A0A0D] tabular-nums mt-0.5">{val}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectProject(current)}
                data-cursor="expand"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A0A0D] text-xs font-semibold text-[#F5F4F0] hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <span>Inspecter l&apos;architecture</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {links.github && (
                <a
                  href={links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] border border-[#0A0A0D]/18 text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}

              {(links.website || links.demo) && (
                <a
                  href={links.website || links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] border border-[#0A0A0D]/18 text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Démo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
