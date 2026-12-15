import { z } from 'zod';

export const contractSizes = { XAUUSD: 100, EURUSD: 100000, GBPUSD: 100000, BTCUSD: 1, SOLUSD: 1 };
export const strategyNames = ['Breakout', 'Pullback', 'Support and Resistance', 'Reversal', 'Trend Following'];

const price = z.coerce.number().positive('Harus lebih dari 0');

export const tradeSchema = z
  .object({
    symbol: z.enum(Object.keys(contractSizes)),
    direction: z.enum(['Long', 'Short']),
    date: z.string().min(1, 'Wajib diisi'),
    exitDate: z.string().min(1, 'Wajib diisi'),
    entry: price,
    exit: price,
    stopLoss: price,
    takeProfit: price,
    quantity: price,
    fees: z.coerce.number().min(0, 'Tidak boleh negatif'),
    strategy: z.string().min(1),
    tags: z.string(),
    notes: z.string(),
  })
  .superRefine((data, context) => {
    const side = data.direction === 'Long' ? 1 : -1;
    const fail = (path, message) => context.addIssue({ code: 'custom', path: [path], message });

    if ((data.entry - data.stopLoss) * side <= 0) fail('stopLoss', 'Posisi Stop Loss salah untuk arah ini');
    if ((data.takeProfit - data.entry) * side <= 0) fail('takeProfit', 'Posisi Take Profit salah untuk arah ini');
    if (data.exitDate < data.date) fail('exitDate', 'Exit tidak boleh sebelum entry');
  });

export function buildTrade(values) {
  const side = values.direction === 'Long' ? 1 : -1;
  const size = values.quantity * contractSizes[values.symbol];
  const grossPnl = Number(((values.exit - values.entry) * side * size).toFixed(2));
  const netPnl = Number((grossPnl - values.fees).toFixed(2));
  const risk = Math.abs(values.entry - values.stopLoss) * size;

  return {
    ...values,
    date: new Date(values.date).toISOString(),
    exitDate: new Date(values.exitDate).toISOString(),
    tags: values.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    grossPnl,
    netPnl,
    rMultiple: Number((netPnl / risk).toFixed(2)),
  };
}

// ===== Form cepat: cukup isi hasil profit atau loss =====

// Mengubah teks seperti "25.50", "-10", atau "25,5" menjadi angka. Hasil null berarti tidak valid.
export function parsePnl(text) {
  const clean = String(text ?? '').trim().replace(',', '.');
  if (clean === '') return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}

export const quickTradeSchema = z.object({
  symbol: z.enum(Object.keys(contractSizes)),
  direction: z.enum(['Long', 'Short']),
  date: z.string().min(1, 'Wajib diisi'),
  pnl: z
    .string()
    .trim()
    .min(1, 'Wajib diisi')
    .refine((value) => parsePnl(value) !== null, 'Masukkan angka, contoh: 25.50 atau -10'),
  strategy: z.string().min(1, 'Pilih strategi'),
  notes: z.string(),
});

export function buildQuickTrade(values) {
  const netPnl = Number(parsePnl(values.pnl).toFixed(2));
  const date = new Date(values.date).toISOString();

  return {
    symbol: values.symbol,
    direction: values.direction,
    date,
    exitDate: date,
    entry: null,
    exit: null,
    stopLoss: null,
    takeProfit: null,
    quantity: null,
    fees: 0,
    grossPnl: netPnl,
    netPnl,
    rMultiple: null,
    strategy: values.strategy,
    tags: [],
    notes: values.notes,
  };
}