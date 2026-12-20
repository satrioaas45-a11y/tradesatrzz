import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { useTradeStore } from '@/store/tradeStore';
import { clearAllData, createBackup, restoreBackup, storageUsage } from '@/services/backupService';

const currencies = ['USD', 'EUR', 'GBP', 'SGD', 'JPY', 'IDR'];
const timezones = [
  { value: 'auto', label: 'Automatic (follow browser)' },
  { value: 'Asia/Jakarta', label: 'Jakarta (WIB)' },
  { value: 'Asia/Singapore', label: 'Singapore' },
  { value: 'Europe/London', label: 'London' },
  { value: 'America/New_York', label: 'New York' },
  { value: 'Etc/UTC', label: 'UTC' },
];
const symbols = ['XAUUSD', 'EURUSD', 'GBPUSD', 'BTCUSD', 'SOLUSD'];

const fieldClass = 'h-9 w-full rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand/50';

function Section({ title, description, children }) {
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  const { theme, currency, timezone, preferences } = useSettingsStore();
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setCurrency = useSettingsStore((state) => state.setCurrency);
  const setTimezone = useSettingsStore((state) => state.setTimezone);
  const updatePreferences = useSettingsStore((state) => state.updatePreferences);
  const clearTrades = useTradeStore((state) => state.clearTrades);

  const [notice, setNotice] = useState(null);
  const [usage, setUsage] = useState(storageUsage());
  const fileInput = useRef(null);

  const exportBackup = () => {
    const blob = new Blob([createBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tradescope-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'ok', text: 'Backup downloaded.' });
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!window.confirm('Restoring a backup will overwrite your current data. Continue?')) return;

    const result = restoreBackup(await file.text());
    if (!result.ok) {
      setNotice({ type: 'error', text: result.error });
      return;
    }
    window.alert('Backup restored successfully. The page will reload.');
    window.location.reload();
  };

  const wipeTrades = () => {
    if (!window.confirm('Delete ALL trades? This cannot be undone. Export a backup first.')) return;
    clearTrades();
    setUsage(storageUsage());
    setNotice({ type: 'ok', text: 'All trades deleted.' });
  };

  const wipeAll = () => {
    if (!window.confirm('Delete ALL data (trades, journal, strategies, playbook, goals, settings)? This cannot be undone.'))
      return;
    clearAllData();
    window.location.reload();
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Settings</h1>

      {notice && (
        <p
          className={`mb-4 rounded-md border px-3 py-2 text-sm ${
            notice.type === 'error' ? 'text-loss' : 'text-profit'
          }`}
        >
          {notice.text}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Profile" description="Name, trading style, and primary market.">
          <Button asChild variant="outline" size="sm">
            <Link to="/profile">Open Profile page</Link>
          </Button>
        </Section>

        <Section title="Appearance" description="Your theme choice is saved in this browser.">
          <div className="flex gap-2">
            <Button variant={theme === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('dark')}>
              <Moon /> Dark
            </Button>
            <Button variant={theme === 'light' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('light')}>
              <Sun /> Light
            </Button>
          </div>
        </Section>

        <Section
          title="Currency"
          description="Only changes the displayed symbol. Amounts are not converted because there is no exchange rate data yet."
        >
          <select className={fieldClass} value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {currencies.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </Section>

        <Section
          title="Time zone"
          description="Currently only affects the Live Chart. Other pages use your browser time zone."
        >
          <select className={fieldClass} value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            {timezones.map((zone) => (
              <option key={zone.value} value={zone.value}>
                {zone.label}
              </option>
            ))}
          </select>
        </Section>

        <Section title="Trading preferences" description="Used as the default value in the Add Trade form.">
          <label className="block space-y-1 text-xs text-muted-foreground">
            Default symbol
            <select
              className={fieldClass}
              value={preferences.defaultSymbol}
              onChange={(event) => updatePreferences({ defaultSymbol: event.target.value })}
            >
              {symbols.map((symbol) => (
                <option key={symbol} value={symbol}>
                  {symbol}
                </option>
              ))}
            </select>
          </label>
        </Section>

        <Section
          title="Data management"
          description={`Storage used: ${(usage / 1024).toFixed(0)} KB of about 5,000 KB. Screenshots take up the most space.`}
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={exportBackup}>
              <Download /> Export backup
            </Button>
            <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
              <Upload /> Restore backup
            </Button>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={importBackup} />
            <Button variant="outline" size="sm" className="text-loss" onClick={wipeTrades}>
              <Trash2 /> Delete all trades
            </Button>
            <Button variant="outline" size="sm" className="text-loss" onClick={wipeAll}>
              <Trash2 /> Delete all data
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            "Delete all trades" only clears your trades. "Delete all data" clears everything (journal, playbook, goals,
            and settings too), then the app reloads from scratch.
          </p>
        </Section>
      </div>
    </>
  );
}