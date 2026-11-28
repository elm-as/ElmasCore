import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import {
  fetchGuestbookNotes,
  submitGuestbookNote,
  type GuestbookNote,
} from '../../guestbook/guestbook-service';
import { submitTeamApplication } from '../../team/team-service';

const STUDIO_EMAIL = 'elmastresoroulobo@gmail.com';

const MISSION_SCOPES = [
  'Architecture Système',
  'Data Science & ML',
  'App Mobile / Web',
  'Moteur 3D / Perf',
] as const;

type ContactMode = 'mission' | 'guestbook';

/**
 * Compact sheer-glass Contact & Guestbook card leaving Moonpetal Meadow wide open.
 */
export default function ContactGuestbookSection() {
  const [mode, setMode] = useState<ContactMode>('mission');
  const [scope, setScope] = useState<string>(MISSION_SCOPES[0]);
  const [notes, setNotes] = useState<GuestbookNote[]>([]);
  const [author, setAuthor] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchGuestbookNotes().then((res) => setNotes(res.notes));
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!message.trim() || submitting) return;

    setSubmitting(true);
    setStatusNote(null);

    if (mode === 'mission') {
      const res = await submitTeamApplication({
        fullName: author.trim() || 'Client / Partenaire',
        email: email.trim() || STUDIO_EMAIL,
        roleApplied: `Mission: ${scope}`,
        portfolioUrl: '',
        message: message.trim(),
      });
      setSubmitting(false);
      if (!res.ok) {
        setStatusNote(res.error || 'Envoi impossible.');
        return;
      }
      setAuthor('');
      setEmail('');
      setMessage('');
      setStatusNote('Message envoyé.');
      return;
    }

    const result = await submitGuestbookNote({ author, message });
    setSubmitting(false);
    if (!result.note) {
      setStatusNote(result.warning || 'Erreur.');
      return;
    }
    setNotes((prev) => [result.note!, ...prev]);
    setAuthor('');
    setMessage('');
    setStatusNote('Publié.');
  };

  return (
    <section className="meadow-enter meadow-panel w-full max-w-[480px] p-5 sm:p-6 space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FAF6EE]/14">
        <h1 className="font-editorial text-2xl sm:text-3xl text-[#FAF6EE] leading-none">
          Contact
        </h1>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full meadow-input text-[11px] text-[#FAF6EE] cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-[#FBBF24]" aria-hidden="true" />
            ) : (
              <Copy className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{copied ? 'Copié' : 'Email'}</span>
          </button>
          <a
            href="https://www.linkedin.com/in/elmas-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full meadow-input text-[11px] text-[#FAF6EE]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </a>

          <a
            href="https://github.com/elm-as"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full meadow-input text-[11px] text-[#FAF6EE]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => {
            setMode('mission');
            setStatusNote(null);
          }}
          className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${mode === 'mission'
            ? 'bg-[#FAF6EE] text-[#120E14] font-semibold'
            : 'text-[#FAF6EE]/75 hover:text-[#FAF6EE]'
            }`}
        >
          Écrire
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('guestbook');
            setStatusNote(null);
          }}
          className={`px-3 py-1 rounded-full tabular-nums transition-colors cursor-pointer ${mode === 'guestbook'
            ? 'bg-[#FAF6EE] text-[#120E14] font-semibold'
            : 'text-[#FAF6EE]/75 hover:text-[#FAF6EE]'
            }`}
        >
          Livre d&apos;or ({notes.length})
        </button>
      </div>

      {mode === 'mission' && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Domaine de la mission">
          {MISSION_SCOPES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setScope(item)}
              className={`px-3 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${scope === item
                ? 'bg-[#FAF6EE] text-[#120E14] font-semibold'
                : 'meadow-input text-[#FAF6EE]/78 hover:text-[#FAF6EE]'
                }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Nom"
            aria-label="Nom"
            className="w-full px-3 py-2 meadow-input text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/45"
          />
          {mode === 'mission' && (
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              aria-label="Email"
              className="w-full px-3 py-2 meadow-input text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/45"
            />
          )}
        </div>

        <textarea
          rows={2}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={mode === 'mission' ? 'Votre message…' : 'Laisser un mot…'}
          aria-label="Message"
          className="w-full px-3 py-2 meadow-input text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/45 resize-none"
        />

        <div className="flex items-center justify-between gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3 h-3" aria-hidden="true" />
            <span>{submitting ? 'Envoi…' : 'Envoyer'}</span>
          </button>
          {statusNote && <span className="font-mono text-[11px] text-[#FBBF24]">{statusNote}</span>}
        </div>
      </form>

      {mode === 'guestbook' && notes.length > 0 && (
        <div className="meadow-scroll max-h-[20svh] overflow-y-auto divide-y divide-[#FAF6EE]/10 border-t border-[#FAF6EE]/12 pt-2 pr-1">
          {notes.map((item, idx) => (
            <article key={item.id ?? `${item.author}-${idx}`} className="py-1.5 text-xs">
              <span className="font-semibold text-[#FAF6EE]">{item.author} : </span>
              <span className="text-[#FAF6EE]/78">{item.message}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
