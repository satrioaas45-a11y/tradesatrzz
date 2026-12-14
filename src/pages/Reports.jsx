import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDays, addMonths, addWeeks, format } from 'date-fns';
import { ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import { EquityChart } from '@/components/charts/AnalyticsCharts';
import ChartCard from '@/components/charts/ChartCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadFile, tradesToCsv } from '@/services/csvService';
import { useTradeStore } from '@/store/tradeStore';
import { buildGroupStats } from '@/utils/analyticsData';
import { calculateStats } from '@/utils/calculations';
import { formatMoney, formatPercent, formatRatio } from '@/utils/formatters';
import { buildMistakeStats } from '@/utils/mistakeStats';
import { buildProgressData, filterByRange, getReportRange, reportTypes } from '@/utils/reportData';

const shifters = { daily: addDays, weekly: addWeeks, monthly: addMonths };
const input = 'rounded-lg border bg-card px-3 py-2 text-sm text-foreground [color-scheme:dark]';
const pnlColor = (value) => (value >= 0 ? 'text-profit' : 'text-loss');

export default function Reports() {
  const allTrades = useTradeStore((state) => state.trades);
  const [type, setType] = useState('monthly');
  const [anchor, setAnchor] = useState(new Date());
  const [custom, setCustom] = useState({ from: '', to: '' });

  const range = getReportRange(type, anchor, custom);
  const trades = filterByRange(allTrades, range);
  const stats = calculateStats(trades);
  const topMistakes = buildMistakeStats(trades).stats
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const bestStrategy = buildGroupStats(trades, (trade) => trade.strategy)[0];
  const progress = buildProgressData(trades);

  const shift = (direction) => setAnchor(shifters[type](anchor, direction));
  const exportCsv = () => downloadFile(`tradescope-${type}-${format(new Date(), 'yyyyMMdd')}.csv`, tradesToCsv(trades));

  const summary = [
    { label: 'Total Profit/Loss', value: formatMoney(stats.netPnl), color: pnlColor(stats.netPnl) },
    { label: 'Jumlah Transaksi', value: stats.totalTrades },
    { label: 'Win Rate', value: formatPercent(stats.winRate) },
    { label: 'Profit Factor', value: formatRatio(stats.profitFactor) },
  ];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold print:hidden">Reports</h1>
        <p className="hidden text-lg font-semibold print:block">TradeScope · Trading Report</p>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" disabled={trades.length === 0} onClick={exportCsv}>
            <Download /> Export CSV
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer /> Print Report
          </Button>
        </div>
      </div>

      <div className="mb-5 space-y-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          {reportTypes.map((item) => (
            <Button key={item.value} size="sm" variant={type === item.value ? 'default' : 'outline'} onClick={() => setType(item.value)}>
              {item.label}
            </Button>
          ))}
        </div>

        {type === 'custom' ? (
          <div className="flex flex-wrap gap-3">
            {[['from', 'Dari'], ['to', 'Sampai']].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-muted-foreground">
                {label}
                <input type="date" value={custom[key]} onChange={(event) => setCustom({ ...custom, [key]: event.target.value })} className={input} />
              </label>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Periode sebelumnya" onClick={() => shift(-1)}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" aria-label="Periode berikutnya" onClick={() => shift(1)}>
              <ChevronRight />
            </Button>
            <Button variant="outline" onClick={() => setAnchor(new Date())}>Hari ini</Button>
          </div>
        )}
      </div>

      <p className="mb-5 text-lg font-semibold">
        {reportTypes.find((item) => item.value === type).label} Report · {range.label}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <Card key={item.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${item.color ?? ''}`}>{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {trades.length === 0 ? (
        <Card className="mt-5">
          <CardContent className="text-sm text-muted-foreground">Tidak ada transaksi pada periode ini.</CardContent>
        </Card>
      ) : (
        <>
          {progress.length >= 2 ? (
            <ChartCard title="Grafik Perkembangan (kumulatif Net P&L)" className="mt-5">
              <EquityChart data={progress} />
            </ChartCard>
          ) : (
            <Card className="mt-5">
              <CardContent className="text-sm text-muted-foreground">Grafik muncul jika ada minimal dua transaksi pada periode ini.</CardContent>
            </Card>
          )}

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Kesalahan Paling Sering</CardTitle></CardHeader>
              <CardContent>
                {topMistakes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Tidak ada kesalahan tercatat pada periode ini.</p>
                ) : (
                  <ul className="space-y-3">
                    {topMistakes.map((item) => (
                      <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                        <span>{item.name} <span className="text-muted-foreground">· {item.count}x</span></span>
                        <span className="font-mono tabular-nums text-loss">{formatMoney(item.totalLoss)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Strategi Terbaik</CardTitle></CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{bestStrategy.name}</p>
                <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${pnlColor(bestStrategy.pnl)}`}>{formatMoney(bestStrategy.pnl)}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {bestStrategy.trades} transaksi · win rate {formatPercent(bestStrategy.winRate)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-5">
            <CardHeader><CardTitle>Daftar Transaksi</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full whitespace-nowrap text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Date</th>
                      <th className="py-2 pr-4 font-medium">Symbol</th>
                      <th className="py-2 pr-4 font-medium">Direction</th>
                      <th className="py-2 pr-4 font-medium">Strategy</th>
                      <th className="py-2 text-right font-medium">Net P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trades.map((trade) => (
                      <tr key={trade.id} className="border-t">
                        <td className="py-3 pr-4 font-mono">{format(new Date(trade.date), 'dd MMM yyyy')}</td>
                        <td className="py-3 pr-4 font-medium">
                          <Link to={`/trades/${trade.id}`} className="text-brand underline-offset-4 hover:underline">{trade.symbol}</Link>
                        </td>
                        <td className={`py-3 pr-4 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>● {trade.direction}</td>
                        <td className="py-3 pr-4">{trade.strategy}</td>
                        <td className={`py-3 text-right font-mono tabular-nums ${pnlColor(trade.netPnl)}`}>{formatMoney(trade.netPnl)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}