import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/utils/formatters';

const columns = [
  { key: 'date', label: 'Date' },
  { key: 'symbol', label: 'Symbol' },
  { key: 'direction', label: 'Direction' },
  { key: 'entry', label: 'Entry' },
  { key: 'exit', label: 'Exit' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'netPnl', label: 'Net P&L' },
  { key: 'rMultiple', label: 'R-Multiple' },
  { key: 'strategy', label: 'Strategy' },
  { key: 'status', label: 'Status' },
];

const badge = {
  Win: 'border-profit/30 bg-profit/10 text-profit',
  Loss: 'border-loss/30 bg-loss/10 text-loss',
  'Break-even': 'text-muted-foreground',
};

export default function TradeTable({ trades, sort, onSort, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="px-3 py-3 font-medium">Aksi</th>
            {columns.map(({ key, label }) => {
              const Icon = sort.key !== key ? ArrowUpDown : sort.ascending ? ArrowUp : ArrowDown;
              return (
                <th key={key} className="px-3 py-3 font-medium">
                  <button type="button" onClick={() => onSort(key)} className="flex cursor-pointer items-center gap-1 hover:text-foreground">
                    {label} <Icon size={14} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {trades.map((trade) => (
            <tr key={trade.id} className="border-t transition-colors hover:bg-secondary">
              <td className="px-3 py-2">
                <Button variant="ghost" size="icon" aria-label={`Edit ${trade.id}`} onClick={() => onEdit(trade)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Hapus ${trade.id}`} onClick={() => onDelete(trade)}>
                  <Trash2 className="text-loss" />
                </Button>
              </td>
              <td className="px-3 py-3 font-mono">{format(new Date(trade.date), 'dd MMM yyyy')}</td>
              <td className="px-3 py-3 font-medium">
                <Link to={`/trades/${trade.id}`} className="text-brand underline-offset-4 hover:underline">
                  {trade.symbol}
                </Link>
              </td>
              <td className={`px-3 py-3 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>● {trade.direction}</td>
              <td className="px-3 py-3 font-mono">{trade.entry}</td>
              <td className="px-3 py-3 font-mono">{trade.exit}</td>
              <td className="px-3 py-3 font-mono">{trade.quantity}</td>
              <td className={`px-3 py-3 font-mono ${trade.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>{formatMoney(trade.netPnl)}</td>
              <td className="px-3 py-3 font-mono">{trade.rMultiple.toFixed(2)}R</td>
              <td className="px-3 py-3">{trade.strategy}</td>
              <td className="px-3 py-3">
                <span className={`rounded-full border px-2.5 py-1 text-xs ${badge[trade.status]}`}>{trade.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}