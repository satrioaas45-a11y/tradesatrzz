import DashboardCharts from '@/components/charts/DashboardCharts';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import DateFilter from '@/components/dashboard/DateFilter';
import RecentTrades from '@/components/dashboard/RecentTrades';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTradeStore } from '@/store/tradeStore';
import { calculateStats } from '@/utils/calculations';
import { filterTradesByDate } from '@/utils/dateHelpers';
import { formatMoney, formatPercent, formatRatio } from '@/utils/formatters';

export default function Dashboard() {
  const allTrades = useTradeStore((state) => state.trades);
  const resetDemoData = useTradeStore((state) => state.resetDemoData);
  const [filter, setFilter] = useState('all');
  const [custom, setCustom] = useState({ from: '', to: '' });

  const trades = filterTradesByDate(allTrades, filter, custom);
  const stats = calculateStats(trades);

  const cards = [
    { label: 'Net P&L', value: formatMoney(stats.netPnl), color: stats.netPnl >= 0 ? 'text-profit' : 'text-loss' },
    { label: 'Win Rate', value: formatPercent(stats.winRate) },
    { label: 'Profit Factor', value: formatRatio(stats.profitFactor) },
    { label: 'Total Trades', value: stats.totalTrades },
    { label: 'Average Win', value: formatMoney(stats.averageWin), color: 'text-profit' },
    { label: 'Average Loss', value: formatMoney(stats.averageLoss), color: 'text-loss' },
  ];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button variant="outline" onClick={resetDemoData}>
          <RotateCcw /> Reset Demo Data
        </Button>
      </div>

      <DateFilter filter={filter} onFilterChange={setFilter} custom={custom} onCustomChange={setCustom} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${card.color ?? ''}`}>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

        <DashboardCharts trades={trades} />
        <RecentTrades trades={trades} />
    </>
  );
}