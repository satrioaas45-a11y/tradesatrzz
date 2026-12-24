import { ExternalLink, Info } from 'lucide-react';
import TradingViewChart from '@/components/charts/TradingViewChart';
import { Card, CardContent } from '@/components/ui/card';

// The symbol can be changed inside the chart itself (search box at the top left)
const DEFAULT_SYMBOL = 'OANDA:XAUUSD';
const TRADINGVIEW_URL = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(DEFAULT_SYMBOL)}`;

export default function LiveChart() {
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Live Chart</h1>
        <a
          href={TRADINGVIEW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <span>Open in TradingView</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <p role="note" className="mb-3 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>
          Drawings are not saved after a refresh. To keep them, use Open in TradingView or the camera icon to save a
          screenshot.
        </span>
      </p>

      <Card>
        <CardContent className="h-[80vh] min-h-[480px] overflow-hidden p-0">
          <TradingViewChart symbol={DEFAULT_SYMBOL} />
        </CardContent>
      </Card>

      <p className="mt-3 text-xs text-muted-foreground">
        The chart is provided by TradingView and requires an internet connection. Data may be delayed and is for
        reference only. Inside the chart, you can change the symbol using the search box at the top left.
      </p>
    </>
  );
}