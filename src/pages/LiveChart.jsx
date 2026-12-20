import { useState } from 'react';
import TradingViewChart from '@/components/charts/TradingViewChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const markets = [
  { label: 'XAUUSD', symbol: 'OANDA:XAUUSD' },
  { label: 'EURUSD', symbol: 'FX:EURUSD' },
  { label: 'GBPUSD', symbol: 'FX:GBPUSD' },
  { label: 'BTCUSD', symbol: 'BITSTAMP:BTCUSD' },
  { label: 'SOLUSD', symbol: 'COINBASE:SOLUSD' },
];

export default function LiveChart() {
  const [active, setActive] = useState(markets[0]);

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Live Chart</h1>

      <div className="mb-5 flex flex-wrap gap-2">
        {markets.map((market) => (
          <Button
            key={market.symbol}
            size="sm"
            variant={active.symbol === market.symbol ? 'default' : 'outline'}
            onClick={() => setActive(market)}
          >
            {market.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="h-[70vh] min-h-[480px] overflow-hidden p-0">
          <TradingViewChart symbol={active.symbol} />
        </CardContent>
      </Card>

      <p className="mt-3 text-xs text-muted-foreground">
        The chart is provided by TradingView and requires an internet connection. Data may be delayed and is for
        reference only. Inside the chart, you can change the symbol using the search box at the top left.
      </p>
    </>
  );
}