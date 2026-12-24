import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PREFILL_KEY = 'tradesatrzz:prefill';

// Email left by the "switch account" menu. It stays until the user signs in.
function readPrefill() {
  try {
    return sessionStorage.getItem(PREFILL_KEY) || '';
  } catch {
    return '';
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;
const WRONG_LOGIN = 'Wrong email or password.';

const baseInput =
  'h-11 w-full rounded-lg border bg-white/[0.06] px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:ring-2';
const okInput = 'border-white/10 focus:border-[#38A3A5] focus:ring-[#38A3A5]/30';
const badInput = 'border-red-500/70 focus:border-red-500 focus:ring-red-500/30';

function fieldClass(bad) {
  return `${baseInput} ${bad ? badInput : okInput}`;
}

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
          <h1 className="mt-4 text-2xl font-semibold text-white">
            <span>{title}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            <span>{subtitle}</span>
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}

// Small red text under a field. A field is "invalid" when its key exists in the errors object,
// the text is only shown when the message is not empty.
function FieldError({ message }) {
  return message ? (
    <p role="alert" className="mt-1 text-xs text-red-400">
      <span>{message}</span>
    </p>
  ) : null;
}

function PasswordInput({ value, onChange, placeholder, autoComplete, autoFocus = false, invalid = false }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        aria-invalid={invalid}
        className={`${fieldClass(invalid)} pr-10`}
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
        <span>{error}</span>
      </p>
    );
  }
  if (info) {
    return (
      <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
        <span>{info}</span>
      </p>
    );
  }
  return null;
}

const submitClass =
  'h-11 w-full rounded-lg bg-[#0E7FA6] text-sm font-semibold text-white transition hover:bg-[#38A3A5] disabled:cursor-not-allowed disabled:opacity-60';

