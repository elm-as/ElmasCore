import React, { useEffect, useRef } from 'react';
import { Download, Github, Globe, X } from 'lucide-react';
import type { OsProject } from '../../projects/project-types';

interface ProjectCaseStudyModalProps {
  project: OsProject | null;
  onClose: () => void;
}

function setupLightDismissFallback(dialog: HTMLDialogElement): () => void {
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
 * Clean, minimal sheer-glass <dialog> summary for a selected project.
 */
export default function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    else if (!project && dialog.open) dialog.close();
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return setupLightDismissFallback(dialog);
  }, []);

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = '';
    onClose();
  };

  const links = project?.links ?? {};

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      onClose={handleClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="portfolio-dialog meadow-panel meadow-scroll m-auto w-[min(90vw,500px)] max-h-[82dvh] overflow-y-auto text-[#FAF6EE]"
    >
      {project && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] text-[#FAF6EE]/60">
                {project.tags.slice(0, 3).join(' · ')}
              </span>
              <h2
                id="case-study-title"
                className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] mt-0.5 leading-tight"
              >
                {project.title.split(/\s[—:]\s/)[0].trim()}
              </h2>
            </div>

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

          <p className="text-xs sm:text-sm text-[#FAF6EE]/82 leading-relaxed">
            {project.short_desc}
          </p>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#FAF6EE]/14">
            {links.github && (
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors"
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
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full meadow-input text-xs text-[#FAF6EE] hover:border-[#FAF6EE]/50 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voir le site</span>
              </a>
            )}
            {(links.exe || links.apk || links.playstore) && (
              <a
                href={links.exe || links.apk || links.playstore}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full meadow-input text-xs text-[#FAF6EE] hover:border-[#FAF6EE]/50 transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Télécharger</span>
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
