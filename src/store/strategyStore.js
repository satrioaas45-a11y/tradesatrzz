import { create } from 'zustand';
import { mockStrategies } from '@/data/mockStrategies';
import { storageService } from '@/services/storageService';

const KEY = 'strategies';

function save(strategies) {
  storageService.set(KEY, strategies);
  return strategies;
}

function nextId(strategies) {
  const highest = Math.max(0, ...strategies.map((item) => Number(item.id.split('-')[1])));
  return `STR-${String(highest + 1).padStart(3, '0')}`;
}

export const useStrategyStore = create((set) => ({
  strategies: storageService.get(KEY) ?? save(mockStrategies),
  addStrategy: (strategy) =>
    set(({ strategies }) => ({ strategies: save([...strategies, { ...strategy, id: nextId(strategies) }]) })),
  updateStrategy: (id, changes) =>
    set(({ strategies }) => ({ strategies: save(strategies.map((item) => (item.id === id ? { ...item, ...changes } : item))) })),
  deleteStrategy: (id) => set(({ strategies }) => ({ strategies: save(strategies.filter((item) => item.id !== id)) })),
  resetStrategies: () => set({ strategies: save(mockStrategies) }),
}));