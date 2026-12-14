import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckCircle2, Download, FileUp, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadFile, parseCsv } from '@/services/csvService';
import { MAX_ROWS, autoMapColumns, buildTradesFromRows, importFields, templateCsv } from '@/services/importService';
import { useStrategyStore } from '@/store/strategyStore';
import { useTradeStore } from '@/store/tradeStore';
import { formatMoney } from '@/utils/formatters';

const MAX_BYTES = 2 * 1024 * 1024;
const select = 'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground';

export default function ImportTrades() {
  const trades = useTradeStore((state) => state.trades);
  const addTrades = useTradeStore((state) => state.addTrades);
  const strategies = useStrategyStore((state) => state.strategies);
  const addStrategy = useStrategyStore((state) => state.addStrategy);

  const [file, setFile] = useState(null); // { name, headers, rows, delimiter }
  const [mapping, setMapping] = useState({});
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const missing = file ? importFields.filter((field) => field.required && !(mapping[field.key] >= 0)) : [];
  const analysis = useMemo(
    () => (file && missing.length === 0 ? buildTradesFromRows(file.rows, mapping, trades, { decimalComma: file.delimiter === ';' }) : null),
    [file, mapping, trades], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleFile = async (event) => {
    const selected = event.target.files[0];
    event.target.value = '';
    if (!selected) return;

    setResult(null);
    setError('');
    if (selected.size > MAX_BYTES) {
      setError('File terlalu besar (maksimal 2 MB).');
      return;
    }

    const { rows, delimiter } = parseCsv(await selected.text());
    if (rows.length < 2) {
      setError('File kosong atau tidak punya baris data. Pastikan baris pertama berisi nama kolom.');
      return;
    }
    if (rows.length - 1 > MAX_ROWS) {
      setError(`Terlalu banyak baris (${rows.length - 1}). Maksimal ${MAX_ROWS} baris per import.`);
      return;
    }

    const [headers, ...data] = rows;
    setFile({ name: selected.name, headers, rows: data, delimiter });
    setMapping(autoMapColumns(headers));
  };

  const confirmImport = () => {
    const saved = addTrades(analysis.valid);
    if (!saved) {
      setError('Penyimpanan browser penuh, data tidak diimport. Kurangi jumlah baris atau hapus data dan screenshot lama.');
      return;
    }

    // Strategi baru dari file dibuat otomatis agar tampil di halaman Strategies
    const names = [...new Set(analysis.valid.map((trade) => trade.strategy))];
    names
      .filter((name) => !strategies.some((strategy) => strategy.name === name))
      .forEach((name) => addStrategy({ name, description: 'Dibuat otomatis dari import CSV.', rules: [] }));

    setResult({ count: analysis.valid.length });
    setFile(null);
    setError('');
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Import Trades</h1>
        <Button variant="outline" onClick={() => downloadFile('tradescope-template.csv', templateCsv)}>
          <Download /> Unduh Template
        </Button>
      </div>

      {result && (
        <Card className="mb-5 border-profit/30">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="text-profit" size={18} />
              {result.count} transaksi berhasil diimport.
            </p>
            <div className="flex gap-2">
              <Button asChild><Link to="/trades">Lihat Trades</Link></Button>
              <Button variant="outline" asChild><Link to="/">Dashboard</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:bg-secondary">
            <FileUp size={22} />
            {file ? `${file.name} · pilih file lain` : 'Klik untuk memilih file CSV'}
            <input type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={handleFile} />
          </label>
          <p className="mt-3 text-xs text-muted-foreground">
            Baris pertama harus berisi nama kolom. Format tanggal: 2026-12-04 12:51, 2026.12.04 12:51, atau 04/12/2026 12:51 (hari/bulan/tahun).
            Symbol yang didukung saat ini: XAUUSD, EURUSD, GBPUSD, BTCUSD, SOLUSD. Untuk satu import, maksimal {MAX_ROWS} baris.
          </p>
          {error && <p className="mt-3 text-sm text-loss">{error}</p>}
        </CardContent>
      </Card>

      {file && (
        <>
          <Card className="mt-5">
            <CardHeader><CardTitle>1. Preview isi file (5 baris pertama)</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-xs">
                <thead className="text-muted-foreground">
                  <tr>
                    {file.headers.map((header, index) => (
                      <th key={index} className="py-2 pr-4 font-medium">{header || `Kolom ${index + 1}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {file.rows.slice(0, 5).map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-t">
                      {file.headers.map((_, index) => (
                        <td key={index} className="py-2 pr-4 font-mono">{row[index]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted-foreground">{file.rows.length} baris data terbaca.</p>
            </CardContent>
          </Card>

          <Card className="mt-5">
            <CardHeader><CardTitle>2. Pemetaan kolom</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {importFields.map((field) => (
                  <label key={field.key} className="block space-y-1 text-sm text-muted-foreground">
                    <span>{field.label}{field.required && <span className="text-loss"> *</span>}</span>
                    <select
                      className={select}
                      value={mapping[field.key] ?? -1}
                      onChange={(event) => setMapping({ ...mapping, [field.key]: Number(event.target.value) })}
                    >
                      <option value={-1}>— Tidak dipakai —</option>
                      {file.headers.map((header, index) => (
                        <option key={index} value={index}>{header || `Kolom ${index + 1}`}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Jika Net P&L dikosongkan, nilainya dihitung dari harga entry, exit, quantity, dan fees. Pilih kolom Net P&L hanya jika
                nilainya sudah dikurangi komisi. Kolom Profit dari MetaTrader biasanya belum dikurangi komisi.
              </p>
              {missing.length > 0 && (
                <p className="mt-3 text-sm text-loss">Kolom wajib belum dipetakan: {missing.map((field) => field.label).join(', ')}.</p>
              )}
            </CardContent>
          </Card>

          {analysis && (
            <Card className="mt-5">
              <CardHeader><CardTitle>3. Validasi dan konfirmasi</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Siap diimport', value: analysis.valid.length, color: 'text-profit' },
                    { label: 'Error', value: analysis.errors.length, color: analysis.errors.length ? 'text-loss' : '' },
                    { label: 'Duplikat dilewati', value: analysis.duplicates },
                    { label: 'SL/TP diperkirakan', value: analysis.estimated },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${item.color ?? ''}`}>{item.value}</p>
                    </div>
                  ))}
                </div>

                {analysis.estimated > 0 && (
                  <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <TriangleAlert size={16} className="mt-0.5 shrink-0 text-loss" />
                    {analysis.estimated} transaksi tidak punya Stop Loss atau Take Profit. Nilainya diperkirakan (1% dan 2% dari harga entry),
                    sehingga R-Multiple dan Risk/Reward tidak akurat. Transaksi itu diberi tag "SL/TP estimasi".
                  </p>
                )}

                {analysis.errors.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-medium">Baris yang tidak bisa diimport (baris data ke-N, tidak termasuk header)</p>
                    <ul className="space-y-1 text-sm">
                      {analysis.errors.slice(0, 20).map((item) => (
                        <li key={item.line} className="text-muted-foreground">
                          <span className="font-mono text-loss">Baris {item.line}:</span> {item.problems.join(' · ')}
                        </li>
                      ))}
                    </ul>
                    {analysis.errors.length > 20 && (
                      <p className="mt-2 text-xs text-muted-foreground">dan {analysis.errors.length - 20} baris error lainnya.</p>
                    )}
                  </div>
                )}

                {analysis.valid.length > 0 && (
                  <div className="overflow-x-auto">
                    <p className="mb-2 text-sm font-medium">Contoh data yang akan diimport</p>
                    <table className="w-full whitespace-nowrap text-left text-sm">
                      <thead className="text-muted-foreground">
                        <tr>
                          <th className="py-2 pr-4 font-medium">Date</th>
                          <th className="py-2 pr-4 font-medium">Symbol</th>
                          <th className="py-2 pr-4 font-medium">Direction</th>
                          <th className="py-2 pr-4 font-medium">Entry</th>
                          <th className="py-2 pr-4 font-medium">Exit</th>
                          <th className="py-2 text-right font-medium">Net P&L</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analysis.valid.slice(0, 5).map((trade, index) => (
                          <tr key={index} className="border-t">
                            <td className="py-2 pr-4 font-mono">{format(new Date(trade.date), 'dd MMM yyyy HH:mm')}</td>
                            <td className="py-2 pr-4 font-medium">{trade.symbol}</td>
                            <td className={`py-2 pr-4 ${trade.direction === 'Long' ? 'text-profit' : 'text-loss'}`}>● {trade.direction}</td>
                            <td className="py-2 pr-4 font-mono">{trade.entry}</td>
                            <td className="py-2 pr-4 font-mono">{trade.exit}</td>
                            <td className={`py-2 text-right font-mono tabular-nums ${trade.netPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                              {formatMoney(trade.netPnl)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <Button disabled={analysis.valid.length === 0} onClick={confirmImport}>
                    Import {analysis.valid.length} transaksi
                  </Button>
                  <span className="text-xs text-muted-foreground">Baris yang error dan duplikat tidak ikut diimport.</span>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </>
  );
}