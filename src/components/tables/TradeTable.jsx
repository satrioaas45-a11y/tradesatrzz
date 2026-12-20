import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/utils/formatters';

const columns = [
  { key: 'date', label: 'Date' },
  { key: 'symbol', label: 'Symbol' },
  { key: 'direction', label: 'Direction' },
  { key: 'netPnl', label: 'Net P&L' },
  { key: 'strategy', label: 'Strategy' },
  { key: 'status', label: 'Status' },
];

const badge = {
  Win: 'border-profit/30 bg-profit/10 text-profit',
  Loss: 'border-loss/30 bg-loss/10 text-loss',
  'Break-even': 'text-muted-foreground',
};

export default function TradeTable({ trades, sort, onSort, onEdit, onDelete }) {
  const navigate = useNavigate();
  const openTrade = (trade) => navigate(`/trades/${trade.id}`);

  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="px-3 py-3 font-medium">Actions</th>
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
            <tr
              key={trade.id}
              tabIndex={0}
              role="link"
              aria-label={`Open journal ${trade.id}`}
              onClick={() => openTrade(trade)}
              onKeyDown={(event) => {
                if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  openTrade(trade);
                }
              }}
              className="cursor-pointer border-t transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
            >
              <td className="px-3 py-2" onClick={(event) => event.stopPropagation()}>
                <Button variant="ghost" size="icon" aria-label={`Edit ${trade.id}`} onClick={() => onEdit(trade)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Delete ${trade.id}`} onClick={() => onDelete(trade)}>
                  <Trash2 className="text-loss" />
                </Button>
              </td>
              <td className="px-3 py-3 font-mono">{format(new Date(trade.date), 'MMM dd, yyyy')}</td>
              <td className="px-3 py-3 font-medium text-brand">{trade.symbol}</td>
              <td className={`px-3 py-3 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>● {trade.direction}</td>
              <td className={`px-3 py-3 font-mono ${trade.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>{formatMoney(trade.netPnl)}</td>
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