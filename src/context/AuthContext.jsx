/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { storageService } from '../services/storageService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [recovering, setRecovering] = useState(false);

  const userId = session?.user?.id ?? null;

  // 1. Read the current session and listen for login/logout
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setSession(next);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. After login: download the cloud data (or upload the local data the first time)
  useEffect(() => {
    if (!userId) {
      storageService.setUser(null);
      return undefined;
    }
    let cancelled = false;
    setSyncing(true);
    setSyncError('');

    storageService.hydrate(userId).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        setSyncError(result.message);
        setSyncing(false);
        return;
      }
      storageService.setUser(userId);
      if (result.changed) {
        // Stores read localStorage when the app starts, so reload once to show the cloud data
        window.location.reload();
        return;
      }
      setSyncing(false);
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin, queryParams: { prompt: 'select_account' } },
    });
    return error ? error.message : '';
  }, []);

  const signInWithEmail = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) return '';
    if (/invalid login credentials/i.test(error.message)) return 'Wrong email or password.';
    if (/email not confirmed/i.test(error.message)) return 'Please confirm your email first. Check your inbox.';
    return error.message;
  }, []);

  // Returns { error, needsConfirm }. needsConfirm = true when Supabase sent a confirmation email.
  const signUpWithEmail = useCallback(async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
    });
    if (error) {
      if (/already registered/i.test(error.message)) return { error: 'This email is already registered. Try signing in.', needsConfirm: false };
      return { error: error.message, needsConfirm: false };
    }
    // Supabase hides existing emails by returning a user without identities
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { error: 'This email is already registered. Try signing in.', needsConfirm: false };
    }
    return { error: '', needsConfirm: !data.session };
  }, []);

  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    return error ? error.message : '';
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return error.message;
    setRecovering(false);
    return '';
  }, []);

  const signOut = useCallback(async () => {
    await storageService.flush(); // make sure the last changes reach the cloud
    await supabase.auth.signOut();
    storageService.setUser(null);
    storageService.clearLocal(); // the next person on this browser must not see this data
    window.location.reload();
  }, []);

  const value = useMemo(() => {
    const user = session?.user ?? null;
    const meta = user?.user_metadata ?? {};
    return {
      user,
      profile: user
        ? {
            name: meta.full_name || meta.name || user.email?.split('@')[0] || 'Trader',
            email: user.email ?? '',
            avatar: meta.avatar_url || meta.picture || '',
          }
        : null,
      loading,
      syncing,
      syncError,
      recovering,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      updatePassword,
      signOut,
    };
  }, [session, loading, syncing, syncError, recovering, signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword, updatePassword, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}