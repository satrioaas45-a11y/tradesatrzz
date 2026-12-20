import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { BIN_WIDTH } from '@/utils/analyticsData';
import { formatMoney, formatPercent } from '@/utils/formatters';
import { axis, COLORS, tooltip } from './chartTheme';

const sign = (value) => (value >= 0 ? COLORS.profit : COLORS.loss);

// Green where the line is above zero, red where it is below zero
export function EquityChart({ data }) {
  const values = data.map((item) => item.equity);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  // Position of the zero line inside the chart (0 = top, 1 = bottom)
  const zero = max === min ? 1 : max / (max - min);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="equityStroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset={zero} stopColor={COLORS.profit} />
            <stop offset={zero} stopColor={COLORS.loss} />
          </linearGradient>
          <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.profit} stopOpacity={0.35} />
            <stop offset={zero} stopColor={COLORS.profit} stopOpacity={0.05} />
            <stop offset={zero} stopColor={COLORS.loss} stopOpacity={0.05} />
            <stop offset="100%" stopColor={COLORS.loss} stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1E293B" vertical={false} />
        <XAxis dataKey="label" {...axis} minTickGap={24} />
        <YAxis {...axis} width={55} />
        <Tooltip {...tooltip} formatter={(value) => [formatMoney(value), 'Equity']} />
        <Area
          type="monotone"
          dataKey="equity"
          baseValue={0}
          stroke="url(#equityStroke)"
          strokeWidth={2}
          fill="url(#equityFill)"
        />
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
      <p className="text-[#94A3B8]">Trades: <span className="font-mono text-[#F8FAFC]">{item.trades}</span></p>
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
          labelFormatter={(value) => `${formatMoney(value)} to ${formatMoney(value + BIN_WIDTH)}`}
          formatter={(value) => [`${value} ${value === 1 ? 'trade' : 'trades'}`, 'Count']}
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