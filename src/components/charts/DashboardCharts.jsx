import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buildDailyData } from '@/utils/chartData';
import { formatMoney } from '@/utils/formatters';

const PROFIT = '#10B981';
const LOSS = '#F43F5E';
const axis = { stroke: '#64748B', fontSize: 12, tickLine: false, axisLine: false };
const tooltip = {
  contentStyle: { background: '#0B101D', border: '1px solid #334155', borderRadius: 8 },
  labelStyle: { color: '#94A3B8' },
  itemStyle: { color: '#F8FAFC' },
};

function ChartCard({ title, className, children }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function DashboardCharts({ trades }) {
  if (trades.length === 0) return null;

  const daily = buildDailyData(trades);
  const distribution = [
    { name: 'Win', value: trades.filter((trade) => trade.netPnl > 0).length, color: PROFIT },
    { name: 'Loss', value: trades.filter((trade) => trade.netPnl < 0).length, color: LOSS },
  ];
  const sorted = [...daily].sort((a, b) => b.pnl - a.pnl);
  const highlights = [
    { title: 'Best Trading Day', day: sorted[0] },
    { title: 'Worst Trading Day', day: sorted[sorted.length - 1] },
  ];

  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-2">
      <ChartCard title="Equity Curve (kumulatif Net P&L)" className="xl:col-span-2">
        <AreaChart data={daily}>
          <defs>
            <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38A3A5" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#38A3A5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1E293B" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={24} />
          <YAxis {...axis} width={55} />
          <Tooltip {...tooltip} formatter={(value) => [formatMoney(value), 'Equity']} />
          <Area type="monotone" dataKey="equity" stroke="#38A3A5" strokeWidth={2} fill="url(#equityFill)" />
        </AreaChart>
      </ChartCard>

      <ChartCard title="Daily P&L">
        <BarChart data={daily}>
          <CartesianGrid stroke="#1E293B" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={24} />
          <YAxis {...axis} width={55} />
          <Tooltip {...tooltip} cursor={{ fill: '#172033' }} formatter={(value) => [formatMoney(value), 'P&L']} />
          <Bar dataKey="pnl" radius={[3, 3, 0, 0]} maxBarSize={44}>
            {daily.map((day) => (
              <Cell key={day.key} fill={day.pnl >= 0 ? PROFIT : LOSS} />
            ))}
          </Bar>
        </BarChart>
      </ChartCard>

      <ChartCard title="Win vs Loss">
        <PieChart>
          <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} stroke="none">
            {distribution.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>
          <Tooltip {...tooltip} />
          <Legend />
        </PieChart>
      </ChartCard>

      {highlights.map(({ title, day }) => (
        <Card key={title}>
          <CardContent>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className={`mt-2 font-mono text-2xl font-semibold ${day.pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
              {formatMoney(day.pnl)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{day.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}