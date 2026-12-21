import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

const inputClass =
  'h-11 w-full rounded-lg border border-white/10 bg-white/[0.06] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#38A3A5] focus:ring-2 focus:ring-[#38A3A5]/30';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function Shell({ title, subtitle, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05080F] px-4 py-10">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[#0E7FA6]/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[30rem] w-[30rem] rounded-full bg-[#38A3A5]/25 blur-[130px]" />

      <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-6 text-center">
          <p className="font-brand text-2xl tracking-tight">
            <span className="text-slate-400">Trade</span>
            <span className="font-bold text-white">Satr</span>
            <span className="font-bold text-[#38A3A5]">zz</span>
          </p>
          <h1 className="mt-4 text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputClass} pr-10`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:text-white"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Message({ error, info }) {
  if (error) {
    return (
      <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
        {error}
      </p>
    );
  }
  if (info) {
    return (
      <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
        {info}
      </p>
    );
  }
  return null;
}

const submitClass =
  'h-11 w-full rounded-lg bg-[#0E7FA6] text-sm font-semibold text-white transition hover:bg-[#38A3A5] disabled:cursor-not-allowed disabled:opacity-60';

export default function Login() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword } = useAuth();
  const [mode, setMode] = useState('signin'); // signin | signup | forgot
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function switchMode(next) {
    setMode(next);
    setError('');
    setInfo('');
    setPassword('');
    setConfirm('');
  }

  function validate() {
    if (mode === 'signup' && name.trim().length < 2) return 'Please enter your name.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Please enter a valid email address.';
    if (mode === 'forgot') return '';
    if (!password) return 'Please enter your password.';
    if (mode === 'signup') {
      if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
      if (password !== confirm) return 'Passwords do not match.';
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'signin') {
      const message = await signInWithEmail(cleanEmail, password);
      if (message) setError(message);
    } else if (mode === 'signup') {
      const result = await signUpWithEmail(name.trim(), cleanEmail, password);
      if (result.error) setError(result.error);
      else if (result.needsConfirm) {
        setInfo('Account created. Check your email and click the confirmation link, then sign in.');
        setMode('signin');
        setPassword('');
        setConfirm('');
      }
      // if no confirmation is needed, the session starts and the app opens by itself
    } else {
      const message = await resetPassword(cleanEmail);
      if (message) setError(message);
      else setInfo('If this email has an account, a reset link is on its way. Check your inbox.');
    }
    setBusy(false);
  }

  async function handleGoogle() {
    setBusy(true);
    setError('');
    const message = await signInWithGoogle();
    if (message) {
      setError(message);
      setBusy(false);
    }
  }

  const titles = {
    signin: ['Sign in', 'Welcome back, trader.'],
    signup: ['Create account', 'Start journaling your trades.'],
    forgot: ['Reset password', "We'll email you a reset link."],
  };

  return (
    <Shell title={titles[mode][0]} subtitle={titles[mode][1]}>
      {mode !== 'forgot' && (
        <>
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-lg bg-white text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-white/10" />
            or
            <span className="h-px flex-1 bg-white/10" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {mode === 'signup' && (
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name"
            autoComplete="name"
            className={inputClass}
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          autoComplete="email"
          className={inputClass}
        />
        {mode !== 'forgot' && (
          <PasswordInput
            value={password}
            onChange={setPassword}
            placeholder="Password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
        )}
        {mode === 'signup' && (
          <PasswordInput value={confirm} onChange={setConfirm} placeholder="Confirm password" autoComplete="new-password" />
        )}

        {mode === 'signin' && (
          <div className="text-right">
            <button type="button" onClick={() => switchMode('forgot')} className="text-xs font-medium text-[#38A3A5] hover:underline">
              Forgot password?
            </button>
          </div>
        )}

        <Message error={error} info={info} />

        <button type="submit" disabled={busy} className={submitClass}>
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {mode === 'signin' && (
          <>
            Don&apos;t have an account?{' '}
            <button type="button" onClick={() => switchMode('signup')} className="font-semibold text-[#38A3A5] hover:underline">
              Sign up
            </button>
          </>
        )}
        {mode === 'signup' && (
          <>
            Already have an account?{' '}
            <button type="button" onClick={() => switchMode('signin')} className="font-semibold text-[#38A3A5] hover:underline">
              Sign in
            </button>
          </>
        )}
        {mode === 'forgot' && (
          <button type="button" onClick={() => switchMode('signin')} className="font-semibold text-[#38A3A5] hover:underline">
            Back to sign in
          </button>
        )}
      </p>
    </Shell>
  );
}

// Shown after the user clicks the link in the reset-password email
export function ResetPassword() {
  const { updatePassword, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD) return setError(`Password must be at least ${MIN_PASSWORD} characters.`);
    if (password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    const message = await updatePassword(password);
    if (message) {
      setError(message);
      setBusy(false);
    }
    return undefined;
  }

  return (
    <Shell title="Set a new password" subtitle="Choose a new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <PasswordInput value={password} onChange={setPassword} placeholder="New password" autoComplete="new-password" />
        <PasswordInput value={confirm} onChange={setConfirm} placeholder="Confirm new password" autoComplete="new-password" />
        <Message error={error} />
        <button type="submit" disabled={busy} className={submitClass}>
          {busy ? 'Saving...' : 'Save new password'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        <button type="button" onClick={signOut} className="font-semibold text-[#38A3A5] hover:underline">
          Cancel
        </button>
      </p>
    </Shell>
  );
}