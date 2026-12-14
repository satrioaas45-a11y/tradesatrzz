import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '@/utils/formatters';

const axis = { stroke: '#64748B', fontSize: 12, tickLine: false, axisLine: false };

export default function MistakeChart({ stats, metric, selected, onSelect }) {
  const data = stats.map((item) => ({
    name: item.name,
    value: metric === 'count' ? item.count : Math.abs(item.totalLoss),
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid stroke="#1E293B" horizontal={false} />
        <XAxis type="number" {...axis} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={150} {...axis} />
        <Tooltip
          cursor={{ fill: '#172033' }}
          contentStyle={{ background: '#0B101D', border: '1px solid #334155', borderRadius: 8 }}
          labelStyle={{ color: '#94A3B8' }}
          itemStyle={{ color: '#F8FAFC' }}
          formatter={(value) => [metric === 'count' ? `${value}x` : formatMoney(-value), metric === 'count' ? 'Frekuensi' : 'Kerugian']}
        />
        <Bar dataKey="value" radius={[0, 3, 3, 0]} cursor="pointer" onClick={(bar) => onSelect(bar.name)}>
          {data.map((item) => (
            <Cell key={item.name} fill={item.name === selected ? '#6366F1' : '#F43F5E'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}