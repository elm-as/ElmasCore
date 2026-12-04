import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export interface GuestbookNote {
  id?: string;
  author: string;
  message: string;
  created_at?: string;
}

export interface GuestbookFetchResult {
  notes: GuestbookNote[];
  source: 'supabase' | 'fallback';
  warning: string | null;
}

export interface GuestbookSubmitResult {
  note: GuestbookNote | null;
  persisted: boolean;
  warning: string | null;
}

export const DEFAULT_GUESTBOOK_NOTES: GuestbookNote[] = [
  {
    author: 'Farouk / Creative Dev',
    message: 'Masterclass de design, typographie et fluidité d’exécution.',
    created_at: 'Studio',
  },
  {
    author: 'Ingénieur Rust (Daloa)',
    message: 'Architecture propre, zéro fuite de données sur les pipelines. Continuez la rigueur.',
    created_at: 'Studio',
  },
];

/**
 * Loads recent guestbook notes from Supabase with explicit fallback handling.
 */
export async function fetchGuestbookNotes(): Promise<GuestbookFetchResult> {
  if (!isSupabaseConfigured()) {
    return {
      notes: DEFAULT_GUESTBOOK_NOTES,
      source: 'fallback',
      warning: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('guestbook_notes')
      .select('id, author, message, created_at')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.warn('[guestbook-service] Supabase select error:', error.message);
      return {
        notes: DEFAULT_GUESTBOOK_NOTES,
        source: 'fallback',
        warning: error.message,
      };
    }

    if (!data || data.length === 0) {
      return { notes: DEFAULT_GUESTBOOK_NOTES, source: 'fallback', warning: null };
    }

    return { notes: data as GuestbookNote[], source: 'supabase', warning: null };
  } catch (err: unknown) {
    console.warn('[guestbook-service] Failed to load guestbook notes:', err);
    return {
      notes: DEFAULT_GUESTBOOK_NOTES,
      source: 'fallback',
      warning: err instanceof Error ? err.message : 'Erreur réseau Supabase',
    };
  }
}

/**
 * Persists a guestbook note to Supabase and reports clearly whether DB persistence succeeded.
 */
export async function submitGuestbookNote(input: {
  author: string;
  message: string;
}): Promise<GuestbookSubmitResult> {
  const content = input.message.trim();
  if (!content) {
    return { note: null, persisted: false, warning: 'Le message ne peut pas être vide.' };
  }

  const author = input.author.trim() || 'Visiteur ElmasCore';
  const note: GuestbookNote = {
    author,
    message: content,
    created_at: "À l'instant",
  };

  if (!isSupabaseConfigured()) {
    return {
      note,
      persisted: false,
      warning: 'Le livre d’or est en lecture seule pour le moment : ta note reste visible pendant cette visite uniquement.',
    };
  }

  try {
    const { error } = await supabase
      .from('guestbook_notes')
      .insert([{ author, message: content }]);

    if (error) {
      console.warn('[guestbook-service] Insert error:', error.message);
      return {
        note,
        persisted: false,
        warning: `Note locale uniquement (Supabase : ${error.message}).`,
      };
    }

    return { note, persisted: true, warning: null };
  } catch (err: unknown) {
    console.warn('[guestbook-service] Network error inserting note:', err);
    return {
      note,
      persisted: false,
      warning: 'Note affichée localement : impossible de joindre Supabase.',
    };
  }
}
