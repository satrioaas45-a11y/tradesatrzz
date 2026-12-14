import {
  endOfDay, endOfMonth, endOfWeek, format, parseISO, startOfDay, startOfMonth, startOfWeek,
} from 'date-fns';
import { buildEquityData } from '@/utils/analyticsData';

export const reportTypes = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'custom', label: 'Custom Date' },
];

const monday = { weekStartsOn: 1 };

export function getReportRange(type, anchor, custom) {
  if (type === 'daily') {
    return { from: startOfDay(anchor), to: endOfDay(anchor), label: format(anchor, 'EEEE, dd MMMM yyyy') };
  }
  if (type === 'weekly') {
    const from = startOfWeek(anchor, monday);
    const to = endOfWeek(anchor, monday);
    return { from, to, label: `${format(from, 'dd MMM')} – ${format(to, 'dd MMM yyyy')}` };
  }
  if (type === 'monthly') {
    return { from: startOfMonth(anchor), to: endOfMonth(anchor), label: format(anchor, 'MMMM yyyy') };
  }

  const from = custom.from ? startOfDay(parseISO(custom.from)) : null;
  const to = custom.to ? endOfDay(parseISO(custom.to)) : null;
  const label =
    from || to
      ? `${from ? format(from, 'dd MMM yyyy') : 'Awal'} – ${to ? format(to, 'dd MMM yyyy') : 'Sekarang'}`
      : 'Semua transaksi';
  return { from, to, label };
}

export function filterByRange(trades, { from, to }) {
  return trades.filter((trade) => {
    const date = new Date(trade.date);
    return (!from || date >= from) && (!to || date <= to);
  });
}

// Beberapa hari: ekuitas per hari. Satu hari saja: ekuitas per transaksi.
export function buildProgressData(trades) {
  const days = buildEquityData(trades);
  if (days.length >= 2) return days;

  let equity = 0;
  return [...trades]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((trade, index) => {
      equity += trade.netPnl;
      return {
        key: trade.id,
        label: `${index + 1}. ${format(new Date(trade.date), 'HH:mm')}`,
        equity: Number(equity.toFixed(2)),
      };
    });
}