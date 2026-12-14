import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import EntryChecklist from '@/components/common/EntryChecklist';
import ScreenshotGallery from '@/components/common/ScreenshotGallery';
import PlaybookForm from '@/components/forms/PlaybookForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePlaybookStore } from '@/store/playbookStore';

function Section({ title, children }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

const Text = ({ value }) =>
  value ? <p className="whitespace-pre-wrap text-sm">{value}</p> : <p className="text-sm text-muted-foreground">—</p>;

export default function Playbook() {
  const setups = usePlaybookStore((state) => state.setups);
  const addSetup = usePlaybookStore((state) => state.addSetup);
  const updateSetup = usePlaybookStore((state) => state.updateSetup);
  const deleteSetup = usePlaybookStore((state) => state.deleteSetup);
  // null = tertutup, {} = tambah baru, berisi setup = edit
  const [editing, setEditing] = useState(null);

  const saveSetup = (values) => {
    if (editing.id) updateSetup(editing.id, values);
    else addSetup(values);
    setEditing(null);
  };

  const removeSetup = (setup) => {
    if (window.confirm(`Hapus setup "${setup.name}"?`)) deleteSetup(setup.id);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Playbook</h1>
        <Button onClick={() => setEditing({})}>
          <Plus /> Tambah Setup
        </Button>
      </div>

      {setups.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">Belum ada setup. Klik Tambah Setup untuk mulai.</CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {setups.map((setup) => (
            <Card key={setup.id}>
              <CardContent className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{setup.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{setup.description || 'Belum ada deskripsi.'}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Edit ${setup.name}`} onClick={() => setEditing(setup)}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Hapus ${setup.name}`} onClick={() => removeSetup(setup)}>
                      <Trash2 className="text-loss" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <Section title="Kondisi Entry"><Text value={setup.entryConditions} /></Section>
                  <Section title="Kondisi Exit"><Text value={setup.exitConditions} /></Section>
                  <Section title="Risk Management"><Text value={setup.riskManagement} /></Section>
                </div>

                <Section title="Checklist Sebelum Entry">
                  <EntryChecklist items={setup.checklist} />
                </Section>

                <Section title="Contoh Screenshot">
                  <ScreenshotGallery images={setup.screenshots ?? []} onChange={(screenshots) => updateSetup(setup.id, { screenshots })} />
                </Section>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Setup' : 'Tambah Setup'}</DialogTitle>
            <DialogDescription>Tulis aturan yang jelas, supaya bisa dicek ulang sebelum entry.</DialogDescription>
          </DialogHeader>
          {editing && (
            <PlaybookForm setup={editing.id ? editing : null} onSubmit={saveSetup} onCancel={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}