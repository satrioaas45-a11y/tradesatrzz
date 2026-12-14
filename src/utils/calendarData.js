import { eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from 'date-fns';
import { calculateStats } from '@/utils/calculations';

export const dayKey = (date) => format(date, 'yyyy-MM-dd');

// Mengelompokkan transaksi per tanggal: { '2026-12-04': { pnl, trades } }
export function groupTradesByDay(trades) {
  const days = {};
  trades.forEach((trade) => {
    const key = dayKey(new Date(trade.date));
    days[key] ??= { pnl: 0, trades: [] };
    days[key].pnl += trade.netPnl;
    days[key].trades.push(trade);
  });
  return days;
}

// Semua tanggal yang tampil di kalender (minggu dimulai Senin)
export function getCalendarDays(month) {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });
}

export function getMonthSummary(trades, month) {
  const key = format(month, 'yyyy-MM');
  const monthTrades = trades.filter((trade) => format(new Date(trade.date), 'yyyy-MM') === key);
  return { trades: monthTrades, stats: calculateStats(monthTrades) };
}