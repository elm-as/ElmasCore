import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Users, X } from 'lucide-react';
import JoinCollectiveForm from '../../team/JoinCollectiveForm';
import { TECHNICAL_POLES, type OsTeamMember } from '../../team/team-types';
import { useMagnetic } from '../motion/use-magnetic';
import StudioRosterBand from './StudioRosterBand';

interface StudioSectionProps {
  teamMembers: OsTeamMember[];
}

const CHARTER_INVARIANTS = [
  {
    num: 'I',
    title: 'Architecture par domaine',
    detail: 'Flux unidirectionnel strict UI → métier → données. Aucun dossier fourre-tout, zéro dépendance circulaire.',
  },
  {
    num: 'II',
    title: '350 lignes maximum',
    detail: 'Chaque fichier porte une responsabilité claire. Clauses de garde et 3 niveaux d’indentation au plus.',
  },
  {
    num: 'III',
    title: 'Fonctions pures & zéro fuite',
    detail: 'Validation temporelle et groupée (embargo, GroupKFold) pour que chaque métrique publiée tienne hors-échantillon.',
  },
  {
    num: 'IV',
    title: 'Identité sur mesure',
    detail: 'Zéro kit SaaS générique. Typographie dédiée, densité maîtrisée et chiffres tabulaires systématiques.',
  },
] as const;

const POLE_REPOS: Record<string, { label: string; url: string }[]> = {
  'Systèmes & Desktop': [
    { label: 'OpenStats (DuckDB)', url: 'https://github.com/elm-as/OpenStats' },
    { label: 'Hydrogen (Rust)', url: 'https://github.com/elm-as/Hydrogen' },
    { label: 'ElmasGuard (Go CLI)', url: 'https://github.com/elm-as/elmasguard' },
  ],
  'Moteurs 3D & Shaders': [
    { label: 'Kiln (C++17 OpenGL)', url: 'https://github.com/elm-as/Kiln' },
    { label: '4myHeart (Physics C)', url: 'https://github.com/elm-as/4myHeart' },
  ],
  'Mobile Architectures': [
    { label: 'DaloaMarket App', url: 'https://github.com/elm-as/DaloaMarket-App' },
    { label: 'NerdsBattle Flutter', url: 'https://github.com/elm-as/NerdsBattle_app' },
  ],
  'Data & Backend': [
    { label: 'DataScience Hub (11)', url: 'https://github.com/elm-as/DataScience' },
    { label: 'StatRAG (pgvector)', url: 'https://github.com/elm-as/StatRAG' },
    { label: 'DaloaPay (Escrow)', url: 'https://github.com/elm-as/DaloaPay' },
  ],
};

function attachLightDismissFallback(dialog: HTMLDialogElement): () => void {
  if ('closedBy' in HTMLDialogElement.prototype) return () => {};

  const isOutside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  const onDown = (e: PointerEvent) => {
    pressedOutside = isOutside(e);
  };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && isOutside(e)) dialog.close();
  };
  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('pointerup', onUp);
  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('pointerup', onUp);
  };
}

/**
 * Light architectural Studio monograph: Manifesto, Interactive Poles, Obsidian ELMAS.md Charter Band, and Team Roster.
 */
