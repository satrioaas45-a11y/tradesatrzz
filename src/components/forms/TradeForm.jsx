import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settingsStore';
import { useStrategyStore } from '@/store/strategyStore';
import { buildQuickTrade, contractSizes, quickTradeSchema } from '@/utils/tradeRules';

const toInput = (date) => format(date ? new Date(date) : new Date(), "yyyy-MM-dd'T'HH:mm");
const control = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground [color-scheme:dark]';

function Field({ label, error, hint, children }) {
  return (
    <label className="block space-y-1 text-sm text-muted-foreground">
      <span>{label}</span>
      {children}
      {hint && !error && <span className="block text-xs">{hint}</span>}
      {error && <span className="block text-xs text-loss">{error.message}</span>}
    </label>
  );
}

export default function TradeForm({ trade, initialDate, onSubmit, onCancel }) {
  const strategies = useStrategyStore((state) => state.strategies);
  const preferences = useSettingsStore((state) => state.preferences);
  const strategyNames = strategies.map((item) => item.name);

  // Transaksi lama (data demo / import) punya harga entry dan exit, jadi P&L-nya tidak diedit di sini
  const hasPrices = trade?.entry != null;

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(quickTradeSchema),
    defaultValues: {
      symbol: trade?.symbol ?? preferences.defaultSymbol,
      direction: trade?.direction ?? 'Long',
      date: toInput(trade?.date ?? initialDate),
      pnl: trade ? String(trade.netPnl) : '',
      strategy: trade?.strategy ?? strategyNames[0],
      notes: trade?.notes ?? '',
    },
  });

  const submit = (values) => {
    if (hasPrices) {
      onSubmit({
        symbol: values.symbol,
        direction: values.direction,
        date: new Date(values.date).toISOString(),
        strategy: values.strategy,
        notes: values.notes,
      });
      return;
    }
    onSubmit(buildQuickTrade(values));
  };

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
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tanggal" error={errors.date}>
          <input type="datetime-local" className={control} {...register('date')} />
        </Field>
        {select('symbol', 'Symbol', Object.keys(contractSizes))}
        {select('direction', 'Direction', ['Long', 'Short'])}
        {select('strategy', 'Strategy', strategyNames)}
      </div>

      <Field
        label="Profit / Loss ($) *"
        error={errors.pnl}
        hint={hasPrices ? 'Transaksi ini dihitung dari harga entry dan exit, jadi P&L tidak bisa diubah di sini.' : undefined}
      >
        <input
          type="text"
          inputMode="decimal"
          readOnly={hasPrices}
          placeholder="Contoh: 25.50 atau -10"
          className={`${control} ${hasPrices ? 'opacity-60' : ''}`}
          {...register('pnl')}
        />
      </Field>

      <Field label="Notes (opsional)">
        <textarea rows={3} className={control} {...register('notes')} />
      </Field>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}