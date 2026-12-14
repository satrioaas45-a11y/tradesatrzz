import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';

const schema = z.object({
  name: z.string().trim().min(1, 'Nama setup wajib diisi'),
  description: z.string(),
  entryConditions: z.string(),
  exitConditions: z.string(),
  riskManagement: z.string(),
  checklist: z.string(),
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

export default function PlaybookForm({ setup, onSubmit, onCancel }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: setup?.name ?? '',
      description: setup?.description ?? '',
      entryConditions: setup?.entryConditions ?? '',
      exitConditions: setup?.exitConditions ?? '',
      riskManagement: setup?.riskManagement ?? '',
      checklist: setup?.checklist?.join('\n') ?? '',
    },
  });

  const submit = (values) =>
    onSubmit({
      ...values,
      name: values.name.trim(),
      checklist: values.checklist.split('\n').map((line) => line.trim()).filter(Boolean),
    });

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <Field label="Nama setup" error={errors.name}>
        <input className={control} {...register('name')} />
      </Field>
      <Field label="Deskripsi">
        <textarea rows={2} className={control} {...register('description')} />
      </Field>
      <Field label="Kondisi entry">
        <textarea rows={3} className={control} {...register('entryConditions')} />
      </Field>
      <Field label="Kondisi exit">
        <textarea rows={3} className={control} {...register('exitConditions')} />
      </Field>
      <Field label="Risk management">
        <textarea rows={3} className={control} {...register('riskManagement')} />
      </Field>
      <Field label="Checklist sebelum entry (satu item per baris)">
        <textarea rows={4} className={control} {...register('checklist')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}