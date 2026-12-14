import { create } from 'zustand';
import { mockGoals } from '@/data/mockGoals';
import { storageService } from '@/services/storageService';

const KEY = 'goals';

function save(goals) {
  storageService.set(KEY, goals);
  return goals;
}

function nextId(goals) {
  const highest = Math.max(0, ...goals.map((item) => Number(item.id.split('-')[1])));
  return `GOL-${String(highest + 1).padStart(3, '0')}`;
}

export const useGoalStore = create((set) => ({
  goals: storageService.get(KEY) ?? save(mockGoals),
  addGoal: (goal) => set(({ goals }) => ({ goals: save([...goals, { ...goal, id: nextId(goals) }]) })),
  updateGoal: (id, changes) =>
    set(({ goals }) => ({ goals: save(goals.map((item) => (item.id === id ? { ...item, ...changes } : item))) })),
  deleteGoal: (id) => set(({ goals }) => ({ goals: save(goals.filter((item) => item.id !== id)) })),
}));