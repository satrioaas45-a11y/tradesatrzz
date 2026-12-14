import { create } from 'zustand';
import { mockPlaybook } from '@/data/mockPlaybook';
import { storageService } from '@/services/storageService';

const KEY = 'playbook';

function save(setups) {
  storageService.set(KEY, setups);
  return setups;
}

function nextId(setups) {
  const highest = Math.max(0, ...setups.map((item) => Number(item.id.split('-')[1])));
  return `PLY-${String(highest + 1).padStart(3, '0')}`;
}

export const usePlaybookStore = create((set) => ({
  setups: storageService.get(KEY) ?? save(mockPlaybook),
  addSetup: (setup) =>
    set(({ setups }) => ({ setups: save([...setups, { screenshots: [], ...setup, id: nextId(setups) }]) })),
  updateSetup: (id, changes) =>
    set(({ setups }) => ({ setups: save(setups.map((item) => (item.id === id ? { ...item, ...changes } : item))) })),
  deleteSetup: (id) => set(({ setups }) => ({ setups: save(setups.filter((item) => item.id !== id)) })),
}));