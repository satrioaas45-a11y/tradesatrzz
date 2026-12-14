import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settingsStore';
import { useStrategyStore } from '@/store/strategyStore';
import { buildTrade, contractSizes, tradeSchema } from '@/utils/tradeRules';

const toInput = (date) => format(date ? new Date(date) : new Date(), "yyyy-MM-dd'T'HH:mm");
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

export default function TradeForm({ trade, onSubmit, onCancel }) {
  // Dua baris ini harus berada di atas useForm
  const strategies = useStrategyStore((state) => state.strategies);
  const preferences = useSettingsStore((state) => state.preferences);
  const strategyNames = strategies.map((item) => item.name);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      symbol: trade?.symbol ?? preferences.defaultSymbol,
      direction: trade?.direction ?? 'Long',
      date: toInput(trade?.date),
      exitDate: toInput(trade?.exitDate),
      entry: trade?.entry ?? '',
      exit: trade?.exit ?? '',
      stopLoss: trade?.stopLoss ?? '',
      takeProfit: trade?.takeProfit ?? '',
      quantity: trade?.quantity ?? '',
      fees: trade?.fees ?? preferences.defaultFees,
      strategy: trade?.strategy ?? strategyNames[0],
      tags: trade?.tags?.join(', ') ?? '',
      notes: trade?.notes ?? '',
    },
  });

  const input = (name, label, type = 'number') => (
    <Field label={label} error={errors[name]}>
      <input type={type} step={type === 'number' ? 'any' : undefined} className={control} {...register(name)} />
    </Field>
  );
  const select = (name, label, options) => (
    <Field label={label} error={errors[name]}>
      <select className={control} {...register(name)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </Field>
  );

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(buildTrade(values)))} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {select('symbol', 'Symbol', Object.keys(contractSizes))}
        {select('direction', 'Direction', ['Long', 'Short'])}
        {input('date', 'Tanggal Entry', 'datetime-local')}
        {input('exitDate', 'Tanggal Exit', 'datetime-local')}
        {input('entry', 'Entry Price')}
        {input('exit', 'Exit Price')}
        {input('stopLoss', 'Stop Loss')}
        {input('takeProfit', 'Take Profit')}
        {input('quantity', 'Quantity (lot / unit)')}
        {input('fees', 'Fees ($)')}
        {select('strategy', 'Strategy', strategyNames)}
        {input('tags', 'Tags (pisahkan dengan koma)', 'text')}
      </div>
      <Field label="Notes">
        <textarea rows={3} className={control} {...register('notes')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}