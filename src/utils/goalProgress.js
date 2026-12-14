import { endOfMonth, endOfWeek, isWithinInterval, parseISO, startOfMonth, startOfWeek } from 'date-fns';

export const goalTypes = {
  maxTrades: {
    label: 'Batas jumlah transaksi',
    unit: 'transaksi',
    limit: true,
    description: 'Maksimal transaksi per periode. Membantu mencegah overtrading.',
  },
  journalDays: {
    label: 'Konsistensi jurnal',
    unit: 'hari',
    description: 'Jumlah hari berbeda tempat Anda menulis catatan jurnal.',
  },
  planCompliance: {
    label: 'Kepatuhan trading plan',
    unit: '%',
    description: 'Persentase transaksi yang tidak ditandai kesalahan "Ignoring Trading Plan".',
  },
  weeklyReview: {
    label: 'Evaluasi transaksi',
    unit: 'evaluasi',
    description: 'Jumlah transaksi yang evaluasinya sudah Anda tulis di halaman detail.',
  },
};

export const periodNames = { weekly: 'Minggu ini', monthly: 'Bulan ini' };

export function getPeriodRange(period, now = new Date()) {
  return period === 'monthly'
    ? { from: startOfMonth(now), to: endOfMonth(now) }
    : { from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfWeek(now, { weekStartsOn: 1 }) };
}

export function calculateGoalProgress(goal, trades, journalEntries, now = new Date()) {
  const range = getPeriodRange(goal.period, now);
  const inRange = (date) => isWithinInterval(date, range);
  const periodTrades = trades.filter((trade) => inRange(new Date(trade.date)));
  const target = goal.target;
  let current = 0;

  if (goal.type === 'maxTrades') current = periodTrades.length;
  if (goal.type === 'weeklyReview') current = periodTrades.filter((trade) => trade.evaluation?.trim()).length;
  if (goal.type === 'journalDays') {
    current = new Set(journalEntries.filter((entry) => inRange(parseISO(entry.date))).map((entry) => entry.date)).size;
  }
  if (goal.type === 'planCompliance') {
    if (periodTrades.length === 0) return { range, current: null, target, percent: 0, state: 'empty' };
    const ignored = periodTrades.filter((trade) => trade.mistakes?.includes('Ignoring Trading Plan')).length;
    current = Math.round(((periodTrades.length - ignored) / periodTrades.length) * 100);
  }

  const percent = Math.min(100, (current / target) * 100);
  const state = goalTypes[goal.type].limit
    ? current > target ? 'exceeded' : 'within'
    : current >= target ? 'achieved' : 'progress';

  return { range, current, target, percent, state };
}