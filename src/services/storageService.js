import { supabase } from '../lib/supabase';

const PREFIX = 'tradescope:';
const OWNER_KEY = '__owner';
const DEBOUNCE_MS = 800;
const REMOVED = Symbol('removed');

// Only these keys are synced to the cloud (same as the backup keys)
export const SYNC_KEYS = ['trades', 'journal', 'strategies', 'playbook', 'goals', 'settings'];

let userId = null;
let status = 'idle'; // idle | saving | saved | error
let inflight = 0;
const listeners = new Set();
const timers = new Map();
const pending = new Map(); // key -> value, or REMOVED
const waiting = new Set(); // promises of requests that are running
const hydrations = new Map(); // uid -> promise (avoids running twice in dev mode)

function setStatus(next) {
  if (status === next) return;
  status = next;
  listeners.forEach((listener) => listener());
}

// Direct access to the browser storage (never triggers a cloud sync)
const local = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      console.warn('Data could not be saved in this browser.');
      return false;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      // storage unavailable, nothing to remove
    }
  },
};

// Compares values without caring about the order of object keys (the database may reorder them)
export function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]));
}

async function send(key) {
  if (!pending.has(key) || !userId) return;
  const value = pending.get(key);
  pending.delete(key);
  timers.delete(key);

  inflight += 1;
  const request = (async () => {
    try {
      const table = supabase.from('user_data');
      const { error } =
        value === REMOVED
          ? await table.delete().eq('user_id', userId).eq('key', key)
          : await table.upsert(
              { user_id: userId, key, value, updated_at: new Date().toISOString() },
              { onConflict: 'user_id,key' },
            );
      if (error) throw error;
      return true;
    } catch (problem) {
      console.warn(`Cloud sync failed for "${key}":`, problem?.message ?? problem);
      return false;
    }
  })();

  waiting.add(request);
  const ok = await request;
  waiting.delete(request);
  inflight -= 1;

  if (!ok) setStatus('error');
  else if (inflight === 0 && pending.size === 0 && status !== 'error') setStatus('saved');
}

function schedule(key, value) {
  if (!userId || !SYNC_KEYS.includes(key)) return;
  pending.set(key, value);
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(() => send(key), DEBOUNCE_MS));
  setStatus('saving');
}

export const storageService = {
  get: local.get,

  set(key, value) {
    const ok = local.set(key, value);
    if (ok) schedule(key, value);
    return ok;
  },

  remove(key) {
    local.remove(key);
    schedule(key, REMOVED);
  },

  // ----- cloud sync -----
  setUser(id) {
    userId = id;
    if (!id) {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
      pending.clear();
      setStatus('idle');
    }
  },

  getStatus: () => status,

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  // Sends everything that is waiting right now (call before reloading the page)
  async flush() {
    [...timers.values()].forEach((timer) => clearTimeout(timer));
    await Promise.all([...pending.keys()].map((key) => send(key)));
    await Promise.all([...waiting]);
    return status !== 'error';
  },

  // Cloud is the source of truth. Keys that only exist locally are uploaded.
  hydrate(uid) {
    if (!hydrations.has(uid)) {
      const job = runHydrate(uid).finally(() => setTimeout(() => hydrations.delete(uid), 3000));
      hydrations.set(uid, job);
    }
    return hydrations.get(uid);
  },

  // Removes all app data from this browser (used when signing out)
  clearLocal() {
    SYNC_KEYS.forEach((key) => local.remove(key));
    local.remove(OWNER_KEY);
  },
};

async function runHydrate(uid) {
  try {
    // Another account used this browser before: its data must not be mixed in
    const owner = local.get(OWNER_KEY);
    if (owner && owner !== uid) SYNC_KEYS.forEach((key) => local.remove(key));

    const { data, error } = await supabase.from('user_data').select('key,value');
    if (error) throw error;

    const cloud = new Map((data ?? []).map((row) => [row.key, row.value]));
    const upload = [];
    let changed = false;

    SYNC_KEYS.forEach((key) => {
      const here = local.get(key);
      if (cloud.has(key)) {
        if (!deepEqual(here, cloud.get(key))) {
          local.set(key, cloud.get(key));
          changed = true;
        }
      } else if (here !== null) {
        upload.push({ user_id: uid, key, value: here, updated_at: new Date().toISOString() });
      }
    });

    if (upload.length > 0) {
      const { error: uploadError } = await supabase.from('user_data').upsert(upload, { onConflict: 'user_id,key' });
      if (uploadError) throw uploadError;
    }

    local.set(OWNER_KEY, uid);
    return { ok: true, changed };
  } catch (problem) {
    return { ok: false, changed: false, message: problem?.message ?? 'Could not reach the server.' };
  }
}