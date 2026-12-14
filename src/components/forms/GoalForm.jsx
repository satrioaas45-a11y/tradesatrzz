import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { goalTypes } from '@/utils/goalProgress';

const schema = z
  .object({
    title: z.string().trim().min(1, 'Judul wajib diisi'),
    type: z.enum(Object.keys(goalTypes)),
    period: z.enum(['weekly', 'monthly']),
    target: z.coerce.number().int('Harus bilangan bulat').positive('Harus lebih dari 0'),
  })
  .superRefine((data, context) => {
    if (data.type === 'planCompliance' && data.target > 100) {
      context.addIssue({ code: 'custom', path: ['target'], message: 'Maksimal 100 (persen)' });
    }
  });

const control = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground';

function Field({ label, error, children }) {
  return (
    <label className="block space-y-1 text-sm text-muted-foreground">
      <span>{label}</span>
      {children}
      {error && <span className="block text-xs text-loss">{error.message}</span>}
    </label>
  );
}

export default function GoalForm({ goal, onSubmit, onCancel }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: goal?.title ?? '',
      type: goal?.type ?? 'maxTrades',
      period: goal?.period ?? 'weekly',
      target: goal?.target ?? '',
    },
  });
  const selected = goalTypes[watch('type')];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Judul target" error={errors.title}>
        <input className={control} {...register('title')} />
      </Field>
      <Field label="Jenis target">
        <select className={control} {...register('type')}>
          {Object.entries(goalTypes).map(([value, item]) => (
            <option key={value} value={value}>{item.label}</option>
          ))}
        </select>
        <span className="block text-xs">{selected.description}</span>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Periode">
          <select className={control} {...register('period')}>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
          </select>
        </Field>
        <Field label={`Target (${selected.unit})`} error={errors.target}>
          <input type="number" className={control} {...register('target')} />
        </Field>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}