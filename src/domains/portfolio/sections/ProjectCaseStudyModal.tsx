import React, { useEffect, useRef } from 'react';
import { Download, ExternalLink, Github, Globe, X } from 'lucide-react';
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
 * Light architectural native <dialog> top-layer modal rendering a project's full case study.
 */
export default function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return setupLightDismissFallback(dialog);
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  };

  const links = project?.links ?? {};
  const stats = Object.entries(project?.stats ?? {});

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      onClose={handleClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="portfolio-dialog m-auto w-[min(94vw,960px)] max-h-[90dvh] overflow-y-auto bg-[#FFFFFF] border border-[#0A0A0D]/18 text-[#0A0A0D] shadow-2xl"
    >
      {project && (
        <div className="p-5 sm:p-6 md:p-9 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#0A0A0D]/12">
            <div>
              <p className="font-mono text-xs text-[#71717A]">
                {project.domain || project.category} · {project.status}
              </p>
              <h2
                id="case-study-title"
                className="font-editorial text-3xl md:text-5xl text-[#0A0A0D] mt-2 leading-none"
              >
                {project.title}
              </h2>
            </div>

            <form method="dialog">
              <button
                type="submit"
                autoFocus
                aria-label="Fermer l’étude de cas"
                className="p-2.5 border border-[#0A0A0D]/20 text-[#52525B] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {(project.preview_image || project.screenshots?.[0]) && (
            <div className="overflow-hidden border border-[#0A0A0D]/12 aspect-[1200/630] bg-[#0C0C10]">
              <img
                src={project.preview_image || project.screenshots?.[0]}
                alt={project.title}
                className="w-full h-full object-contain"
              />
            </div>
          )}

          <p className="text-sm md:text-base text-[#3F3F46] leading-relaxed">
            {project.full_desc || project.short_desc}
          </p>

          {stats.length > 0 && (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 bg-[#F5F4F0] border border-[#0A0A0D]/10">
              {stats.map(([label, val]) => (
                <div key={label}>
                  <dt className="font-mono text-[11px] text-[#71717A]">{label}</dt>
                  <dd className="text-sm font-semibold text-[#0A0A0D] tabular-nums mt-1">{val}</dd>
                </div>
              ))}
            </dl>
          )}

          {project.features && project.features.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-editorial text-2xl text-[#0A0A0D]">
                Points clés d&apos;architecture
              </h3>
              <ul className="space-y-2 text-sm text-[#52525B]">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-[#0A0A0D] shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.github_repos && project.github_repos.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-editorial text-2xl text-[#0A0A0D]">
                Dépôts de l&apos;écosystème ({project.github_repos.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {project.github_repos.map((repo) => (
                  <a
                    key={repo.repo}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 bg-[#F5F4F0] border border-[#0A0A0D]/12 text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
                  >
                    <span>{repo.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-5 border-t border-[#0A0A0D]/12">
            {links.github && (
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0A0A0D] text-xs font-semibold text-[#F5F4F0] hover:bg-[#27272A] transition-colors"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Code source GitHub</span>
              </a>
            )}
            {(links.website || links.demo) && (
              <a
                href={links.website || links.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#0A0A0D]/20 text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Site / Démo live</span>
              </a>
            )}
            {(links.exe || links.apk || links.playstore) && (
              <a
                href={links.exe || links.apk || links.playstore}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#0A0A0D]/20 text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Télécharger / Store</span>
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
