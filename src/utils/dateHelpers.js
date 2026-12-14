import { endOfDay, parseISO, startOfDay, startOfMonth, startOfWeek, startOfYear } from 'date-fns';

export const dateFilters = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
  { value: 'custom', label: 'Custom Date' },
];

const starts = {
  today: startOfDay,
  week: (date) => startOfWeek(date, { weekStartsOn: 1 }),
  month: startOfMonth,
  year: startOfYear,
};

export function filterTradesByDate(trades, filter, custom) {
  if (filter === 'all') return trades;

  let from = null;
  let to = endOfDay(new Date());

  if (filter === 'custom') {
    from = custom.from ? startOfDay(parseISO(custom.from)) : null;
    to = custom.to ? endOfDay(parseISO(custom.to)) : null;
  } else {
    from = starts[filter](new Date());
  }

  return trades.filter((trade) => {
    const date = new Date(trade.date);
    return (!from || date >= from) && (!to || date <= to);
  });
}