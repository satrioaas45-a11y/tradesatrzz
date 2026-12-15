import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Trash2 } from 'lucide-react';
import ScreenshotUpload from '@/components/common/ScreenshotUpload';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mistakeTypes } from '@/data/mistakeTypes';
import { useTradeStore } from '@/store/tradeStore';
import { formatMoney } from '@/utils/formatters';

const textarea = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground';
const formatDate = (date) => format(new Date(date), 'dd MMM yyyy, HH:mm');

function Info({ label, children, className = '' }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-1 font-mono ${className}`}>{children}</p>
    </div>
  );
}

function TradeDetailContent({ trade }) {
  const updateTrade = useTradeStore((state) => state.updateTrade);
  const deleteTrade = useTradeStore((state) => state.deleteTrade);
  const navigate = useNavigate();
  const [notes, setNotes] = useState(trade.notes ?? '');
  const [evaluation, setEvaluation] = useState(trade.evaluation ?? '');
  const [mistakes, setMistakes] = useState(trade.mistakes ?? []);
  const [saved, setSaved] = useState(false);

  const isLong = trade.direction === 'Long';
  const pnlColor = trade.netPnl >= 0 ? 'text-profit' : 'text-loss';
  // Transaksi yang dicatat lewat form cepat tidak punya harga entry/exit
  const hasPrices = trade.entry != null;
  const hasR = Number.isFinite(trade.rMultiple);
  const reward = hasPrices ? Math.abs(trade.takeProfit - trade.entry) : 0;
  const risk = hasPrices ? Math.abs(trade.entry - trade.stopLoss) : 0;
  const screenshots = trade.screenshots ?? {};

  const toggleMistake = (name) => {
    setSaved(false);
    setMistakes(mistakes.includes(name) ? mistakes.filter((item) => item !== name) : [...mistakes, name]);
  };

  const saveJournal = () => {
    updateTrade(trade.id, { notes, evaluation, mistakes });
    setSaved(true);
  };

  const saveScreenshot = (kind) => (image) =>
    updateTrade(trade.id, { screenshots: { ...screenshots, [kind]: image } });

  const removeTrade = () => {
    if (window.confirm(`Hapus transaksi ${trade.id}?`)) {
      deleteTrade(trade.id);
      navigate('/trades');
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link to="/trades">
            <ArrowLeft /> Kembali
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={removeTrade}>
          <Trash2 className="text-loss" /> Hapus
        </Button>
      </div>

      <div className="mb-5 flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-semibold">{trade.symbol}</h1>
        <span className={isLong ? 'text-profit' : 'text-loss'}>● {isLong ? 'Buy (Long)' : 'Sell (Short)'}</span>
        <span className="text-sm text-muted-foreground">{trade.id}</span>
      </div>

      <Card>
        <CardContent className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {hasPrices && (
            <>
              <Info label="Entry Price">{trade.entry}</Info>
              <Info label="Exit Price">{trade.exit}</Info>
              <Info label="Stop Loss">{trade.stopLoss}</Info>
              <Info label="Take Profit">{trade.takeProfit}</Info>
              <Info label="Quantity">{trade.quantity}</Info>
            </>
          )}
          <Info label="Net P&L" className={pnlColor}>{formatMoney(trade.netPnl)}</Info>
          {hasPrices && risk > 0 && <Info label="Risk/Reward">1 : {(reward / risk).toFixed(2)}</Info>}
          {hasR && <Info label="R-Multiple" className={pnlColor}>{trade.rMultiple.toFixed(2)}R</Info>}
          <Info label={hasPrices ? 'Entry Date' : 'Tanggal'}>{formatDate(trade.date)}</Info>
          {hasPrices && <Info label="Exit Date">{formatDate(trade.exitDate)}</Info>}
          <Info label="Strategy">{trade.strategy}</Info>
          <div>
            <p className="text-sm text-muted-foreground">Tags</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {trade.tags?.length ? (
                trade.tags.map((tag) => (
                  <span key={tag} className="rounded-full border px-2.5 py-0.5 text-xs">{tag}</span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Screenshot Entry</CardTitle></CardHeader>
          <CardContent>
            <ScreenshotUpload label="Gambar saat entry" value={screenshots.entry} onChange={saveScreenshot('entry')} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Screenshot Exit</CardTitle></CardHeader>
          <CardContent>
            <ScreenshotUpload label="Gambar saat exit" value={screenshots.exit} onChange={saveScreenshot('exit')} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader><CardTitle>Catatan dan Evaluasi</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <label className="block space-y-1 text-sm text-muted-foreground">
            <span>Trading notes</span>
            <textarea rows={4} className={textarea} value={notes} onChange={(e) => { setNotes(e.target.value); setSaved(false); }} />
          </label>

          <fieldset>
            <legend className="mb-2 text-sm text-muted-foreground">Kesalahan yang dilakukan</legend>
            <div className="flex flex-wrap gap-2">
              {mistakeTypes.map((name) => (
                <Button
                  key={name}
                  type="button"
                  size="sm"
                  aria-pressed={mistakes.includes(name)}
                  variant={mistakes.includes(name) ? 'default' : 'outline'}
                  onClick={() => toggleMistake(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          </fieldset>

          <label className="block space-y-1 text-sm text-muted-foreground">
            <span>Evaluasi transaksi</span>
            <textarea
              rows={4}
              className={textarea}
              placeholder="Apa yang sudah benar? Apa yang akan diperbaiki?"
              value={evaluation}
              onChange={(e) => { setEvaluation(e.target.value); setSaved(false); }}
            />
          </label>

          <div className="flex items-center gap-3">
            <Button onClick={saveJournal}>Simpan Catatan</Button>
            {saved && <span className="text-sm text-profit">Tersimpan ✓</span>}
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default function TradeDetail() {
  const { tradeId } = useParams();
  const trade = useTradeStore((state) => state.trades.find((item) => item.id === tradeId));

  if (!trade) {
    return (
      <>
        <h1 className="mb-5 text-2xl font-semibold">Transaksi tidak ditemukan</h1>
        <Button asChild>
          <Link to="/trades">Kembali ke Trades</Link>
        </Button>
      </>
    );
  }

  return <TradeDetailContent key={trade.id} trade={trade} />;
}