import { create } from 'zustand';
import { createMockTrades } from '@/data/mockTrades';
import { storageService } from '@/services/storageService';

const byDateDesc = (trades) => [...trades].sort((a, b) => b.date.localeCompare(a.date));
const formatId = (number) => `TRD-${String(number).padStart(3, '0')}`;
const highestId = (trades) => Math.max(0, ...trades.map((trade) => Number(trade.id.split('-')[1])));

function save(trades) {
  const sorted = byDateDesc(trades);
  storageService.set('trades', sorted);
  return sorted;
}

export const useTradeStore = create((set, get) => ({
  trades: storageService.get('trades') ?? save(createMockTrades()),
  addTrade: (trade) =>
    set(({ trades }) => ({ trades: save([...trades, { mistakes: [], ...trade, id: formatId(highestId(trades) + 1) }]) })),
  // Mengembalikan false jika penyimpanan browser penuh (data tidak diubah)
  addTrades: (newTrades) => {
    const { trades } = get();
    const start = highestId(trades);
    const added = newTrades.map((trade, index) => ({ mistakes: [], ...trade, id: formatId(start + index + 1) }));
    const sorted = byDateDesc([...trades, ...added]);
    if (!storageService.set('trades', sorted)) return false;
    set({ trades: sorted });
    return true;
  },
  updateTrade: (id, changes) =>
    set(({ trades }) => ({ trades: save(trades.map((item) => (item.id === id ? { ...item, ...changes } : item))) })),
  deleteTrade: (id) => set(({ trades }) => ({ trades: save(trades.filter((item) => item.id !== id)) })),
  resetDemoData: () => set({ trades: save(createMockTrades()) }),
}));