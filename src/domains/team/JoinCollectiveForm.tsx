import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { OPEN_ASSOCIATE_ROLES } from './team-types';
import { submitTeamApplication } from './team-service';
import { soundFx } from '../../lib/soundFx';

const INPUT_CLASS = 'meadow-input w-full rounded-lg px-3 py-2 text-xs';

/**
 * Compact sheer-glass application form for engineers joining the ElmasCore collective.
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
      setErrorMsg(result.error || 'Envoi indisponible pour le moment.');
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
      <div className="space-y-4 py-2">
        <div className="flex items-start gap-2.5 text-[#FAF6EE]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h4 className="font-editorial text-xl leading-tight">Candidature transmise.</h4>
            <p className="text-xs text-[#FAF6EE]/65 leading-relaxed">
              Votre dossier a bien été enregistré auprès d&apos;ElmasCore.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-3.5 py-1.5 rounded-full border border-[#FAF6EE]/20 text-xs text-[#FAF6EE]/80 hover:text-[#FAF6EE] transition-colors cursor-pointer"
        >
          Nouvelle candidature
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleApplySubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          aria-label="Nom complet"
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nom complet *"
          className={INPUT_CLASS}
        />
        <input
          aria-label="Email direct"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email *"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select
          aria-label="Pôle visé"
          value={roleApplied}
          onChange={(e) => setRoleApplied(e.target.value)}
          className={`${INPUT_CLASS} bg-[#14121A]/90`}
        >
          {OPEN_ASSOCIATE_ROLES.map((role) => (
            <option key={role} value={role} className="bg-[#14121A] text-[#FAF6EE]">
              {role}
            </option>
          ))}
        </select>

        <input
          aria-label="GitHub ou Portfolio"
          type="url"
          autoComplete="url"
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          placeholder="GitHub / Portfolio (optionnel)"
          className={INPUT_CLASS}
        />
      </div>

      <textarea
        aria-label="Présentation courte"
        required
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Projet ou architecture dont vous êtes fier *"
        className={`${INPUT_CLASS} resize-none`}
      />

      {errorMsg && (
        <p role="alert" className="font-mono text-[11px] text-rose-300">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#FAF6EE] text-[#0E0C12] text-xs font-semibold hover:bg-[#FDE68A] disabled:opacity-50 transition-colors cursor-pointer"
      >
        <Send className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{submitting ? 'Envoi...' : 'Envoyer'}</span>
      </button>
    </form>
  );
}
