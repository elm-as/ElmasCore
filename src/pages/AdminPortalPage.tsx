import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, LogOut, Shield } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import AdminDashboardPanel from '../domains/admin/AdminDashboardPanel';
import { fetchElmasGitHubSnapshot, getLocalElmasSnapshot } from '../domains/github/github-elmas-service';
import { CURATED_PROJECTS } from '../domains/projects/curated-catalog';
import type { OsProject } from '../domains/projects/project-types';
import { enrichProjectsWithGitHub, fetchProjectsRegistry } from '../domains/projects/projects-service';
import { fetchTeamMembers } from '../domains/team/team-service';
import { FALLBACK_OS_TEAM, type OsTeamMember } from '../domains/team/team-types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * Private SysAdmin Portal gated behind real Supabase Auth (inaccessible to unauthenticated visitors).
 */
export default function AdminPortalPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [projects, setProjects] = useState<OsProject[]>(() =>
    enrichProjectsWithGitHub(CURATED_PROJECTS, getLocalElmasSnapshot())
  );
  const [teamMembers, setTeamMembers] = useState<OsTeamMember[]>(FALLBACK_OS_TEAM);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadData = useCallback(async () => {
    if (!session) return;
    try {
      const [teamRes, snapshot] = await Promise.all([
        fetchTeamMembers(),
        fetchElmasGitHubSnapshot(),
      ]);
      setTeamMembers(teamRes.members);
      const projRes = await fetchProjectsRegistry(teamRes.members);
      setProjects(enrichProjectsWithGitHub(projRes.projects, snapshot));
    } catch (err: unknown) {
      console.warn('[AdminPortalPage] Refresh fallback:', err);
    }
  }, [session]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setAuthError('Authentification Supabase non configurée sur cet environnement.');
      return;
    }
    setSigningIn(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSigningIn(false);
    if (error) {
      setAuthError('Identifiants invalides ou accès non autorisé.');
      return;
    }
    setPassword('');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  return (
    <div className="min-h-screen bg-[#08080C] text-[#FAF6EE] flex flex-col">
      <header className="border-b border-[#FAF6EE]/10 bg-[#0E0D14] px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
          <span className="font-semibold text-sm">ElmasCore Console Privée</span>
        </div>

        <div className="flex items-center gap-3">
          {session && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#FAF6EE]/20 text-xs text-[#FAF6EE]/80 hover:text-[#FAF6EE] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[#FAF6EE]/18 text-xs font-medium text-[#FAF6EE] hover:border-[#FBBF24] hover:text-[#FBBF24] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Portfolio</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-[1380px] w-full mx-auto p-6 flex flex-col">
        {checkingAuth ? (
          <div className="m-auto font-mono text-xs text-[#FAF6EE]/60">
            Vérification de session…
          </div>
        ) : !session ? (
          <div className="m-auto w-full max-w-sm p-7 bg-[#111018] border border-[#FAF6EE]/16 space-y-5">
            <div className="flex items-center gap-2.5 text-[#FAF6EE]">
              <Lock className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              <h1 className="font-editorial text-2xl">Accès restreint</h1>
            </div>
            <p className="text-xs text-[#FAF6EE]/65 leading-relaxed">
              Cette console est réservée à l&apos;administrateur ElmasCore authentifié via Supabase Auth.
            </p>

            <form onSubmit={handleLogin} className="space-y-3">
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email administrateur"
                aria-label="Email administrateur"
                className="w-full px-3.5 py-2.5 bg-[#08080C] border border-[#FAF6EE]/18 text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/40 focus:border-[#FBBF24] focus:outline-none"
              />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                aria-label="Mot de passe"
                className="w-full px-3.5 py-2.5 bg-[#08080C] border border-[#FAF6EE]/18 text-xs text-[#FAF6EE] placeholder:text-[#FAF6EE]/40 focus:border-[#FBBF24] focus:outline-none"
              />
              {authError && (
                <p role="alert" className="text-xs font-mono text-amber-300">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-2.5 bg-[#FAF6EE] text-[#120E14] text-xs font-semibold hover:bg-[#FBBF24] transition-colors cursor-pointer disabled:opacity-50"
              >
                {signingIn ? 'Authentification…' : 'Se connecter'}
              </button>
            </form>
          </div>
        ) : (
          <AdminDashboardPanel
            projects={projects}
            teamMembers={teamMembers}
            onRefreshData={loadData}
          />
        )}
      </main>
    </div>
  );
}
