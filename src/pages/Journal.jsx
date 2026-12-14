import { useState } from 'react';
import { format } from 'date-fns';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import JournalForm from '@/components/forms/JournalForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useJournalStore } from '@/store/journalStore';

function Section({ title, text }) {
  if (!text) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm">{text}</p>
    </div>
  );
}

export default function Journal() {
  const entries = useJournalStore((state) => state.entries);
  const addEntry = useJournalStore((state) => state.addEntry);
  const updateEntry = useJournalStore((state) => state.updateEntry);
  const deleteEntry = useJournalStore((state) => state.deleteEntry);
  // null = tertutup, {} = tambah baru, berisi entry = edit
  const [editing, setEditing] = useState(null);

  const saveEntry = (values) => {
    if (editing.id) updateEntry(editing.id, values);
    else addEntry(values);
    setEditing(null);
  };

  const removeEntry = (entry) => {
    if (window.confirm(`Hapus catatan "${entry.title}"?`)) deleteEntry(entry.id);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Trading Journal</h1>
        <Button onClick={() => setEditing({})}>
          <Plus /> Tambah Catatan
        </Button>
      </div>

      {entries.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">Belum ada catatan. Klik Tambah Catatan untuk mulai.</CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {entries.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{entry.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      <span className="font-mono">{format(new Date(`${entry.date}T00:00`), 'dd MMM yyyy')}</span>
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${entry.title}`} onClick={() => setEditing(entry)}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Hapus ${entry.title}`} onClick={() => removeEntry(entry)}>
                      <Trash2 className="text-loss" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full border px-2.5 py-1">Pasar: {entry.market}</span>
                  <span className="rounded-full border px-2.5 py-1">Emosi: {entry.emotion}</span>
                </div>
                <Section title="Catatan" text={entry.content} />
                <Section title="Pelajaran" text={entry.lesson} />
                <Section title="Evaluasi" text={entry.evaluation} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Catatan' : 'Tambah Catatan'}</DialogTitle>
            <DialogDescription>Tulis apa yang terjadi, apa yang Anda rasakan, dan apa yang dipelajari.</DialogDescription>
          </DialogHeader>
          {editing && (
            <JournalForm entry={editing.id ? editing : null} onSubmit={saveEntry} onCancel={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}