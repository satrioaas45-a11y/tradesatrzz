import { z } from 'zod';

export const contractSizes = { XAUUSD: 100, EURUSD: 100000, GBPUSD: 100000, BTCUSD: 1, SOLUSD: 1 };
export const strategyNames = ['Breakout', 'Pullback', 'Support and Resistance', 'Reversal', 'Trend Following'];

const price = z.coerce.number().positive('Must be greater than 0');

export const tradeSchema = z
  .object({
    symbol: z.enum(Object.keys(contractSizes)),
    direction: z.enum(['Long', 'Short']),
    date: z.string().min(1, 'Required'),
    exitDate: z.string().min(1, 'Required'),
    entry: price,
    exit: price,
    stopLoss: price,
    takeProfit: price,
    quantity: price,
    fees: z.coerce.number().min(0, 'Cannot be negative'),
    strategy: z.string().min(1),
    tags: z.string(),
    notes: z.string(),
  })
  .superRefine((data, context) => {
    const side = data.direction === 'Long' ? 1 : -1;
    const fail = (path, message) => context.addIssue({ code: 'custom', path: [path], message });

    if ((data.entry - data.stopLoss) * side <= 0) fail('stopLoss', 'Stop Loss is on the wrong side for this direction');
    if ((data.takeProfit - data.entry) * side <= 0) fail('takeProfit', 'Take Profit is on the wrong side for this direction');
    if (data.exitDate < data.date) fail('exitDate', 'Exit cannot be before entry');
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

// ===== Quick form: just enter your profit or loss =====

// Turns text like "25.50", "-10", or "25,5" into a number. A null result means invalid.
export function parsePnl(text) {
  const clean = String(text ?? '').trim().replace(',', '.');
  if (clean === '') return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}

export const quickTradeSchema = z.object({
  symbol: z.enum(Object.keys(contractSizes)),
  direction: z.enum(['Long', 'Short']),
  date: z.string().min(1, 'Required'),
  pnl: z
    .string()
    .trim()
    .min(1, 'Required')
    .refine((value) => parsePnl(value) !== null, 'Enter a number, for example: 25.50 or -10'),
  strategy: z.string().min(1, 'Choose a strategy'),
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