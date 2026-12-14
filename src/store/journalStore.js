import { create } from 'zustand';
import { format } from 'date-fns';
import { storageService } from '@/services/storageService';

const KEY = 'journal';

const sampleEntries = [
  {
    id: 'JRN-001',
    date: format(new Date(), 'yyyy-MM-dd'),
    title: 'Contoh: sesi London yang disiplin',
    content: 'Menunggu konfirmasi di area support sebelum entry. Tidak mengejar harga.',
    market: 'Trending',
    emotion: 'Tenang',
    lesson: 'Sabar menunggu setup membuat hasil lebih konsisten.',
    evaluation: 'Mengikuti trading plan.',
  },
];

function save(entries) {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  storageService.set(KEY, sorted);
  return sorted;
}

function nextId(entries) {
  const highest = Math.max(0, ...entries.map((entry) => Number(entry.id.split('-')[1])));
  return `JRN-${String(highest + 1).padStart(3, '0')}`;
}

export const useJournalStore = create((set) => ({
  entries: storageService.get(KEY) ?? save(sampleEntries),
  addEntry: (entry) => set(({ entries }) => ({ entries: save([...entries, { ...entry, id: nextId(entries) }]) })),
  updateEntry: (id, changes) =>
    set(({ entries }) => ({ entries: save(entries.map((item) => (item.id === id ? { ...item, ...changes } : item))) })),
  deleteEntry: (id) => set(({ entries }) => ({ entries: save(entries.filter((item) => item.id !== id)) })),
}));