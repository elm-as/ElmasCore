/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';
import { BACKEND_ENABLED } from './feature-flags';

const PLACEHOLDER_URL = 'https://placeholder.supabase.co';
const PLACEHOLDER_KEY = 'placeholder';

const viteEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
const supabaseUrl = (viteEnv?.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (viteEnv?.VITE_SUPABASE_ANON_KEY ?? '').trim();

const hasValidUrl = Boolean(supabaseUrl) && supabaseUrl !== PLACEHOLDER_URL;
const hasValidKey = Boolean(supabaseAnonKey) && supabaseAnonKey !== PLACEHOLDER_KEY;
const supabaseConfigured = BACKEND_ENABLED && hasValidUrl && hasValidKey;

/**
 * Returns true when valid Supabase environment credentials are configured.
 */
export function isSupabaseConfigured(): boolean {
  return supabaseConfigured;
}

export const supabase = createClient(
  supabaseConfigured ? supabaseUrl : PLACEHOLDER_URL,
  supabaseConfigured ? supabaseAnonKey : PLACEHOLDER_KEY,
  {
    auth: {
      // Evite la boucle infinie de refresh_token quand l'instance Supabase est en pause ou hors ligne.
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);
