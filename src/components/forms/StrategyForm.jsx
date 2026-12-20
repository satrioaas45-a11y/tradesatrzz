import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string(),
  rules: z.string(),
});

const control = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground';

export default function StrategyForm({ strategy, existingNames, onSubmit, onCancel }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: strategy?.name ?? '',
      description: strategy?.description ?? '',
      rules: strategy?.rules?.join('\n') ?? '',
    },
  });

  const submit = (values) => {
    const name = values.name.trim();
    if (existingNames.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setError('name', { message: 'This strategy name is already in use' });
      return;
    }
    onSubmit({
      name,
      description: values.description.trim(),
      rules: values.rules.split('\n').map((line) => line.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <label className="block space-y-1 text-sm text-muted-foreground">
        <span>Strategy name</span>
        <input className={control} {...register('name')} />
        {errors.name && <span className="block text-xs text-loss">{errors.name.message}</span>}
      </label>
      <label className="block space-y-1 text-sm text-muted-foreground">
        <span>Description</span>
        <textarea rows={3} className={control} {...register('description')} />
      </label>
      <label className="block space-y-1 text-sm text-muted-foreground">
        <span>Rules (one rule per line)</span>
        <textarea rows={5} className={control} {...register('rules')} />
      </label>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}