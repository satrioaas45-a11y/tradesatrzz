import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';

export const marketConditions = ['Trending', 'Ranging', 'Volatile', 'Low Volume', 'News Driven'];
export const emotions = ['Tenang', 'Percaya diri', 'Ragu', 'Cemas', 'FOMO', 'Frustrasi', 'Serakah'];

const schema = z.object({
  title: z.string().trim().min(1, 'Judul wajib diisi'),
  date: z.string().min(1, 'Tanggal wajib diisi'),
  content: z.string().trim().min(1, 'Isi catatan wajib diisi'),
  market: z.string(),
  emotion: z.string(),
  lesson: z.string(),
  evaluation: z.string(),
});

const control = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground [color-scheme:dark]';

function Field({ label, error, children }) {
  return (
    <label className="block space-y-1 text-sm text-muted-foreground">
      <span>{label}</span>
      {children}
      {error && <span className="block text-xs text-loss">{error.message}</span>}
    </label>
  );
}

export default function JournalForm({ entry, onSubmit, onCancel }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: entry?.title ?? '',
      date: entry?.date ?? format(new Date(), 'yyyy-MM-dd'),
      content: entry?.content ?? '',
      market: entry?.market ?? marketConditions[0],
      emotion: entry?.emotion ?? emotions[0],
      lesson: entry?.lesson ?? '',
      evaluation: entry?.evaluation ?? '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Judul" error={errors.title}>
          <input className={control} {...register('title')} />
        </Field>
        <Field label="Tanggal" error={errors.date}>
          <input type="date" className={control} {...register('date')} />
        </Field>
        <Field label="Kondisi pasar">
          <select className={control} {...register('market')}>
            {marketConditions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field label="Emosi saat trading">
          <select className={control} {...register('emotion')}>
            {emotions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Isi catatan" error={errors.content}>
        <textarea rows={5} className={control} {...register('content')} />
      </Field>
      <Field label="Pelajaran yang diperoleh">
        <textarea rows={3} className={control} {...register('lesson')} />
      </Field>
      <Field label="Evaluasi trading">
        <textarea rows={3} className={control} {...register('evaluation')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}