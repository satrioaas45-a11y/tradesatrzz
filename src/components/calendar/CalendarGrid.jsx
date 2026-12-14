import { format, isSameDay, isSameMonth, isToday } from 'date-fns';
import { dayKey } from '@/utils/calendarData';
import { formatMoney, formatPercent } from '@/utils/formatters';

const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
// 7 kolom hari + 1 kolom ringkasan mingguan
const gridClass = 'grid grid-cols-[repeat(7,minmax(0,1fr))_8rem] gap-2';

// Membagi hari-hari kalender menjadi baris mingguan beserta totalnya.
// Hanya hari di bulan yang dibuka yang dihitung.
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

export default function CalendarGrid({ month, days, byDay, selected, onSelect }) {
  const weeks = getWeeks(days, month, byDay);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className={`mb-2 text-center text-xs text-muted-foreground ${gridClass}`}>
          {weekdays.map((name) => (
            <span key={name}>{name}</span>
          ))}
          <span>Ringkasan</span>
        </div>

        <div className="space-y-2">
          {weeks.map((week, index) => (
            <div key={index} className={gridClass}>
              {week.days.map((day) => {
                const data = byDay[dayKey(day)];
                const inMonth = isSameMonth(day, month);
                const showData = inMonth && data;
                const tone = !showData
                  ? ''
                  : data.pnl >= 0
                    ? 'border-profit/30 bg-profit/10'
                    : 'border-loss/30 bg-loss/10';
                const isSelected = selected && isSameDay(day, selected);
                const today = inMonth && isToday(day);
                const wins = showData ? data.trades.filter((trade) => trade.netPnl > 0).length : 0;

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    disabled={!inMonth}
                    onClick={() => onSelect(day)}
                    aria-label={format(day, 'dd MMMM yyyy')}
                    className={`flex h-24 flex-col rounded-lg border p-2 text-left transition-colors ${tone} ${
                      inMonth ? 'cursor-pointer hover:border-brand/60' : 'cursor-default opacity-25'
                    } ${today ? 'border-brand/60' : ''} ${isSelected ? 'ring-2 ring-brand' : ''}`}
                  >
                    <span className="text-xs text-muted-foreground">{format(day, 'd')}</span>
                    {showData && (
                      <span
                        className={`mt-auto font-mono text-xs font-semibold ${
                          data.pnl >= 0 ? 'text-profit' : 'text-loss'
                        }`}
                      >
                        {formatMoney(data.pnl)}
                      </span>
                    )}
                    {showData && (
                      <span className="text-[10px] leading-tight text-muted-foreground">
                        {data.trades.length} trade · {formatPercent((wins / data.trades.length) * 100)}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="flex h-24 flex-col justify-center rounded-lg border bg-card p-2 text-center">
                <span className="text-[11px] text-muted-foreground">Minggu {index + 1}</span>
                <span
                  className={`font-mono text-sm font-semibold ${
                    week.pnl > 0 ? 'text-profit' : week.pnl < 0 ? 'text-loss' : ''
                  }`}
                >
                  {formatMoney(week.pnl)}
                </span>
                <span className="text-[10px] text-muted-foreground">{week.tradingDays} hari</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}