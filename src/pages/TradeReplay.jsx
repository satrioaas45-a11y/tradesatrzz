import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react';
import ReplayChart from '@/components/charts/ReplayChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateCandles } from '@/data/mockCandles';
import { useTradeStore } from '@/store/tradeStore';
import { formatMoney } from '@/utils/formatters';
import { contractSizes } from '@/utils/tradeRules';

const speeds = [1, 2, 4];
const pnlColor = (value) => (value >= 0 ? 'text-profit' : 'text-loss');
const formatDate = (date) => format(new Date(date), 'dd MMM yyyy, HH:mm');

function Info({ label, children, className = '' }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 font-mono text-sm ${className}`}>{children}</dd>
    </div>
  );
}

function ReplayPlayer({ trade }) {
  const { candles, entryIndex, exitIndex } = useMemo(() => generateCandles(trade), [trade]);
  const total = candles.length;
  const start = entryIndex + 1;
  const [visible, setVisible] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => setVisible((count) => Math.min(count + 1, total)), 600 / speed);
    return () => clearInterval(timer);
  }, [playing, speed, total]);

  useEffect(() => {
    if (visible >= total) setPlaying(false);
  }, [visible, total]);

  const togglePlay = () => {
    if (!playing && visible >= total) setVisible(start);
    setPlaying(!playing);
  };
  const step = (amount) => {
    setPlaying(false);
    setVisible((count) => Math.min(total, Math.max(1, count + amount)));
  };
  const restart = () => {
    setPlaying(false);
    setVisible(start);
  };

  const side = trade.direction === 'Long' ? 1 : -1;
  const lastClose = candles[visible - 1].close;
  let phase = 'Sebelum entry';
  let pnl = null;
  if (visible > exitIndex) {
    phase = 'Transaksi selesai';
    pnl = { label: 'Net P&L akhir', value: trade.netPnl };
  } else if (visible > entryIndex) {
    phase = 'Transaksi berjalan';
    pnl = { label: 'P&L berjalan (sebelum fees)', value: (lastClose - trade.entry) * side * trade.quantity * contractSizes[trade.symbol] };
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardContent className="space-y-4">
          <div className="h-[420px] overflow-hidden rounded-lg">
            <ReplayChart trade={trade} candles={candles} entryIndex={entryIndex} exitIndex={exitIndex} visibleCount={visible} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Candle sebelumnya" onClick={() => step(-1)}>
              <StepBack />
            </Button>
            <Button onClick={togglePlay}>
              {playing ? <Pause /> : <Play />} {playing ? 'Pause' : 'Play'}
            </Button>
            <Button variant="outline" size="icon" aria-label="Candle berikutnya" onClick={() => step(1)}>
              <StepForward />
            </Button>
            <Button variant="outline" size="icon" aria-label="Ulangi dari entry" onClick={restart}>
              <RotateCcw />
            </Button>
            <div className="ml-auto flex gap-2">
              {speeds.map((item) => (
                <Button key={item} size="sm" variant={speed === item ? 'default' : 'outline'} onClick={() => setSpeed(item)}>
                  {item}x
                </Button>
              ))}
            </div>
          </div>

          <div>
            <input
              type="range"
              min={1}
              max={total}
              value={visible}
              aria-label="Timeline replay"
              onChange={(event) => {
                setPlaying(false);
                setVisible(Number(event.target.value));
              }}
              className="w-full accent-[#6366F1]"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Candle {visible} dari {total} · Entry di candle {entryIndex + 1} · Exit di candle {exitIndex + 1}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader><CardTitle>Informasi Transaksi</CardTitle></CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              {phase}
              {pnl && (
                <>
                  {' · '}{pnl.label}: <span className={`font-mono font-semibold ${pnlColor(pnl.value)}`}>{formatMoney(pnl.value)}</span>
                </>
              )}
            </p>
            <dl className="grid grid-cols-2 gap-4">
              <Info label="Symbol">{trade.symbol}</Info>
              <Info label="Direction" className={trade.direction === 'Long' ? 'text-profit' : 'text-loss'}>● {trade.direction}</Info>
              <Info label="Entry">{trade.entry}</Info>
              <Info label="Exit">{trade.exit}</Info>
              <Info label="Stop Loss">{trade.stopLoss}</Info>
              <Info label="Take Profit">{trade.takeProfit}</Info>
              <Info label="Net P&L" className={pnlColor(trade.netPnl)}>{formatMoney(trade.netPnl)}</Info>
              <Info label="R-Multiple" className={pnlColor(trade.netPnl)}>{trade.rMultiple.toFixed(2)}R</Info>
              <Info label="Strategy">{trade.strategy}</Info>
              <Info label="Quantity">{trade.quantity}</Info>
              <Info label="Entry Date">{formatDate(trade.date)}</Info>
              <Info label="Exit Date">{formatDate(trade.exitDate)}</Info>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Catatan Evaluasi</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {trade.mistakes?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {trade.mistakes.map((name) => (
                  <span key={name} className="rounded-full border border-loss/30 bg-loss/10 px-2.5 py-0.5 text-xs text-loss">{name}</span>
                ))}
              </div>
            )}
            <p className="whitespace-pre-wrap">{trade.evaluation || trade.notes || 'Belum ada catatan.'}</p>
            <Link to={`/trades/${trade.id}`} className="inline-block text-brand underline-offset-4 hover:underline">
              Buka detail dan edit catatan
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function TradeReplay() {
  const trades = useTradeStore((state) => state.trades);
  const [tradeId, setTradeId] = useState(trades[0]?.id);
  const trade = trades.find((item) => item.id === tradeId) ?? trades[0];

  if (!trade) {
    return (
      <>
        <h1 className="mb-5 text-2xl font-semibold">Trade Replay</h1>
        <Card>
          <CardContent className="text-sm text-muted-foreground">Belum ada transaksi untuk diputar ulang.</CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Trade Replay</h1>
        <select
          value={trade.id}
          onChange={(event) => setTradeId(event.target.value)}
          aria-label="Pilih transaksi"
          className="max-w-full rounded-lg border bg-card px-3 py-2 text-sm"
        >
          {trades.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} · {item.symbol} · {item.direction} · {formatMoney(item.netPnl)}
            </option>
          ))}
        </select>
      </div>

      <ReplayPlayer key={trade.id} trade={trade} />

      <p className="mt-3 text-xs text-muted-foreground">
        Candle pada halaman ini adalah data simulasi yang dibuat dari harga entry, exit, SL, dan TP transaksi. Bukan data pasar sungguhan.
      </p>
    </>
  );
}