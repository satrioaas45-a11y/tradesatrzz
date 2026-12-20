import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import StrategyForm from '@/components/forms/StrategyForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useStrategyStore } from '@/store/strategyStore';
import { useTradeStore } from '@/store/tradeStore';
import { calculateStats } from '@/utils/calculations';
import { formatMoney, formatPercent, formatRatio } from '@/utils/formatters';

export default function Strategies() {
  const strategies = useStrategyStore((state) => state.strategies);
  const addStrategy = useStrategyStore((state) => state.addStrategy);
  const updateStrategy = useStrategyStore((state) => state.updateStrategy);
  const deleteStrategy = useStrategyStore((state) => state.deleteStrategy);
  const trades = useTradeStore((state) => state.trades);
  const updateTrade = useTradeStore((state) => state.updateTrade);
  // null = closed, {} = add new, contains a strategy = edit
  const [editing, setEditing] = useState(null);

  const saveStrategy = (values) => {
    if (editing.id) {
      if (values.name !== editing.name) {
        trades.filter((trade) => trade.strategy === editing.name).forEach((trade) => updateTrade(trade.id, { strategy: values.name }));
      }
      updateStrategy(editing.id, values);
    } else {
      addStrategy(values);
    }
    setEditing(null);
  };

  const removeStrategy = (strategy, count) => {
    const warning = count ? `\n${count} ${count === 1 ? 'trade' : 'trades'} using this strategy will not be deleted.` : '';
    if (window.confirm(`Delete strategy "${strategy.name}"?${warning}`)) deleteStrategy(strategy.id);
  };

  const existingNames = strategies.filter((item) => item.id !== editing?.id).map((item) => item.name);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Strategies</h1>
        <Button onClick={() => setEditing({})}>
          <Plus /> Add Strategy
        </Button>
      </div>

      {strategies.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">No strategies yet. Click Add Strategy to get started.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {strategies.map((strategy) => {
            const stats = calculateStats(trades.filter((trade) => trade.strategy === strategy.name));
            const figures = [
              { label: 'Trades', value: stats.totalTrades },
              { label: 'Win Rate', value: formatPercent(stats.winRate) },
              { label: 'Net P&L', value: formatMoney(stats.netPnl), color: stats.netPnl >= 0 ? 'text-profit' : 'text-loss' },
              { label: 'Profit Factor', value: formatRatio(stats.profitFactor) },
            ];

            return (
              <Card key={strategy.id}>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">{strategy.name}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{strategy.description || 'No description yet.'}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${strategy.name}`} onClick={() => setEditing(strategy)}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${strategy.name}`} onClick={() => removeStrategy(strategy, stats.totalTrades)}>
                        <Trash2 className="text-loss" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {figures.map((item) => (
                      <div key={item.label}>
                        <p className="text-xs text-muted-foreground">{item.label}</p>
                        <p className={`mt-1 font-mono text-sm font-semibold tabular-nums ${item.color ?? ''}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {strategy.rules.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Rules</p>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
                        {strategy.rules.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Strategy' : 'Add Strategy'}</DialogTitle>
            <DialogDescription>Strategy stats are calculated automatically from your trades.</DialogDescription>
          </DialogHeader>
          {editing && (
            <StrategyForm
              strategy={editing.id ? editing : null}
              existingNames={existingNames}
              onSubmit={saveStrategy}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}