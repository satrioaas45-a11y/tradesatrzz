import { useState } from 'react';
import { format } from 'date-fns';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import GoalForm from '@/components/forms/GoalForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGoalStore } from '@/store/goalStore';
import { useJournalStore } from '@/store/journalStore';
import { useTradeStore } from '@/store/tradeStore';
import { calculateGoalProgress, goalTypes, periodNames } from '@/utils/goalProgress';

const states = {
  achieved: { label: 'Tercapai', color: 'text-profit', bar: 'bg-profit' },
  progress: { label: 'Sedang berjalan', color: 'text-muted-foreground', bar: 'bg-brand' },
  within: { label: 'Dalam batas', color: 'text-profit', bar: 'bg-brand' },
  exceeded: { label: 'Melebihi batas', color: 'text-loss', bar: 'bg-loss' },
  empty: { label: 'Belum ada transaksi', color: 'text-muted-foreground', bar: 'bg-brand' },
};

export default function Goals() {
  const goals = useGoalStore((state) => state.goals);
  const addGoal = useGoalStore((state) => state.addGoal);
  const updateGoal = useGoalStore((state) => state.updateGoal);
  const deleteGoal = useGoalStore((state) => state.deleteGoal);
  const trades = useTradeStore((state) => state.trades);
  const entries = useJournalStore((state) => state.entries);
  // null = tertutup, {} = tambah baru, berisi goal = edit
  const [editing, setEditing] = useState(null);

  const saveGoal = (values) => {
    if (editing.id) updateGoal(editing.id, values);
    else addGoal(values);
    setEditing(null);
  };

  const removeGoal = (goal) => {
    if (window.confirm(`Hapus target "${goal.title}"?`)) deleteGoal(goal.id);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Goals</h1>
        <Button onClick={() => setEditing({})}>
          <Plus /> Tambah Target
        </Button>
      </div>

      <Card className="mb-5">
        <CardContent className="text-sm text-muted-foreground">
          Target di sini berfokus pada <span className="text-foreground">proses</span>: disiplin, konsistensi, dan kepatuhan pada rencana.
          Tidak ada target profit, karena mengejar profit bisa mendorong risiko yang berlebihan.
        </CardContent>
      </Card>

      {goals.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">Belum ada target. Klik Tambah Target untuk mulai.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {goals.map((goal) => {
            const type = goalTypes[goal.type];
            const progress = calculateGoalProgress(goal, trades, entries);
            const style = states[progress.state];
            const suffix = type.unit === '%' ? '%' : ` ${type.unit}`;

            return (
              <Card key={goal.id}>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">{goal.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {type.label} · {periodNames[goal.period]} ({format(progress.range.from, 'dd MMM')} – {format(progress.range.to, 'dd MMM')})
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${goal.title}`} onClick={() => setEditing(goal)}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Hapus ${goal.title}`} onClick={() => removeGoal(goal)}>
                        <Trash2 className="text-loss" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-mono text-2xl font-semibold tabular-nums">
                      {progress.current === null ? '—' : progress.current}
                      <span className="text-sm font-normal text-muted-foreground"> / {goal.target}{suffix}</span>
                    </p>
                    <span className={`text-sm font-medium ${style.color}`}>{style.label}</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className={`h-full rounded-full transition-all duration-300 ${style.bar}`} style={{ width: `${progress.percent}%` }} />
                  </div>

                  <p className="text-xs text-muted-foreground">{type.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Target' : 'Tambah Target'}</DialogTitle>
            <DialogDescription>Progres dihitung otomatis dari transaksi dan jurnal Anda.</DialogDescription>
          </DialogHeader>
          {editing && <GoalForm goal={editing.id ? editing : null} onSubmit={saveGoal} onCancel={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}