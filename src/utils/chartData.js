import { format } from 'date-fns';

export function buildDailyData(trades) {
  const days = new Map();

  [...trades]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((trade) => {
      const key = format(new Date(trade.date), 'yyyy-MM-dd');
      const day = days.get(key) ?? { key, label: format(new Date(trade.date), 'dd MMM'), pnl: 0 };
      day.pnl += trade.netPnl;
      days.set(key, day);
    });

  let equity = 0;
  return [...days.values()].map((day) => {
    equity += day.pnl;
    return { ...day, pnl: Number(day.pnl.toFixed(2)), equity: Number(equity.toFixed(2)) };
  });
}