export default function StudioSection({ teamMembers }: StudioSectionProps) {
  const [activePoleIdx, setActivePoleIdx] = useState(0);
  const joinDialogRef = useRef<HTMLDialogElement | null>(null);
  const joinStamp = useMagnetic<HTMLButtonElement>(0.28);

  useEffect(() => {
    const dialog = joinDialogRef.current;
    if (!dialog) return;
    return attachLightDismissFallback(dialog);
  }, []);

  const currentPole = TECHNICAL_POLES[activePoleIdx] ?? TECHNICAL_POLES[0];
  const poleLinks = POLE_REPOS[currentPole.title] ?? [];

  return (
    <div className="bg-[#F5F4F0] text-[#0A0A0D]">
      {/* Act I — Light Manifesto & Interactive Technical Poles */}
      <section className="pt-32 md:pt-28 pb-20 px-5 sm:px-8 md:px-12 border-b border-[#0A0A0D]/12">
        <div className="max-w-[1440px] mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#0A0A0D]/12 pb-12">
            <div className="lg:col-span-8 space-y-5">
              <p className="font-mono text-xs text-[#71717A]">Studio &amp; Manifeste · Abidjan · Daloa</p>
              <h1
                className="font-editorial text-[#0A0A0D] leading-[0.92]"
                style={{ fontSize: 'clamp(2.6rem, min(6.4vw, 9vh), 6.2rem)' }}
              >
                La rigueur avant <em className="italic text-[#0A0A0D]/68">la vitesse.</em>
              </h1>
              <p className="text-sm md:text-base text-[#52525B] leading-relaxed max-w-[58ch]">
                ElmasCore réunit ingénierie systèmes, moteurs graphiques et science des données
                autour d&apos;une exigence simple : un code souverain qui reste lisible et testable
                deux ans plus tard.
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                ref={joinStamp.ref}
                type="button"
                onClick={() => joinDialogRef.current?.showModal()}
                onPointerMove={joinStamp.onPointerMove}
                onPointerLeave={joinStamp.onPointerLeave}
                data-cursor="expand"
                className="group relative w-32 h-32 rounded-full border border-[#0A0A0D]/30 bg-[#FFFFFF] flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-[#0A0A0D] overflow-hidden cursor-pointer will-change-transform focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#0A0A0D] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <Users className="relative z-10 w-4 h-4 group-hover:text-[#F5F4F0] transition-colors" aria-hidden="true" />
                <span className="relative z-10 group-hover:text-[#F5F4F0] transition-colors">Rejoindre</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 border-t border-[#0A0A0D]/12 bg-[#FFFFFF]">
              {TECHNICAL_POLES.map((pole, idx) => {
                const active = idx === activePoleIdx;
                return (
                  <button
                    key={pole.title}
                    type="button"
                    onClick={() => setActivePoleIdx(idx)}
                    className={`w-full py-5 px-5 border-b border-x border-[#0A0A0D]/12 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0A0A0D] text-[#F5F4F0]'
                        : 'text-[#52525B] hover:bg-[#ECEAE3] hover:text-[#0A0A0D]'
                    }`}
                  >
                    <span className="font-editorial text-2xl">{pole.title}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-75">{pole.metric}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 p-7 md:p-10 bg-[#FFFFFF] border border-[#0A0A0D]/12 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#0A0A0D]/10 pb-5">
                <h2 className="font-editorial text-3xl md:text-4xl text-[#0A0A0D]">
                  {currentPole.title}
                </h2>
                <span className="font-mono text-sm font-medium text-[#0A0A0D] tabular-nums">
                  {currentPole.metric}
                </span>
              </div>

              <p className="text-sm md:text-base text-[#52525B] leading-relaxed">
                {currentPole.desc}
              </p>

              <div className="flex flex-wrap gap-2">
                {currentPole.stack.split('·').map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 bg-[#F5F4F0] border border-[#0A0A0D]/14 font-mono text-xs text-[#0A0A0D]"
                  >
                    {tech.trim()}
                  </span>
                ))}
              </div>

              {poleLinks.length > 0 && (
                <div className="pt-4 border-t border-[#0A0A0D]/10 flex flex-wrap gap-4">
                  {poleLinks.map((repo) => (
                    <a
                      key={repo.label}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A0A0D] border-b border-[#0A0A0D]/30 pb-0.5 hover:border-[#0A0A0D]"
                    >
                      <span>{repo.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Act II — Contrasting Obsidian ELMAS.md Charter Band */}
      <section className="py-20 px-5 sm:px-8 md:px-12 bg-[#0A0A0D] text-[#F5F4F0] border-b border-[#0A0A0D]/15">
        <div className="max-w-[1440px] mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#F5F4F0]/15 pb-6">
            <h2 className="font-editorial text-4xl md:text-5xl">
              Charte d&apos;ingénierie <em className="italic text-[#F5F4F0]/75">ELMAS.md</em>
            </h2>
            <span className="font-mono text-xs text-[#A1A1AA]">4 invariants non négociables</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {CHARTER_INVARIANTS.map((inv) => (
              <article key={inv.num} className="space-y-3 border-t border-[#F5F4F0]/18 pt-5">
                <span className="font-mono text-xs text-[#A1A1AA]">{inv.num}.</span>
                <h3 className="font-editorial text-2xl leading-tight">{inv.title}</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">{inv.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Act III — Founder & Real Associates + Open Roles */}
      <StudioRosterBand
        teamMembers={teamMembers}
        onApplyClick={() => joinDialogRef.current?.showModal()}
      />

      <dialog
        ref={joinDialogRef}
        aria-labelledby="join-dialog-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClick={(e) => {
          const dialog = joinDialogRef.current;
          if (!dialog || e.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
          if (!inside) dialog.close();
        }}
        onClose={() => {
          if (joinDialogRef.current) joinDialogRef.current.returnValue = '';
        }}
        className="portfolio-dialog m-auto w-[min(92vw,680px)] max-h-[90dvh] overflow-y-auto overscroll-contain bg-[#FFFFFF] border border-[#0A0A0D]/15 p-6 sm:p-8 text-[#0A0A0D] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[#0A0A0D]/12">
          <div>
            <p className="font-mono text-[11px] text-[#71717A]">
              Admission · Associés Techniques
            </p>
            <h3 id="join-dialog-title" className="font-editorial text-3xl text-[#0A0A0D] mt-1">
              Rejoindre <em className="italic text-[#0A0A0D]/68">ElmasCore</em>
            </h3>
          </div>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="Fermer la fenêtre de candidature"
              className="p-2 border border-[#0A0A0D]/15 bg-[#F5F4F0] text-[#52525B] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
        <JoinCollectiveForm />
      </dialog>
    </div>
  );
}
