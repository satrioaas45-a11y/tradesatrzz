import { format, startOfWeek } from 'date-fns';
import { calculateStats } from '@/utils/calculations';

export const BIN_WIDTH = 100;

const byDate = (a, b) => a.date.localeCompare(b.date);
const weekStart = (date) => startOfWeek(date, { weekStartsOn: 1 });

const periods = {
  day: { key: (date) => format(date, 'yyyy-MM-dd'), label: (date) => format(date, 'dd MMM') },
  week: { key: (date) => format(weekStart(date), 'yyyy-MM-dd'), label: (date) => format(weekStart(date), 'dd MMM') },
  month: { key: (date) => format(date, 'yyyy-MM'), label: (date) => format(date, 'MMM yyyy') },
};

// Sesi memakai jam UTC: Asia 00-08, London 08-13, New York 13-22.
export function getSession(trade) {
  const hour = new Date(trade.date).getUTCHours();
  if (hour < 8) return 'Asia';
  if (hour < 13) return 'London';
  if (hour < 22) return 'New York';
  return 'Off-hours';
}

export function buildPeriodData(trades, period) {
  const { key, label } = periods[period];
  const groups = new Map();

  [...trades].sort(byDate).forEach((trade) => {
    const date = new Date(trade.date);
    const groupKey = key(date);
    const group = groups.get(groupKey) ?? { key: groupKey, label: label(date), pnl: 0, trades: 0 };
    group.pnl += trade.netPnl;
    group.trades += 1;
    groups.set(groupKey, group);
  });

  return [...groups.values()].map((group) => ({ ...group, pnl: Number(group.pnl.toFixed(2)) }));
}

export function buildEquityData(trades) {
  let equity = 0;
  return buildPeriodData(trades, 'day').map((day) => {
    equity += day.pnl;
    return { ...day, equity: Number(equity.toFixed(2)) };
  });
}

export function buildGroupStats(trades, getKey) {
  const groups = {};
  trades.forEach((trade) => {
    const key = getKey(trade);
    (groups[key] ??= []).push(trade);
  });

  return Object.entries(groups)
    .map(([name, items]) => {
      const stats = calculateStats(items);
      return { name, pnl: Number(stats.netPnl.toFixed(2)), trades: stats.totalTrades, winRate: stats.winRate };
    })
    .sort((a, b) => b.pnl - a.pnl);
}

// Histogram Net P&L per kelompok $100. Kelompok "0" berisi hasil 0 sampai di bawah $100.
export function buildDistribution(trades) {
  if (trades.length === 0) return [];

  const counts = new Map();
  trades.forEach((trade) => {
    const start = Math.floor(trade.netPnl / BIN_WIDTH) * BIN_WIDTH;
    counts.set(start, (counts.get(start) ?? 0) + 1);
  });

  const starts = [...counts.keys()];
  const bins = [];
  for (let start = Math.min(...starts); start <= Math.max(...starts); start += BIN_WIDTH) {
    bins.push({ start, count: counts.get(start) ?? 0 });
  }
  return bins;
}