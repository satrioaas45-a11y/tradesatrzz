const instruments = [
  { symbol: 'XAUUSD', price: 2650, risk: 8, contract: 100, sizes: [0.1, 0.2, 0.3], decimals: 2 },
  { symbol: 'EURUSD', price: 1.085, risk: 0.002, contract: 100000, sizes: [0.3, 0.5, 1], decimals: 5 },
  { symbol: 'GBPUSD', price: 1.27, risk: 0.0025, contract: 100000, sizes: [0.3, 0.5, 0.8], decimals: 5 },
  { symbol: 'BTCUSD', price: 95000, risk: 800, contract: 1, sizes: [0.1, 0.2, 0.3], decimals: 2 },
  { symbol: 'SOLUSD', price: 180, risk: 4, contract: 1, sizes: [20, 30, 50], decimals: 2 },
];
const strategies = ['Breakout', 'Pullback', 'Support and Resistance', 'Reversal', 'Trend Following'];
const mistakeTypes = ['Early Entry', 'Late Entry', 'Revenge Trading', 'Overtrading', 'Poor Risk Management', 'Ignoring Trading Plan', 'Emotional Trading'];

// Angka acak dengan benih tetap, supaya data demo selalu sama.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function createMockTrades(count = 60, today = new Date()) {
  const random = createRandom(2026);
  const pick = (list) => list[Math.floor(random() * list.length)];

  const trades = Array.from({ length: count }, (_, index) => {
    const market = pick(instruments);
    const entryDate = new Date(today);
    entryDate.setDate(entryDate.getDate() - Math.floor(index * 1.6));
    const isCrypto = ['BTCUSD', 'SOLUSD'].includes(market.symbol);
    while (!isCrypto && [0, 6].includes(entryDate.getDay())) {
      entryDate.setDate(entryDate.getDate() - 1);
    }
    entryDate.setHours(7 + Math.floor(random() * 12), Math.floor(random() * 60), 0, 0);
    const exitDate = new Date(entryDate.getTime() + (30 + Math.floor(random() * 240)) * 60000);

    const direction = random() > 0.5 ? 'Long' : 'Short';
    const side = direction === 'Long' ? 1 : -1;
    const isWin = random() < 0.54;
    const move = isWin ? 0.6 + random() * 1.8 : -(0.4 + random() * 0.65);
    const round = (value) => Number(value.toFixed(market.decimals));
    const entry = round(market.price * (0.98 + random() * 0.04));
    const exit = round(entry + side * move * market.risk);
    const quantity = pick(market.sizes);
    const grossPnl = Number(((exit - entry) * side * quantity * market.contract).toFixed(2));
    const fees = Number((2 + random() * 5).toFixed(2));
    const netPnl = Number((grossPnl - fees).toFixed(2));
    const riskAmount = market.risk * quantity * market.contract;
    const mistake = !isWin && random() < 0.7 ? pick(mistakeTypes) : null;

    return {
      id: `TRD-${String(count - index).padStart(3, '0')}`,
      date: entryDate.toISOString(),
      exitDate: exitDate.toISOString(),
      symbol: market.symbol,
      direction,
      entry,
      exit,
      stopLoss: round(entry - side * market.risk),
      takeProfit: round(entry + side * 2 * market.risk),
      quantity,
      grossPnl,
      fees,
      netPnl,
      rMultiple: Number((netPnl / riskAmount).toFixed(2)),
      strategy: pick(strategies),
      tags: [isCrypto ? 'Crypto' : market.symbol === 'XAUUSD' ? 'Gold' : 'Forex'],
      mistakes: mistake ? [mistake] : [],
      notes: isWin ? 'Entry sesuai rencana.' : 'Perlu evaluasi ulang setup.',
    };
  });

  return trades.sort((a, b) => b.date.localeCompare(a.date));
}