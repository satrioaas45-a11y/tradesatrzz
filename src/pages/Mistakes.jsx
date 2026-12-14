import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import MistakeChart from '@/components/charts/MistakeChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTradeStore } from '@/store/tradeStore';
import { buildMistakeStats } from '@/utils/mistakeStats';
import { formatMoney } from '@/utils/formatters';

export default function Mistakes() {
  const trades = useTradeStore((state) => state.trades);
  const [metric, setMetric] = useState('count');
  const [selected, setSelected] = useState(null);

  const { stats, totalMistakes, totalLoss } = buildMistakeStats(trades);
  const mostFrequent = [...stats].sort((a, b) => b.count - a.count)[0];
  const selectedStat = stats.find((item) => item.name === selected);

  if (totalMistakes === 0) {
    return (
      <>
        <h1 className="mb-5 text-2xl font-semibold">Mistakes</h1>
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            Belum ada kesalahan yang dicatat. Buka detail transaksi, lalu pilih kesalahan yang terjadi.
          </CardContent>
        </Card>
      </>
    );
  }

  const summary = [
    { label: 'Total Kesalahan Tercatat', value: totalMistakes },
    { label: 'Kesalahan Tersering', value: mostFrequent.count ? mostFrequent.name : '—', small: true },
    { label: 'Total Kerugian Terkait', value: formatMoney(totalLoss), color: 'text-loss' },
  ];

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Mistakes</h1>

      <div className="mb-5 grid gap-5 sm:grid-cols-3">
        {summary.map((item) => (
          <Card key={item.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`mt-2 font-semibold ${item.small ? 'text-lg' : 'font-mono text-2xl tabular-nums'} ${item.color ?? ''}`}>
                {item.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Grafik Kesalahan</CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant={metric === 'count' ? 'default' : 'outline'} onClick={() => setMetric('count')}>Frekuensi</Button>
            <Button size="sm" variant={metric === 'loss' ? 'default' : 'outline'} onClick={() => setMetric('loss')}>Kerugian</Button>
          </div>
        </CardHeader>
        <CardContent className="h-80">
          <MistakeChart stats={stats} metric={metric} selected={selected} onSelect={setSelected} />
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardHeader>
          <CardTitle>Ringkasan per Kategori</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Kategori</th>
                  <th className="py-2 pr-4 text-right font-medium">Frekuensi</th>
                  <th className="py-2 text-right font-medium">Total Kerugian</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((item) => (
                  <tr
                    key={item.name}
                    onClick={() => setSelected(item.name === selected ? null : item.name)}
                    className={`cursor-pointer border-t transition-colors hover:bg-secondary ${item.name === selected ? 'bg-secondary' : ''}`}
                  >
                    <td className="py-3 pr-4 font-medium">{item.name}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{item.count}</td>
                    <td className={`py-3 text-right font-mono tabular-nums ${item.totalLoss < 0 ? 'text-loss' : 'text-muted-foreground'}`}>
                      {formatMoney(item.totalLoss)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Klik baris atau batang grafik untuk melihat transaksi terkait.</p>
        </CardContent>
      </Card>

      {selectedStat && (
        <Card className="mt-5">
          <CardHeader>
            <CardTitle>Transaksi dengan kesalahan: {selectedStat.name}</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedStat.trades.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada transaksi dengan kesalahan ini.</p>
            ) : (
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
                    {selectedStat.trades.map((trade) => (
                      <tr key={trade.id} className="border-t">
                        <td className="py-3 pr-4 font-mono">{format(new Date(trade.date), 'dd MMM yyyy')}</td>
                        <td className="py-3 pr-4 font-medium">
                          <Link to={`/trades/${trade.id}`} className="text-brand underline-offset-4 hover:underline">{trade.symbol}</Link>
                        </td>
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
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}