/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { storageService } from '../services/storageService';

const AuthContext = createContext(null);

// Remembers which accounts were used in this browser (name, email, photo only. Never passwords or tokens)
const ACCOUNTS_KEY = 'tradesatrzz:accounts';
const PREFILL_KEY = 'tradesatrzz:prefill';

function readAccounts() {
  try {
    const list = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // storage unavailable, the list is simply not remembered
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [recovering, setRecovering] = useState(false);
  const [accounts, setAccounts] = useState(readAccounts);
  const [switching, setSwitching] = useState(false);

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

  // Remember the account that is signed in now, so it can be picked later from the menu
  useEffect(() => {
    const current = session?.user;
    if (!current?.email) return;
    try {
      sessionStorage.removeItem(PREFILL_KEY); // the pre-filled email is no longer needed
    } catch {
      // nothing to clean
    }
    const meta = current.user_metadata ?? {};
    const entry = {
      id: current.id,
      email: current.email,
      name: meta.full_name || meta.name || current.email.split('@')[0],
      avatar: meta.avatar_url || meta.picture || '',
      provider: current.app_metadata?.provider === 'google' ? 'google' : 'email',
    };
    setAccounts((previous) => {
      const next = [entry, ...previous.filter((item) => item.id !== entry.id)].slice(0, 5);
      writeAccounts(next);
      return next;
    });
  }, [session]);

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

  const resendConfirmation = useCallback(async (email) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    return error ? error.message : '';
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

  // Sends the last changes to the cloud. Returns false if the user chose to stop.
  const saveBeforeLeaving = useCallback(async () => {
    const saved = await storageService.flush();
    if (saved) return true;
    return window.confirm(
      'Some recent changes could not be saved to the cloud yet. If you continue they will be lost. Continue anyway?',
    );
  }, []);

  const signOut = useCallback(async () => {
    if (!(await saveBeforeLeaving())) return;
    await supabase.auth.signOut();
    storageService.setUser(null);
    storageService.clearLocal(); // the next person on this browser must not see this data
    window.location.reload();
  }, [saveBeforeLeaving]);

  // Switch to another account without going through the sign out button.
  // target = a remembered account, or nothing to pick any Google account.
  const switchAccount = useCallback(
    async (target) => {
      if (!(await saveBeforeLeaving())) return;
      setSwitching(true); // shows a loading screen, so the login page does not flash
      await supabase.auth.signOut();
      storageService.setUser(null);
      storageService.clearLocal();

      if (target?.provider === 'email') {
        // Passwords are never stored, so the user types it again (the email is filled in)
        try {
          sessionStorage.setItem(PREFILL_KEY, target.email);
        } catch {
          // ignore, the user can type the email
        }
        window.location.reload();
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: target ? { login_hint: target.email } : { prompt: 'select_account' },
        },
      });
      if (error) window.location.reload();
    },
    [saveBeforeLeaving],
  );

  const removeAccount = useCallback((id) => {
    setAccounts((previous) => {
      const next = previous.filter((item) => item.id !== id);
      writeAccounts(next);
      return next;
    });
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
      switching,
      accounts,
      switchAccount,
      removeAccount,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      resendConfirmation,
      resetPassword,
      updatePassword,
      signOut,
    };
  }, [session, loading, syncing, syncError, recovering, switching, accounts, switchAccount, removeAccount, signInWithGoogle, signInWithEmail, signUpWithEmail, resendConfirmation, resetPassword, updatePassword, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}