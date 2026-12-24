import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const TYPES = [
  { value: 'bug', label: 'Bug / problem' },
  { value: 'other', label: 'Other' },
];
const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;
const COOLDOWN_MS = 30_000; // simple protection against double clicks and spam
const LAST_SENT_KEY = 'tradesatrzz:feedback-last';

function secondsLeft() {
  try {
    const last = Number(localStorage.getItem(LAST_SENT_KEY)) || 0;
    return Math.max(0, Math.ceil((last + COOLDOWN_MS - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export default function FeedbackModal({ open, onClose }) {
  const { user } = useAuth();
  const [type, setType] = useState('bug');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // Start fresh every time the window is opened
  useEffect(() => {
    if (!open) return;
    setType('bug');
    setMessage('');
    setError('');
    setDone(false);
    setBusy(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const text = message.trim();
    if (text.length < MIN_LENGTH) {
      setError(`Please write at least ${MIN_LENGTH} characters so we can understand it.`);
      return;
    }
    const wait = secondsLeft();
    if (wait > 0) {
      setError(`Please wait ${wait} seconds before sending another message.`);
      return;
    }

    setBusy(true);
    const { error: insertError } = await supabase.from('feedback').insert({
      user_id: user.id,
      email: user.email,
      type,
      message: text,
      page: window.location.pathname,
      user_agent: navigator.userAgent.slice(0, 300),
    });
    setBusy(false);

    if (insertError) {
      console.warn('Feedback could not be sent:', insertError.message);
      setError('Could not send your message. Please try again later.');
      return;
    }
    try {
      localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
    } catch {
      // the cooldown just will not be remembered
    }
    setDone(true);
  }

  // Rendered in <body>, because the header has a blur effect that would trap a fixed window inside it
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Send feedback"
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0B1220] p-6 text-slate-100 shadow-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              <span>Send feedback</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              <span>Found a problem? Tell us, we read every message.</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="space-y-4 py-4 text-center">
            <p className="text-sm font-medium text-emerald-400">
              <span>Thank you! Your message was sent.</span>
            </p>
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg bg-[#0E7FA6] px-6 text-sm font-semibold text-white hover:bg-[#38A3A5]"
            >
              <span>Close</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="flex gap-2">
              {TYPES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setType(item.value)}
                  aria-pressed={type === item.value}
                  className={`flex-1 rounded-lg border px-2 py-2 text-xs font-medium transition ${
                    type === item.value
                      ? 'border-[#38A3A5] bg-[#38A3A5]/15 text-white'
                      : 'border-white/10 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, MAX_LENGTH))}
                rows={5}
                placeholder="What happened? What did you expect?"
                className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#38A3A5] focus:ring-2 focus:ring-[#38A3A5]/30"
              />
              <p className="mt-1 text-right text-[11px] text-slate-500">
                <span>
                  {message.length} / {MAX_LENGTH}
                </span>
              </p>
            </div>

            {error && (
              <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                <span>{error}</span>
              </p>
            )}

            <p className="text-[11px] text-slate-500">
              <span>Your account email and the page you are on are sent with the message, so we can reply and find the problem.</span>
            </p>

            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-lg bg-[#0E7FA6] text-sm font-semibold text-white transition hover:bg-[#38A3A5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{busy ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}