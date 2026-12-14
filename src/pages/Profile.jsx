import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { useTradeStore } from '@/store/tradeStore';
import { calculateStats } from '@/utils/calculations';
import { formatMoney } from '@/utils/formatters';

const styles = ['Scalping', 'Day Trading', 'Swing Trading', 'Position Trading'];
const markets = ['Forex', 'Crypto', 'Gold', 'Indeks', 'Saham'];

const schema = z.object({
  name: z.string().trim().max(50, 'Maksimal 50 karakter'),
  tradingStyle: z.enum(styles),
  primaryMarket: z.enum(markets),
  bio: z.string().trim().max(200, 'Maksimal 200 karakter'),
});

const fieldClass = 'h-9 w-full rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand/50';

export default function Profile() {
  const profile = useSettingsStore((state) => state.profile);
  const updateProfile = useSettingsStore((state) => state.updateProfile);
  const trades = useTradeStore((state) => state.trades);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm({ resolver: zodResolver(schema), defaultValues: profile });

  const onSubmit = (values) => {
    updateProfile(values);
    reset(values);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const stats = calculateStats(trades);
  const initial = (profile.name || 'T').trim().charAt(0).toUpperCase();

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Profile</h1>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-semibold text-white">
                {initial}
              </div>
              <div>
                <p className="font-semibold">{profile.name || 'Trader'}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.tradingStyle} · {profile.primaryMarket}
                </p>
              </div>
            </div>
            {profile.bio && <p className="text-sm text-muted-foreground">{profile.bio}</p>}
            <dl className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Total transaksi</dt>
                <dd className="font-medium">{stats.totalTrades}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Net P&L</dt>
                <dd className={`font-medium ${stats.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {formatMoney(stats.netPnl)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <label className="block space-y-1 text-xs text-muted-foreground">
                Nama
                <input className={fieldClass} placeholder="Nama kamu" {...register('name')} />
                {errors.name && <span className="text-loss">{errors.name.message}</span>}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1 text-xs text-muted-foreground">
                  Gaya trading
                  <select className={fieldClass} {...register('tradingStyle')}>
                    {styles.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs text-muted-foreground">
                  Market utama
                  <select className={fieldClass} {...register('primaryMarket')}>
                    {markets.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs text-muted-foreground">
                Bio singkat
                <textarea
                  rows={3}
                  className="w-full rounded-md border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/50"
                  placeholder="Tujuan atau catatan singkat tentang trading kamu"
                  {...register('bio')}
                />
                {errors.bio && <span className="text-loss">{errors.bio.message}</span>}
              </label>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={!isDirty}>
                  Simpan
                </Button>
                {saved && <span className="text-sm text-profit">Tersimpan.</span>}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}