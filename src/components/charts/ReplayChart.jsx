import { useEffect, useRef } from 'react';
import { CandlestickSeries, ColorType, LineStyle, createChart, createSeriesMarkers } from 'lightweight-charts';
import { COLORS } from './chartTheme';
import { useSettingsStore } from '@/store/settingsStore';

const PALETTE = {
  dark: { background: '#111827', text: '#94A3B8', grid: '#1E293B' },
  light: { background: '#FFFFFF', text: '#64748B', grid: '#E2E8F0' },
};

export default function ReplayChart({ trade, candles, entryIndex, exitIndex, visibleCount }) {
  const container = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const markersRef = useRef(null);
  const linesRef = useRef([]);
  const theme = useSettingsStore((state) => state.theme);

  // Membuat chart satu kali per transaksi (dan dibuat ulang saat tema berganti)
  useEffect(() => {
    const palette = PALETTE[theme] ?? PALETTE.dark;
    const decimals = trade.entry < 10 ? 5 : 2;
    const prices = [trade.entry, trade.exit, trade.stopLoss, trade.takeProfit];
    const lowest = Math.min(...prices);
    const highest = Math.max(...prices);

    const chart = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: palette.background }, textColor: palette.text },
      grid: { vertLines: { color: palette.grid }, horzLines: { color: palette.grid } },
      rightPriceScale: { borderColor: palette.grid },
      timeScale: { borderColor: palette.grid, timeVisible: true, secondsVisible: false },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: COLORS.profit,
      downColor: COLORS.loss,
      wickUpColor: COLORS.profit,
      wickDownColor: COLORS.loss,
      borderVisible: false,
      priceFormat: { type: 'price', precision: decimals, minMove: 1 / 10 ** decimals },
      autoscaleInfoProvider: (original) => {
        const result = original();
        if (result !== null) {
          result.priceRange.minValue = Math.min(result.priceRange.minValue, lowest);
          result.priceRange.maxValue = Math.max(result.priceRange.maxValue, highest);
        }
        return result;
      },
    });

    chartRef.current = chart;
    seriesRef.current = series;
    markersRef.current = createSeriesMarkers(series, []);
    linesRef.current = [];

    return () => {
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      markersRef.current = null;
      linesRef.current = [];
    };
  }, [trade, candles, theme]);

  // Memperbarui candle, penanda, dan garis setiap replay maju atau mundur
  useEffect(() => {
    const series = seriesRef.current;
    if (!series) return;

    series.setData(candles.slice(0, visibleCount));
    chartRef.current.timeScale().setVisibleLogicalRange({ from: -1, to: candles.length + 1 });

    const isLong = trade.direction === 'Long';
    const markers = [];
    if (visibleCount > entryIndex) {
      markers.push({
        time: candles[entryIndex].time,
        position: isLong ? 'belowBar' : 'aboveBar',
        shape: isLong ? 'arrowUp' : 'arrowDown',
        color: COLORS.brand,
        text: 'Entry',
      });
    }
    if (visibleCount > exitIndex) {
      markers.push({
        time: candles[exitIndex].time,
        position: isLong ? 'aboveBar' : 'belowBar',
        shape: isLong ? 'arrowDown' : 'arrowUp',
        color: trade.netPnl >= 0 ? COLORS.profit : COLORS.loss,
        text: 'Exit',
      });
    }
    markersRef.current.setMarkers(markers);

    const entered = visibleCount > entryIndex;
    if (entered && linesRef.current.length === 0) {
      const line = (price, color, title, lineStyle) =>
        series.createPriceLine({ price, color, lineWidth: 1, lineStyle, axisLabelVisible: true, title });
      linesRef.current = [
        line(trade.entry, COLORS.brand, 'Entry', LineStyle.Solid),
        line(trade.stopLoss, COLORS.loss, 'SL', LineStyle.Dashed),
        line(trade.takeProfit, COLORS.profit, 'TP', LineStyle.Dashed),
      ];
    }
    if (!entered && linesRef.current.length > 0) {
      linesRef.current.forEach((line) => series.removePriceLine(line));
      linesRef.current = [];
    }
  }, [visibleCount, candles, trade, entryIndex, exitIndex, theme]);

  return <div ref={container} className="h-full w-full" />;
}