import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { useTradeStore } from '@/store/tradeStore';
import { useAuth } from '@/context/AuthContext';
import { useSyncStatus } from '@/hooks/useSyncStatus';
import { calculateStats } from '@/utils/calculations';
import { formatMoney } from '@/utils/formatters';

const styles = ['Scalping', 'Day Trading', 'Swing Trading', 'Position Trading'];
const markets = ['Forex', 'Crypto', 'Gold', 'Indices', 'Stocks'];

const schema = z.object({
  name: z.string().trim().max(50, 'Maximum 50 characters'),
  tradingStyle: z.enum(styles),
  primaryMarket: z.enum(markets),
  bio: z.string().trim().max(200, 'Maximum 200 characters'),
});

const fieldClass = 'h-9 w-full rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand/50';

const SYNC_TEXT = {
  idle: 'Synced to your account',
  saving: 'Saving...',
  saved: 'Saved to cloud',
  error: 'Save failed, will retry on next change',
};

export default function Profile() {
  const profile = useSettingsStore((state) => state.profile);
  const updateProfile = useSettingsStore((state) => state.updateProfile);
  const trades = useTradeStore((state) => state.trades);
  const { profile: account, signOut } = useAuth();
  const syncStatus = useSyncStatus();
  const [saved, setSaved] = useState(false);
  const [photoBroken, setPhotoBroken] = useState(false);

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
  const displayName = profile.name || account?.name || 'Trader';
  const initial = displayName.trim().charAt(0).toUpperCase();

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Profile</h1>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-1">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                {account?.avatar && !photoBroken ? (
                  <img
                    src={account.avatar}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoBroken(true)}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-semibold text-white">
                    {initial}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold">{displayName}</p>
                  <p className="text-xs text-muted-foreground">
                    {profile.tradingStyle} · {profile.primaryMarket}
                  </p>
                </div>
              </div>
              {profile.bio && <p className="text-sm text-muted-foreground">{profile.bio}</p>}
              <dl className="space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Total trades</dt>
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

          <Card>
            <CardContent className="space-y-3 p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Account</p>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Signed in with</dt>
                  <dd className="font-medium">Google</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="truncate font-medium">{account?.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Cloud sync</dt>
                  <dd className={`font-medium ${syncStatus === 'error' ? 'text-loss' : 'text-profit'}`}>
                    {SYNC_TEXT[syncStatus]}
                  </dd>
                </div>
              </dl>
              <Button variant="outline" className="w-full" onClick={signOut}>
                Sign out
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <label className="block space-y-1 text-xs text-muted-foreground">
                Name
                <input className={fieldClass} placeholder={account?.name || 'Your name'} {...register('name')} />
                {errors.name && <span className="text-loss">{errors.name.message}</span>}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1 text-xs text-muted-foreground">
                  Trading style
                  <select className={fieldClass} {...register('tradingStyle')}>
                    {styles.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs text-muted-foreground">
                  Primary market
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
                Short bio
                <textarea
                  rows={3}
                  className="w-full rounded-md border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/50"
                  placeholder="Your goals or a short note about your trading"
                  {...register('bio')}
                />
                {errors.bio && <span className="text-loss">{errors.bio.message}</span>}
              </label>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={!isDirty}>
                  Save
                </Button>
                {saved && <span className="text-sm text-profit">Saved.</span>}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}