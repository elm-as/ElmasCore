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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'EC';
}

/**
 * Light Studio Concierge & Live Supabase Guestbook tab with direct channels, clipboard copy,
 * scope-tagged project briefs, and guestbook wall.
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
        setStatusNote(res.error || 'Envoi impossible pour le moment.');
        return;
      }
      setAuthor('');
      setEmail('');
      setMessage('');
      setStatusNote('Brief transmis au registre du studio.');
      return;
    }

    const result = await submitGuestbookNote({ author, message });
    setSubmitting(false);
    if (!result.note) {
      setStatusNote(result.warning || 'Impossible d’enregistrer le message.');
      return;
    }
    setNotes((prev) => [result.note!, ...prev]);
    setAuthor('');
    setMessage('');
    setStatusNote(result.warning ?? 'Message publié dans le livre d’or.');
  };

  return (
    <section className="pt-32 md:pt-28 pb-24 px-5 sm:px-8 md:px-12 bg-[#F5F4F0] text-[#0A0A0D] border-b border-[#0A0A0D]/12 min-h-[82svh]">
      <div className="max-w-[1440px] mx-auto space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#0A0A0D]/12 pb-10">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs text-[#52525B]">
              <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
              <span>Disponible · Abidjan / Daloa · Missions à distance</span>
            </p>
            <h1
              className="font-editorial text-[#0A0A0D] leading-[0.93] mt-3"
              style={{ fontSize: 'clamp(2.5rem, min(6vw, 8.5vh), 5.6rem)' }}
            >
              Échangeons sur <em className="italic text-[#0A0A0D]/68">votre système.</em>
            </h1>
          </div>

          <p className="text-sm text-[#52525B] max-w-[44ch] leading-relaxed">
            Audit d&apos;architecture, pipeline Data Science sans fuite ou produit souverain de
            zéro à la production.
          </p>
        </div>

        {/* Direct Channels Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#0A0A0D]/12 border border-[#0A0A0D]/12">
          <div className="bg-[#FFFFFF] p-6 flex items-center justify-between gap-3">
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              data-cursor="expand"
              className="min-w-0 group"
            >
              <span className="font-mono text-[11px] text-[#71717A] block">Email direct</span>
              <span className="font-editorial text-xl sm:text-2xl text-[#0A0A0D] group-hover:underline underline-offset-4 block truncate">
                {STUDIO_EMAIL}
              </span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copier l'adresse email"
              title={copied ? 'Copié' : 'Copier l’adresse email'}
              className="p-2 border border-[#0A0A0D]/15 bg-[#F5F4F0] text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <a
            href="https://github.com/elm-as"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="expand"
            className="group bg-[#FFFFFF] p-6 flex items-center justify-between hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
          >
            <div>
              <span className="font-mono text-[11px] text-[#71717A] group-hover:text-[#A1A1AA] block">
                Code &amp; Dépôts
              </span>
              <span className="font-editorial text-2xl text-[#0A0A0D] group-hover:text-[#F5F4F0]">
                github.com/elm-as
              </span>
            </div>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href="https://www.linkedin.com/in/elmas-dev"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="expand"
            className="group bg-[#FFFFFF] p-6 flex items-center justify-between hover:bg-[#0A0A0D] hover:text-[#F5F4F0] transition-colors"
          >
            <div>
              <span className="font-mono text-[11px] text-[#71717A] group-hover:text-[#A1A1AA] block">
                Réseau Professionnel
              </span>
              <span className="font-editorial text-2xl text-[#0A0A0D] group-hover:text-[#F5F4F0]">
                LinkedIn / elmas-dev
              </span>
            </div>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Dual-mode Form + Live Guestbook Wall */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
          <div className="lg:col-span-6 p-6 md:p-8 bg-[#FFFFFF] border border-[#0A0A0D]/12 space-y-6">
            <div className="flex gap-6 border-b border-[#0A0A0D]/12 pb-3">
              <button
                type="button"
                onClick={() => {
                  setMode('mission');
                  setStatusNote(null);
                }}
                className={`text-xs font-semibold pb-3 -mb-[13px] border-b-2 transition-colors cursor-pointer ${
                  mode === 'mission'
                    ? 'text-[#0A0A0D] border-[#0A0A0D]'
                    : 'text-[#71717A] border-transparent hover:text-[#0A0A0D]'
                }`}
              >
                Démarrer une mission
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('guestbook');
                  setStatusNote(null);
                }}
                className={`text-xs font-semibold pb-3 -mb-[13px] border-b-2 transition-colors cursor-pointer ${
                  mode === 'guestbook'
                    ? 'text-[#0A0A0D] border-[#0A0A0D]'
                    : 'text-[#71717A] border-transparent hover:text-[#0A0A0D]'
                }`}
              >
                Signer le livre d&apos;or
              </button>
            </div>

            {mode === 'mission' && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Domaine de la mission">
                {MISSION_SCOPES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setScope(item)}
                    className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                      scope === item
                        ? 'bg-[#0A0A0D] text-[#F5F4F0] border-[#0A0A0D] font-medium'
                        : 'bg-[#F5F4F0] border-[#0A0A0D]/15 text-[#52525B] hover:text-[#0A0A0D]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Votre nom ou organisation"
                aria-label="Votre nom ou organisation"
                className="w-full px-4 py-3 bg-[#F5F4F0] border border-[#0A0A0D]/15 text-sm text-[#0A0A0D] placeholder:text-[#71717A] focus:border-[#0A0A0D] focus:outline-none"
              />
              {mode === 'mission' && (
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Votre email de contact"
                  aria-label="Votre email de contact"
                  className="w-full px-4 py-3 bg-[#F5F4F0] border border-[#0A0A0D]/15 text-sm text-[#0A0A0D] placeholder:text-[#71717A] focus:border-[#0A0A0D] focus:outline-none"
                />
              )}
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  mode === 'mission'
                    ? 'Contexte technique, objectif et échéance souhaitée...'
                    : 'Un retour d’ingénieur ou un mot de passage...'
                }
                aria-label="Votre message"
                className="w-full px-4 py-3 bg-[#F5F4F0] border border-[#0A0A0D]/15 text-sm text-[#0A0A0D] placeholder:text-[#71717A] focus:border-[#0A0A0D] focus:outline-none resize-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0A0A0D] text-xs font-semibold text-[#F5F4F0] hover:bg-[#27272A] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Transmission...'
                    : mode === 'mission'
                      ? 'Envoyer le brief'
                      : 'Publier dans le livre d’or'}
                </span>
              </button>
              {statusNote && <p className="font-mono text-xs text-[#0A0A0D]">{statusNote}</p>}
            </form>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#0A0A0D]/12 pb-3">
              <h2 className="font-editorial text-3xl text-[#0A0A0D]">Livre d&apos;or du studio</h2>
              <span className="font-mono text-xs text-[#71717A] tabular-nums">
                {notes.length} entrées
              </span>
            </div>

            <div className="divide-y divide-[#0A0A0D]/10 max-h-[460px] overflow-y-auto pr-1">
              {notes.map((item, idx) => (
                <article key={item.id ?? `${item.author}-${idx}`} className="py-5 flex gap-4">
                  <div
                    aria-hidden="true"
                    className="w-9 h-9 shrink-0 border border-[#0A0A0D]/18 bg-[#FFFFFF] flex items-center justify-center font-mono text-[11px] font-medium text-[#0A0A0D]"
                  >
                    {getInitials(item.author)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0A0A0D] truncate">{item.author}</span>
                      <span className="font-mono text-[11px] text-[#71717A] shrink-0">
                        {item.created_at || 'Récent'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">{item.message}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
