import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { BIN_WIDTH } from '@/utils/analyticsData';
import { formatMoney, formatPercent } from '@/utils/formatters';
import { axis, COLORS, tooltip } from './chartTheme';

const sign = (value) => (value >= 0 ? COLORS.profit : COLORS.loss);

export function EquityChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="analyticsEquity" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.35} />
            <stop offset="100%" stopColor={COLORS.brand} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1E293B" vertical={false} />
        <XAxis dataKey="label" {...axis} minTickGap={24} />
        <YAxis {...axis} width={55} />
        <Tooltip {...tooltip} formatter={(value) => [formatMoney(value), 'Equity']} />
        <Area type="monotone" dataKey="equity" stroke={COLORS.brand} strokeWidth={2} fill="url(#analyticsEquity)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PeriodChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid stroke="#1E293B" vertical={false} />
        <XAxis dataKey="label" {...axis} minTickGap={24} />
        <YAxis {...axis} width={55} />
        <Tooltip {...tooltip} cursor={{ fill: '#172033' }} formatter={(value) => [formatMoney(value), 'P&L']} />
        <Bar dataKey="pnl" radius={[3, 3, 0, 0]} maxBarSize={44}>
          {data.map((item) => (
            <Cell key={item.key} fill={sign(item.pnl)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function GroupTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#334155] bg-[#0B101D] px-3 py-2 text-xs">
      <p className="font-semibold text-[#F8FAFC]">{item.name}</p>
      <p className="mt-1 text-[#94A3B8]">P&L: <span className="font-mono text-[#F8FAFC]">{formatMoney(item.pnl)}</span></p>
      <p className="text-[#94A3B8]">Transaksi: <span className="font-mono text-[#F8FAFC]">{item.trades}</span></p>
      <p className="text-[#94A3B8]">Win rate: <span className="font-mono text-[#F8FAFC]">{formatPercent(item.winRate)}</span></p>
    </div>
  );
}

export function GroupChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid stroke="#1E293B" horizontal={false} />
        <XAxis type="number" {...axis} />
        <YAxis type="category" dataKey="name" width={140} {...axis} />
        <Tooltip content={<GroupTooltip />} cursor={{ fill: '#172033' }} />
        <Bar dataKey="pnl" radius={[0, 3, 3, 0]} maxBarSize={28}>
          {data.map((item) => (
            <Cell key={item.name} fill={sign(item.pnl)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DistributionChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid stroke="#1E293B" vertical={false} />
        <XAxis dataKey="start" {...axis} tickFormatter={(value) => `$${value}`} />
        <YAxis {...axis} width={30} allowDecimals={false} />
        <Tooltip
          {...tooltip}
          cursor={{ fill: '#172033' }}
          labelFormatter={(value) => `${formatMoney(value)} sampai ${formatMoney(value + BIN_WIDTH)}`}
          formatter={(value) => [`${value} transaksi`, 'Jumlah']}
        />
       <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={44}>
          {data.map((item) => (
            <Cell key={item.start} fill={sign(item.start)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}