import { storageService } from './storageService';

const PREFIX = 'tradescope:';
export const STORAGE_KEYS = ['trades', 'journal', 'strategies', 'playbook', 'goals', 'settings'];
const ARRAY_KEYS = ['trades', 'journal', 'strategies', 'playbook', 'goals'];

export function createBackup() {
  const data = {};
  STORAGE_KEYS.forEach((key) => {
    data[key] = storageService.get(key);
  });
  return JSON.stringify({ app: 'TradeScope', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}

export function restoreBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(String(text).replace(/^\uFEFF/, ''));
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }

  if (!parsed || parsed.app !== 'TradeScope' || typeof parsed.data !== 'object' || parsed.data === null) {
    return { ok: false, error: 'This is not a TradeScope backup file.' };
  }

  const data = parsed.data;
  const keys = STORAGE_KEYS.filter((key) => data[key] !== undefined && data[key] !== null);
  if (keys.length === 0) return { ok: false, error: 'This backup is empty.' };

  for (const key of keys) {
    if (ARRAY_KEYS.includes(key) && !Array.isArray(data[key])) {
      return { ok: false, error: `The "${key}" data in this backup is corrupted.` };
    }
  }
  if (keys.includes('trades')) {
    const broken = data.trades.some((trade) => !trade || typeof trade.id !== 'string' || typeof trade.symbol !== 'string');
    if (broken) return { ok: false, error: 'The backup contains a corrupted trade.' };
  }

  // Keep the old data first so it can be restored if storage is full
  const previous = {};
  keys.forEach((key) => {
    previous[key] = storageService.get(key);
  });

  for (const key of keys) {
    if (!storageService.set(key, data[key])) {
      keys.forEach((k) => {
        if (previous[k] === null) storageService.remove(k);
        else storageService.set(k, previous[k]);
      });
      return { ok: false, error: 'Browser storage is full. The previous data was restored.' };
    }
  }

  return { ok: true, restored: keys };
}

export function clearAllData() {
  STORAGE_KEYS.forEach((key) => storageService.remove(key));
}

// Number of stored characters (the browser limit is about 5 million characters)
export function storageUsage() {
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PREFIX)) total += key.length + (localStorage.getItem(key) || '').length;
    }
  } catch {
    return 0;
  }
  return total;
}