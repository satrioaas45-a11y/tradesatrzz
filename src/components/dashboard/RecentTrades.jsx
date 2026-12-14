import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/utils/formatters';

export default function RecentTrades({ trades }) {
  return (
    <Card className="mt-5">
      <CardHeader>
        <CardTitle>Recent Trades</CardTitle>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <p className="text-sm text-muted-foreground">Tidak ada transaksi pada periode ini.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Symbol</th>
                  <th className="py-2 pr-4 font-medium">Direction</th>
                  <th className="py-2 text-right font-medium">Net P&L</th>
                </tr>
              </thead>
              <tbody>
                {trades.slice(0, 8).map((trade) => (
                  <tr key={trade.id} className="border-t transition-colors hover:bg-secondary">
                    <td className="py-3 pr-4 font-mono">{format(new Date(trade.date), 'dd MMM yyyy')}</td>
                    <td className="py-3 pr-4 font-medium">{trade.symbol}</td>
                    <td className={`py-3 pr-4 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>
                      ● {trade.direction}
                    </td>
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
  );
}