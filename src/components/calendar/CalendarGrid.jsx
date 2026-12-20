import { format, isSameDay, isSameMonth, isToday } from 'date-fns';
import { dayKey } from '@/utils/calendarData';
import { formatMoney, formatPercent } from '@/utils/formatters';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// 7 day columns + 1 weekly summary column
const gridClass = 'grid grid-cols-[repeat(7,minmax(0,1fr))_8rem] gap-2';

// Large amounts are shortened: 1150 becomes $1.15K
function compactMoney(value) {
  return Math.abs(value) >= 1000 ? `${formatMoney(value / 1000)}K` : formatMoney(value);
}

// Splits the calendar days into weekly rows with their totals.
// Only days inside the opened month are counted.
function getWeeks(days, month, byDay) {
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const weekDays = days.slice(i, i + 7);
    const active = weekDays
      .filter((day) => isSameMonth(day, month))
      .map((day) => byDay[dayKey(day)])
      .filter(Boolean);
    weeks.push({
      days: weekDays,
      pnl: active.reduce((sum, data) => sum + data.pnl, 0),
      tradingDays: active.length,
    });
  }
  return weeks;
}

const headerChip = 'rounded-lg border bg-card py-2 text-center text-xs font-medium text-muted-foreground';

export default function CalendarGrid({ month, days, byDay, selected, onSelect }) {
  const weeks = getWeeks(days, month, byDay);

  return (
    <div className="-m-1 overflow-x-auto p-1">
      <div className="min-w-[800px]">
        <div className={`mb-2 ${gridClass}`}>
          {weekdays.map((name) => (
            <span key={name} className={headerChip}>{name}</span>
          ))}
          <span className={headerChip}>Summary</span>
        </div>

        <div className="space-y-2">
          {weeks.map((week, index) => (
            <div key={index} className={gridClass}>
              {week.days.map((day) => {
                const data = byDay[dayKey(day)];
                const inMonth = isSameMonth(day, month);
                const showData = inMonth && data;
                const isWin = showData && data.pnl >= 0;
                const tone = !showData
                  ? 'bg-card/40'
                  : isWin
                    ? 'border-profit/40 bg-profit/15 hover:bg-profit/20'
                    : 'border-loss/40 bg-loss/15 hover:bg-loss/20';
                const isSelected = selected && isSameDay(day, selected);
                const today = inMonth && isToday(day);
                const wins = showData ? data.trades.filter((trade) => trade.netPnl > 0).length : 0;
                const count = showData ? data.trades.length : 0;

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    disabled={!inMonth}
                    onClick={() => onSelect(day)}
                    aria-label={format(day, 'MMMM dd, yyyy')}
                    className={`flex h-24 flex-col rounded-lg border px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-1 focus-visible:ring-brand/70 ${tone} ${
                      inMonth ? 'cursor-pointer hover:border-brand/60' : 'cursor-default opacity-25'
                    } ${today ? 'border-brand/70' : ''} ${isSelected ? 'border-brand/80 ring-1 ring-brand/50' : ''}`}
                  >
                    <span className="self-end text-[11px] text-muted-foreground">{format(day, 'd')}</span>
                    {showData && (
                      <span className="flex flex-1 flex-col items-end justify-center pr-1 text-right">
                        <span
                          className={`text-[15px] font-bold leading-tight tabular-nums ${
                            isWin ? 'text-profit' : 'text-loss'
                          }`}
                        >
                          {compactMoney(data.pnl)}
                        </span>
                        <span className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                          {count} {count === 1 ? 'trade' : 'trades'}
                        </span>
                        <span className="text-[10px] leading-tight text-muted-foreground">
                          {formatPercent((wins / count) * 100)}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="flex h-24 flex-col items-center justify-center rounded-lg border bg-card p-2 text-center">
                <span className="text-[11px] text-muted-foreground">Week {index + 1}</span>
                <span
                  className={`mt-0.5 text-[15px] font-bold tabular-nums ${
                    week.pnl > 0 ? 'text-profit' : week.pnl < 0 ? 'text-loss' : ''
                  }`}
                >
                  {compactMoney(week.pnl)}
                </span>
                <span className="mt-0.5 text-[10px] text-muted-foreground">
                  {week.tradingDays} {week.tradingDays === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}