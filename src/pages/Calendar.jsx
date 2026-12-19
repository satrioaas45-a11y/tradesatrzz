import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addMonths, format, isSameMonth, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import TradeForm from '@/components/forms/TradeForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTradeStore } from '@/store/tradeStore';
import { dayKey, getCalendarDays, getMonthSummary, groupTradesByDay } from '@/utils/calendarData';
import { formatMoney, formatPercent } from '@/utils/formatters';

// Tanggal yang dipilih + jam sekarang, supaya form langsung terisi
const withCurrentTime = (day) => {
  const now = new Date();
  const result = new Date(day);
  result.setHours(now.getHours(), now.getMinutes(), 0, 0);
  return result;
};

export default function Calendar() {
  const trades = useTradeStore((state) => state.trades);
  const addTrade = useTradeStore((state) => state.addTrade);
  const navigate = useNavigate();
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const panelRef = useRef(null);

  const byDay = groupTradesByDay(trades);
  const { stats } = getMonthSummary(trades, month);
  const selectedData = selected ? byDay[dayKey(selected)] : null;
  const calendarDays = getCalendarDays(month);
  const tradingDays = calendarDays.filter((day) => isSameMonth(day, month) && byDay[dayKey(day)]).length;

  // Panel tanggal terbuka lalu layar bergeser ke sana
  useEffect(() => {
    if (selected) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selected]);

  const changeMonth = (next) => {
    setMonth(next);
    setSelected(null);
  };

  const saveTrade = (values) => {
    addTrade(values);
    setAdding(false);
  };

  const summary = [
    { label: 'Total P&L Bulan Ini', value: formatMoney(stats.netPnl), color: stats.netPnl >= 0 ? 'text-profit' : 'text-loss' },
    { label: 'Total Transaksi', value: stats.totalTrades },
    { label: 'Win Rate', value: formatPercent(stats.winRate) },
  ];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">Calendar</h1>
          <span className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            Statistik bulan ini:{' '}
            <span className={`font-mono font-semibold ${stats.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
              {formatMoney(stats.netPnl)}
            </span>{' '}
            · {tradingDays} hari
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Bulan sebelumnya" onClick={() => changeMonth(subMonths(month, 1))}>
            <ChevronLeft />
          </Button>
          <span className="min-w-36 text-center text-sm font-semibold">{format(month, 'MMMM yyyy')}</span>
          <Button variant="outline" size="icon" aria-label="Bulan berikutnya" onClick={() => changeMonth(addMonths(month, 1))}>
            <ChevronRight />
          </Button>
          <Button variant="outline" onClick={() => changeMonth(new Date())}>Hari ini</Button>
        </div>
      </div>

      <div className="mb-5 grid gap-5 sm:grid-cols-3">
        {summary.map((item) => (
          <Card key={item.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${item.color ?? ''}`}>{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent>
          <CalendarGrid month={month} days={calendarDays} byDay={byDay} selected={selected} onSelect={setSelected} />
        </CardContent>
      </Card>

      {selected && (
        <div ref={panelRef} className="scroll-mt-20">
          <Card className="mt-5">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle>{format(selected, 'EEEE, dd MMMM yyyy')}</CardTitle>
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus /> Tambah Transaksi
              </Button>
            </CardHeader>
            <CardContent>
              {selectedData ? (
                <div className="overflow-x-auto">
                  <table className="w-full whitespace-nowrap text-left text-sm">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="py-2 pr-4 font-medium">Jam</th>
                        <th className="py-2 pr-4 font-medium">Symbol</th>
                        <th className="py-2 pr-4 font-medium">Direction</th>
                        <th className="py-2 pr-4 font-medium">Strategy</th>
                        <th className="py-2 text-right font-medium">Net P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedData.trades.map((trade) => (
                        <tr
                          key={trade.id}
                          tabIndex={0}
                          role="link"
                          aria-label={`Buka jurnal ${trade.id}`}
                          onClick={() => navigate(`/trades/${trade.id}`)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              navigate(`/trades/${trade.id}`);
                            }
                          }}
                          className="cursor-pointer border-t transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                        >
                          <td className="py-3 pr-4 font-mono">{format(new Date(trade.date), 'HH:mm')}</td>
                          <td className="py-3 pr-4 font-medium text-brand">{trade.symbol}</td>
                          <td className={`py-3 pr-4 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>● {trade.direction}</td>
                          <td className="py-3 pr-4">{trade.strategy}</td>
                          <td className={`py-3 text-right font-mono tabular-nums ${trade.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                            {formatMoney(trade.netPnl)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Belum ada transaksi pada tanggal ini. Klik "Tambah Transaksi" untuk mencatatnya.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={adding} onOpenChange={(open) => !open && setAdding(false)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Tambah Transaksi</DialogTitle>
            <DialogDescription>
              {selected ? `Tanggal ${format(selected, 'dd MMMM yyyy')} sudah terisi. ` : ''}Cukup isi hasil profit atau loss.
            </DialogDescription>
          </DialogHeader>
          {adding && selected && (
            <TradeForm initialDate={withCurrentTime(selected)} onSubmit={saveTrade} onCancel={() => setAdding(false)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}