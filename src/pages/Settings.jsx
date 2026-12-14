import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/store/settingsStore';
import { useTradeStore } from '@/store/tradeStore';
import { clearAllData, storageUsage } from '@/services/backupService';

const currencies = ['USD', 'EUR', 'GBP', 'SGD', 'JPY', 'IDR'];
const timezones = [
  { value: 'auto', label: 'Otomatis (ikut browser)' },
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
  const resetDemoData = useTradeStore((state) => state.resetDemoData);

  const [fees, setFees] = useState(String(preferences.defaultFees));
  const [notice, setNotice] = useState(null);
  const [usage, setUsage] = useState(storageUsage());

  const commitFees = () => {
    const value = Number(fees);
    if (fees.trim() === '' || !Number.isFinite(value) || value < 0) {
      setFees(String(preferences.defaultFees));
      setNotice({ type: 'error', text: 'Fees default harus angka 0 atau lebih.' });
      return;
    }
    updatePreferences({ defaultFees: value });
    setNotice({ type: 'ok', text: 'Fees default tersimpan.' });
  };

  const resetTrades = () => {
    if (!window.confirm('Kembalikan transaksi ke data demo? Transaksi yang kamu tambahkan akan hilang.')) return;
    resetDemoData();
    setUsage(storageUsage());
    setNotice({ type: 'ok', text: 'Transaksi dikembalikan ke data demo.' });
  };

  const wipeAll = () => {
    if (!window.confirm('Hapus SEMUA data (transaksi, jurnal, strategi, playbook, goals, pengaturan)? Ini tidak bisa dibatalkan.'))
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
        <Section title="Profil" description="Nama, gaya trading, dan market utama.">
          <Button asChild variant="outline" size="sm">
            <Link to="/profile">Buka halaman Profile</Link>
          </Button>
        </Section>

        <Section title="Tampilan" description="Pilihan tema tersimpan di browser ini.">
          <div className="flex gap-2">
            <Button variant={theme === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('dark')}>
              <Moon /> Gelap
            </Button>
            <Button variant={theme === 'light' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('light')}>
              <Sun /> Terang
            </Button>
          </div>
        </Section>

        <Section
          title="Mata uang"
          description="Hanya mengubah simbol tampilan. Angka tidak dikonversi karena belum ada data kurs."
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
          title="Zona waktu"
          description="Saat ini hanya memengaruhi Live Chart. Halaman lain memakai zona waktu browser."
        >
          <select className={fieldClass} value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            {timezones.map((zone) => (
              <option key={zone.value} value={zone.value}>
                {zone.label}
              </option>
            ))}
          </select>
        </Section>

        <Section title="Preferensi trading" description="Dipakai sebagai nilai awal di form Tambah Transaksi.">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-muted-foreground">
              Symbol default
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
            <label className="space-y-1 text-xs text-muted-foreground">
              Fees default
              <input
                className={fieldClass}
                inputMode="decimal"
                value={fees}
                onChange={(event) => setFees(event.target.value)}
                onBlur={commitFees}
              />
            </label>
          </div>
        </Section>

        <Section
          title="Manajemen data"
          description={`Penyimpanan terpakai: ${(usage / 1024).toFixed(0)} KB dari sekitar 5.000 KB. Screenshot paling banyak memakai ruang.`}
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={resetTrades}>
              <RotateCcw /> Reset demo data
            </Button>
            <Button variant="outline" size="sm" className="text-loss" onClick={wipeAll}>
              <Trash2 /> Hapus semua data
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Setelah "Hapus semua data", aplikasi dimuat ulang dan transaksi demo dibuat baru.
          </p>
        </Section>
      </div>
    </>
  );
}