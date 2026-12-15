const sum = (values) => values.reduce((total, value) => total + value, 0);
const average = (values) => (values.length ? sum(values) / values.length : 0);

// Penurunan terbesar dari puncak ekuitas (kumulatif Net P&L, dimulai dari 0).
export function calculateMaxDrawdown(trades) {
  let equity = 0;
  let peak = 0;
  let maxDrawdown = 0;
  [...trades]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((trade) => {
      equity += trade.netPnl;
      peak = Math.max(peak, equity);
      maxDrawdown = Math.max(maxDrawdown, peak - equity);
    });
  return maxDrawdown;
}

export function calculateStats(trades) {
  const results = trades.map((trade) => trade.netPnl);
  const wins = results.filter((value) => value > 0);
  const losses = results.filter((value) => value < 0);
  const grossProfit = sum(wins);
  const grossLoss = Math.abs(sum(losses));

  return {
    totalTrades: trades.length,
    netPnl: sum(results),
    winRate: trades.length ? (wins.length / trades.length) * 100 : 0,
    // null berarti belum ada loss, sehingga rasio tidak bisa dihitung
    profitFactor: grossLoss ? grossProfit / grossLoss : null,
    averageWin: average(wins),
    averageLoss: average(losses),
    expectancy: average(results),
       averageR: average(trades.map((trade) => trade.rMultiple).filter(Number.isFinite)),
    maxDrawdown: calculateMaxDrawdown(trades),
  };
}