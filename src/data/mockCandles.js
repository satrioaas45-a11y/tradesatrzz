export const CANDLE_COUNT = 80;
export const ENTRY_INDEX = 30;
const INTERVAL = 300; // 5 menit, dalam detik

function hashString(text) {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Angka acak dengan benih tetap, supaya candle satu transaksi selalu sama.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCandles(trade) {
  const random = createRandom(hashString(trade.id));
  const decimals = trade.entry < 10 ? 5 : 2;
  const round = (value) => Number(value.toFixed(decimals));
  const volatility = Math.abs(trade.entry - trade.stopLoss) * 0.18;
  const noise = () => (random() - 0.5) * 2 * volatility;

  const durationCandles = Math.round((new Date(trade.exitDate) - new Date(trade.date)) / 60000 / 5);
  const exitIndex = ENTRY_INDEX + Math.min(40, Math.max(8, durationCandles));

  const prices = [trade.entry, trade.exit, trade.stopLoss, trade.takeProfit];
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const clamp = (value) => Math.min(high, Math.max(low, value));

  const closes = new Array(CANDLE_COUNT);
  closes[ENTRY_INDEX] = trade.entry;
  for (let i = ENTRY_INDEX - 1; i >= 0; i--) closes[i] = closes[i + 1] + noise();
  for (let i = ENTRY_INDEX + 1; i < exitIndex; i++) {
    const progress = (i - ENTRY_INDEX) / (exitIndex - ENTRY_INDEX);
    closes[i] = clamp(trade.entry + (trade.exit - trade.entry) * progress + noise() * 1.5);
  }
  closes[exitIndex] = trade.exit;
  for (let i = exitIndex + 1; i < CANDLE_COUNT; i++) closes[i] = closes[i - 1] + noise();

  // Chart menampilkan waktu UTC, jadi digeser agar sesuai jam di komputer Anda.
  const timeShift = -new Date().getTimezoneOffset() * 60;
  const entryTime = Math.floor(new Date(trade.date).getTime() / 1000 / INTERVAL) * INTERVAL + timeShift;

  const candles = closes.map((close, i) => {
    const open = i === 0 ? close - noise() : closes[i - 1];
    let top = Math.max(open, close) + random() * volatility * 0.6;
    let bottom = Math.min(open, close) - random() * volatility * 0.6;
    if (i > ENTRY_INDEX && i <= exitIndex) {
      top = Math.min(top, high);
      bottom = Math.max(bottom, low);
    }
    return {
      time: entryTime + (i - ENTRY_INDEX) * INTERVAL,
      open: round(open),
      high: round(top),
      low: round(bottom),
      close: round(close),
    };
  });

  return { candles, entryIndex: ENTRY_INDEX, exitIndex };
}