export default function Login() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resendConfirmation, resetPassword } = useAuth();
  const [mode, setMode] = useState('signin'); // signin | signup | forgot
  const [name, setName] = useState('');
  // The "switch account" menu can leave an email here so the user only types the password
  const [email, setEmail] = useState(readPrefill);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(''); // errors that do not belong to one field (network, Google...)
  const [info, setInfo] = useState(() => (readPrefill() ? 'Welcome back. Enter your password to continue.' : ''));
  const [prefilled] = useState(() => Boolean(readPrefill()));
  const [fieldErrors, setFieldErrors] = useState({}); // { name, email, password, confirm } -> message
  const [pendingEmail, setPendingEmail] = useState(''); // email that is waiting for confirmation
  const [resendIn, setResendIn] = useState(0); // seconds until "Resend" can be used again

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  function clearField(field) {
    setFieldErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function edit(setter, field) {
    return (value) => {
      setter(value);
      clearField(field);
    };
  }

  function switchMode(next) {
    setMode(next);
    setError('');
    setInfo('');
    setFieldErrors({});
    setPendingEmail('');
    setPassword('');
    setConfirm('');
  }

  async function handleResend() {
    setError('');
    setBusy(true);
    const message = await resendConfirmation(pendingEmail);
    setBusy(false);
    if (message) {
      setError(message);
    } else {
      setInfo(`Confirmation email sent again to ${pendingEmail}. Check your inbox and Spam folder.`);
      setResendIn(60);
    }
  }

  // The email was typed wrong: go back to the sign up form and keep the email so it can be fixed
  function fixEmail() {
    setMode('signup');
    setPendingEmail('');
    setInfo('');
    setError('');
    setFieldErrors({});
    setPassword('');
    setConfirm('');
  }

  function validate() {
    const found = {};
    if (mode === 'signup' && name.trim().length < 2) found.name = 'Please enter your name.';
    if (!email.trim()) found.email = 'Please enter your email.';
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Please enter a valid email address.';
    if (mode === 'forgot') return found;
    if (!password) found.password = 'Please enter your password.';
    else if (mode === 'signup') {
      if (password.length < MIN_PASSWORD) found.password = `Password must be at least ${MIN_PASSWORD} characters.`;
      else if (password !== confirm) found.confirm = 'Passwords do not match.';
    }
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');
    setFieldErrors({});

    const problems = validate();
    if (Object.keys(problems).length > 0) {
      setFieldErrors(problems);
      return;
    }

    setBusy(true);
    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'signin') {
      const message = await signInWithEmail(cleanEmail, password);
      if (message === WRONG_LOGIN) {
        // The server does not say which one is wrong, so both fields are marked
        setFieldErrors({ email: '', password: message });
      } else if (/confirm your email/i.test(message)) {
        setFieldErrors({ email: message });
        setPendingEmail(cleanEmail);
      } else if (message) {
        setError(message);
      }
    } else if (mode === 'signup') {
      const result = await signUpWithEmail(name.trim(), cleanEmail, password);
      if (result.error) {
        if (/already registered/i.test(result.error)) setFieldErrors({ email: result.error });
        else setError(result.error);
      } else if (result.needsConfirm) {
        setInfo(`Account created. We sent a confirmation link to ${cleanEmail}. Click it, then sign in. Check your Spam folder too.`);
        setPendingEmail(cleanEmail);
        setResendIn(60);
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
    setFieldErrors({});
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
            <span>Continue with Google</span>
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {mode === 'signup' && (
          <div>
            <input
              type="text"
              value={name}
              onChange={(event) => edit(setName, 'name')(event.target.value)}
              placeholder="Name"
              autoComplete="name"
              aria-invalid={'name' in fieldErrors}
              className={fieldClass('name' in fieldErrors)}
            />
            <FieldError message={fieldErrors.name} />
          </div>
        )}

        <div>
          <input
            type="email"
            value={email}
            onChange={(event) => edit(setEmail, 'email')(event.target.value)}
            placeholder="Email"
            autoComplete="email"
            aria-invalid={'email' in fieldErrors}
            className={fieldClass('email' in fieldErrors)}
          />
          <FieldError message={fieldErrors.email} />
        </div>

        {mode !== 'forgot' && (
          <div>
            <PasswordInput
              value={password}
              onChange={edit(setPassword, 'password')}
              placeholder="Password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              autoFocus={prefilled && mode === 'signin'}
              invalid={'password' in fieldErrors}
            />
            <FieldError message={fieldErrors.password} />
          </div>
        )}

        {mode === 'signup' && (
          <div>
            <PasswordInput
              value={confirm}
              onChange={edit(setConfirm, 'confirm')}
              placeholder="Confirm password"
              autoComplete="new-password"
              invalid={'confirm' in fieldErrors}
            />
            <FieldError message={fieldErrors.confirm} />
          </div>
        )}

        {mode === 'signin' && (
          <div className="text-right">
            <button type="button" onClick={() => switchMode('forgot')} className="text-xs font-medium text-[#38A3A5] hover:underline">
              <span>Forgot password?</span>
            </button>
          </div>
        )}

        <Message error={error} info={info} />

        {pendingEmail && mode === 'signin' && (
          <div className="space-y-1 text-xs text-slate-400">
            <div className="flex items-center justify-between gap-2">
              <span>Didn&apos;t get the email?</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={busy || resendIn > 0}
                className="font-semibold text-[#38A3A5] hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
              >
                <span>{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend email'}</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Typed the wrong email?</span>
              <button type="button" onClick={fixEmail} className="font-semibold text-[#38A3A5] hover:underline">
                <span>Sign up again</span>
              </button>
            </div>
          </div>
        )}

        <button type="submit" disabled={busy} className={submitClass}>
          <span>{busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {mode === 'signin' && (
          <>
            <span>Don&apos;t have an account?</span>{' '}
            <button type="button" onClick={() => switchMode('signup')} className="font-semibold text-[#38A3A5] hover:underline">
              <span>Sign up</span>
            </button>
          </>
        )}
        {mode === 'signup' && (
          <>
            <span>Already have an account?</span>{' '}
            <button type="button" onClick={() => switchMode('signin')} className="font-semibold text-[#38A3A5] hover:underline">
              <span>Sign in</span>
            </button>
          </>
        )}
        {mode === 'forgot' && (
          <button type="button" onClick={() => switchMode('signin')} className="font-semibold text-[#38A3A5] hover:underline">
            <span>Back to sign in</span>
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
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (password.length < MIN_PASSWORD) {
      setFieldErrors({ password: `Password must be at least ${MIN_PASSWORD} characters.` });
      return;
    }
    if (password !== confirm) {
      setFieldErrors({ confirm: 'Passwords do not match.' });
      return;
    }
    setBusy(true);
    const message = await updatePassword(password);
    if (message) {
      setError(message);
      setBusy(false);
    }
  }

  return (
    <Shell title="Set a new password" subtitle="Choose a new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div>
          <PasswordInput
            value={password}
            onChange={setPassword}
            placeholder="New password"
            autoComplete="new-password"
            invalid={'password' in fieldErrors}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <div>
          <PasswordInput
            value={confirm}
            onChange={setConfirm}
            placeholder="Confirm new password"
            autoComplete="new-password"
            invalid={'confirm' in fieldErrors}
          />
          <FieldError message={fieldErrors.confirm} />
        </div>
        <Message error={error} />
        <button type="submit" disabled={busy} className={submitClass}>
          <span>{busy ? 'Saving...' : 'Save new password'}</span>
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        <button type="button" onClick={signOut} className="font-semibold text-[#38A3A5] hover:underline">
          <span>Cancel</span>
        </button>
      </p>
    </Shell>
  );
}