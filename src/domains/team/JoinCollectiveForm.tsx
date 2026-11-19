import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import { OPEN_ASSOCIATE_ROLES } from './team-types';
import { submitTeamApplication } from './team-service';
import { soundFx } from '../../lib/soundFx';

const STUDIO_EMAIL = 'elmastresoroulobo@gmail.com';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#F5F4F0] border border-[#0A0A0D]/15 text-sm text-[#0A0A0D] placeholder:text-[#71717A] focus:bg-[#FFFFFF] focus:border-[#0A0A0D] focus:outline-none transition-colors';

/**
 * Light architectural application form allowing engineers to apply as ElmasCore technical associates.
 */
export default function JoinCollectiveForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roleApplied, setRoleApplied] = useState(OPEN_ASSOCIATE_ROLES[0]);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleApplySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;

    soundFx.playClick();
    setSubmitting(true);
    setErrorMsg(null);

    const result = await submitTeamApplication({
      fullName,
      email,
      roleApplied,
      portfolioUrl,
      message,
    });

    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'Impossible de transmettre la candidature pour le moment.');
      return;
    }

    soundFx.playUnlock();
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPortfolioUrl('');
    setMessage('');
  };

  if (submitted) {
    return (
      <div className="p-6 bg-[#F5F4F0] border border-[#0A0A0D]/15 space-y-5">
        <div className="flex items-start gap-3 text-[#0A0A0D]">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h4 className="font-editorial text-2xl leading-tight">
              Candidature enregistrée.
            </h4>
            <p className="text-sm text-[#52525B] leading-relaxed">
              Votre dossier a été transmis au studio ElmasCore. Pour un échange direct, vous pouvez
              également écrire à{' '}
              <a
                href={`mailto:${STUDIO_EMAIL}`}
                className="font-mono text-xs text-[#0A0A0D] underline underline-offset-4"
              >
                {STUDIO_EMAIL}
              </a>
              .
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-4 py-2 border border-[#0A0A0D]/20 bg-[#FFFFFF] text-xs font-medium text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer"
        >
          Soumettre une autre candidature
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#52525B] leading-relaxed">
        Co-bâtir les systèmes souverains d&apos;ElmasCore : chaque associé détient la maîtrise
        complète de sa brique logicielle, de l&apos;architecture à la mise en production.
      </p>

      <form onSubmit={handleApplySubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="join-full-name"
              className="block font-mono text-[11px] text-[#52525B]"
            >
              Nom complet <span aria-hidden="true">*</span>
            </label>
            <input
              id="join-full-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex. K. Kouassi"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="join-email" className="block font-mono text-[11px] text-[#52525B]">
              Email direct <span aria-hidden="true">*</span>
            </label>
            <input
              id="join-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom@domaine.com"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="join-role" className="block font-mono text-[11px] text-[#52525B]">
              Pôle visé <span aria-hidden="true">*</span>
            </label>
            <select
              id="join-role"
              value={roleApplied}
              onChange={(e) => setRoleApplied(e.target.value)}
              className={INPUT_CLASS}
            >
              {OPEN_ASSOCIATE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="join-portfolio"
              className="block font-mono text-[11px] text-[#52525B]"
            >
              GitHub ou Portfolio
            </label>
            <input
              id="join-portfolio"
              type="url"
              autoComplete="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="join-message" className="block font-mono text-[11px] text-[#52525B]">
            Architecture ou projet dont vous êtes le plus fier <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="join-message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Décrivez votre stack, vos choix d'ingénierie et ce que vous souhaitez bâtir..."
            className={`${INPUT_CLASS} resize-none`}
          />
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="px-3.5 py-2.5 bg-red-50 border border-red-200 font-mono text-xs text-red-700"
          >
            {errorMsg}
          </p>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#0A0A0D]/10">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0A0A0D] text-[#F5F4F0] text-xs font-semibold hover:bg-[#27272A] disabled:opacity-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0D]"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{submitting ? 'Transmission...' : 'Transmettre ma candidature'}</span>
          </button>

          <a
            href={`mailto:${STUDIO_EMAIL}?subject=Candidature%20Associ%C3%A9%20ElmasCore`}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#52525B] hover:text-[#0A0A0D] transition-colors"
          >
            <span>{STUDIO_EMAIL}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </form>
    </div>
  );
}
