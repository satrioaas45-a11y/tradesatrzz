import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';

export const marketConditions = ['Trending', 'Ranging', 'Volatile', 'Low Volume', 'News Driven'];
export const emotions = ['Calm', 'Confident', 'Hesitant', 'Anxious', 'FOMO', 'Frustrated', 'Greedy'];

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  date: z.string().min(1, 'Date is required'),
  content: z.string().trim().min(1, 'Notes are required'),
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
        <Field label="Title" error={errors.title}>
          <input className={control} {...register('title')} />
        </Field>
        <Field label="Date" error={errors.date}>
          <input type="date" className={control} {...register('date')} />
        </Field>
        <Field label="Market condition">
          <select className={control} {...register('market')}>
            {marketConditions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field label="Emotion while trading">
          <select className={control} {...register('emotion')}>
            {emotions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Notes" error={errors.content}>
        <textarea rows={5} className={control} {...register('content')} />
      </Field>
      <Field label="Lessons learned">
        <textarea rows={3} className={control} {...register('lesson')} />
      </Field>
      <Field label="Trading review">
        <textarea rows={3} className={control} {...register('evaluation')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}