import { useState } from 'react';
import { DistributionChart, EquityChart, GroupChart, PeriodChart } from '@/components/charts/AnalyticsCharts';
import ChartCard from '@/components/charts/ChartCard';
import DateFilter from '@/components/dashboard/DateFilter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTradeStore } from '@/store/tradeStore';
import { buildDistribution, buildEquityData, buildGroupStats, buildPeriodData, getSession } from '@/utils/analyticsData';
import { calculateStats } from '@/utils/calculations';
import { filterTradesByDate } from '@/utils/dateHelpers';
import { formatMoney, formatPercent, formatRatio } from '@/utils/formatters';

const periodTabs = [
  { value: 'day', label: 'Harian' },
  { value: 'week', label: 'Mingguan' },
  { value: 'month', label: 'Bulanan' },
];

export default function Analytics() {
  const allTrades = useTradeStore((state) => state.trades);
  const [filter, setFilter] = useState('all');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [period, setPeriod] = useState('day');

  const trades = filterTradesByDate(allTrades, filter, custom);
  const stats = calculateStats(trades);

  const cards = [
    { label: 'Win Rate', value: formatPercent(stats.winRate) },
    { label: 'Profit Factor', value: formatRatio(stats.profitFactor) },
    { label: 'Expectancy', value: formatMoney(stats.expectancy), color: stats.expectancy >= 0 ? 'text-profit' : 'text-loss' },
    { label: 'Average Win', value: formatMoney(stats.averageWin), color: 'text-profit' },
    { label: 'Average Loss', value: formatMoney(stats.averageLoss), color: 'text-loss' },
    { label: 'Max Drawdown', value: stats.maxDrawdown ? formatMoney(-stats.maxDrawdown) : formatMoney(0), color: 'text-loss' },
    { label: 'Average R-Multiple', value: `${stats.averageR.toFixed(2)}R`, color: stats.averageR >= 0 ? 'text-profit' : 'text-loss' },
    { label: 'Total Net P&L', value: formatMoney(stats.netPnl), color: stats.netPnl >= 0 ? 'text-profit' : 'text-loss' },
  ];

  const periodTabsAction = (
    <div className="flex gap-2">
      {periodTabs.map((tab) => (
        <Button key={tab.value} size="sm" variant={period === tab.value ? 'default' : 'outline'} onClick={() => setPeriod(tab.value)}>
          {tab.label}
        </Button>
      ))}
    </div>
  );

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Analytics</h1>
      <DateFilter filter={filter} onFilterChange={setFilter} custom={custom} onCustomChange={setCustom} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${card.color ?? ''}`}>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {trades.length === 0 ? (
        <Card className="mt-5">
          <CardContent className="text-sm text-muted-foreground">Tidak ada transaksi pada periode ini.</CardContent>
        </Card>
      ) : (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <ChartCard title="Equity Curve" className="xl:col-span-2">
            <EquityChart data={buildEquityData(trades)} />
          </ChartCard>

          <ChartCard title="Performa per Periode" action={periodTabsAction} className="xl:col-span-2">
            <PeriodChart data={buildPeriodData(trades, period)} />
          </ChartCard>

          <ChartCard title="Performa per Symbol">
            <GroupChart data={buildGroupStats(trades, (trade) => trade.symbol)} />
          </ChartCard>

          <ChartCard title="Performa per Strategy">
            <GroupChart data={buildGroupStats(trades, (trade) => trade.strategy)} />
          </ChartCard>

          <ChartCard title="Performa per Sesi Trading (UTC)">
            <GroupChart data={buildGroupStats(trades, getSession)} />
          </ChartCard>

          <ChartCard title="Distribusi Win/Loss (Net P&L per transaksi)">
            <DistributionChart data={buildDistribution(trades)} />
          </ChartCard>
        </div>
      )}
    </>
  );
}