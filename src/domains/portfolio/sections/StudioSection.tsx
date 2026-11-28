import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Users, X, BarChart3 } from 'lucide-react';
import JoinCollectiveForm from '../../team/JoinCollectiveForm';
import { TECHNICAL_POLES, type OsTeamMember } from '../../team/team-types';
import { navigateWithTransition } from '../motion/view-transition';

interface StudioSectionProps {
  teamMembers: OsTeamMember[];
}

/**
 * Compact sheer-glass Studio card leaving the drifting Golden Cloud Sky wide open.
 */
export default function StudioSection(_props: StudioSectionProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const joinDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (pathname.startsWith('/join') && joinDialogRef.current && !joinDialogRef.current.open) {
      joinDialogRef.current.showModal();
    }
  }, [pathname]);

  const handleOpenSkills = () => {
    navigateWithTransition(() => navigate('/skills'), 'portfolio-main');
  };

  return (
    <>
      <section className="meadow-enter meadow-panel w-full max-w-[540px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#FAF6EE]/14">
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
            Studio
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenSkills}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full meadow-input text-xs font-medium text-[#FBBF24] hover:border-[#FBBF24] transition-colors cursor-pointer"
            >
              <BarChart3 className="w-3 h-3" aria-hidden="true" />
              <span>Skills &amp; Logiciels</span>
            </button>
            <button
              type="button"
              onClick={() => joinDialogRef.current?.showModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              <Users className="w-3 h-3" aria-hidden="true" />
              <span>Rejoindre</span>
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#FAF6EE]/80 leading-relaxed">
          Nous concevons des architectures logicielles durables, des moteurs temps réel et des
          systèmes de données depuis Abidjan.
        </p>

        <div className="divide-y divide-[#FAF6EE]/10 border-t border-[#FAF6EE]/12">
          {TECHNICAL_POLES.map((pole) => (
            <div key={pole.title} className="py-2.5 flex items-center justify-between gap-4">
              <span className="font-editorial text-xl text-[#FAF6EE]">{pole.title}</span>
              <span className="font-mono text-[11px] text-[#FAF6EE]/65">{pole.stack}</span>
            </div>
          ))}
        </div>
      </section>

      <dialog
        ref={joinDialogRef}
        aria-labelledby="join-dialog-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="portfolio-dialog meadow-panel meadow-scroll m-auto w-[min(90vw,480px)] max-h-[84dvh] overflow-y-auto p-5 sm:p-6 text-[#FAF6EE]"
      >
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-[#FAF6EE]/14">
          <h2 id="join-dialog-title" className="font-editorial text-2xl text-[#FAF6EE]">
            Candidature Associé
          </h2>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="Fermer"
              className="p-1.5 rounded-full meadow-input text-[#FAF6EE]/80 hover:text-[#FAF6EE] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
        <JoinCollectiveForm />
      </dialog>
    </>
  );
}
