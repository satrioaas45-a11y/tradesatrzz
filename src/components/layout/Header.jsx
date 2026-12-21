import { useEffect, useRef, useState } from 'react';
import { Check, CloudOff, LoaderCircle, LogOut, Menu, Moon, Sun, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuth } from '@/context/AuthContext';
import { useSyncStatus } from '@/hooks/useSyncStatus';

const SYNC_LABEL = {
  idle: { text: 'Synced to your account', icon: Check, color: 'text-slate-400' },
  saving: { text: 'Saving...', icon: LoaderCircle, color: 'text-slate-400', spin: true },
  saved: { text: 'Saved to cloud', icon: Check, color: 'text-emerald-400' },
  error: { text: 'Save failed, will retry on next change', icon: CloudOff, color: 'text-red-400' },
};

function Avatar({ profile, className = 'h-9 w-9' }) {
  const [broken, setBroken] = useState(false);
  if (profile?.avatar && !broken) {
    return (
      <img
        src={profile.avatar}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`${className} rounded-full object-cover`}
      />
    );
  }
  return (
    <span className={`${className} flex items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand`}>
      {profile?.name?.[0]?.toUpperCase() ?? <UserRound className="h-4 w-4" />}
    </span>
  );
}

export default function Header({ title, onOpenMenu, onOpenProfile }) {
  const theme = useSettingsStore((state) => state.theme);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);
  const { profile, signOut } = useAuth();
  const syncStatus = useSyncStatus();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef(null);

  // Close the menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  const sync = SYNC_LABEL[syncStatus] ?? SYNC_LABEL.idle;
  const SyncIcon = sync.icon;

  return (
    <header className="header-dark sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-chrome/80 px-4 backdrop-blur sm:px-6">
      <Button variant="outline" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Open menu">
        <Menu />
      </Button>
      <p className="flex-1 truncate text-sm font-semibold">{title}</p>
      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark' ? <Sun /> : <Moon />}
      </Button>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Account menu"
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-border transition hover:ring-brand/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70"
        >
          <Avatar profile={profile} />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#0B1220] text-slate-100 shadow-2xl">
            <div className="flex items-center gap-3 px-4 py-3">
              <Avatar profile={profile} className="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{profile?.name}</p>
                <p className="truncate text-xs text-slate-400">{profile?.email}</p>
              </div>
            </div>

            <div className={`flex items-center gap-2 border-t border-white/10 px-4 py-2 text-xs ${sync.color}`}>
              <SyncIcon className={`h-3.5 w-3.5 ${sync.spin ? 'animate-spin' : ''}`} />
              {sync.text}
            </div>

            <div className="border-t border-white/10 p-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenProfile?.();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10"
              >
                <UserRound className="h-4 w-4" /> Profile
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" /> {signingOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}