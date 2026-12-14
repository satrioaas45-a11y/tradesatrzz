import { mistakeTypes } from '@/data/mistakeTypes';

// Total kerugian hanya menghitung transaksi yang rugi (Net P&L negatif).
export function buildMistakeStats(trades) {
  const stats = mistakeTypes.map((name) => {
    const related = trades.filter((trade) => trade.mistakes?.includes(name));
    const totalLoss = related.filter((trade) => trade.netPnl < 0).reduce((sum, trade) => sum + trade.netPnl, 0);
    return { name, count: related.length, totalLoss, trades: related };
  });

  return {
    stats,
    totalMistakes: stats.reduce((sum, item) => sum + item.count, 0),
    totalLoss: stats.reduce((sum, item) => sum + item.totalLoss, 0),
  };
}