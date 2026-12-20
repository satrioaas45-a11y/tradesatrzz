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
      setError('The file is too large (maximum 2 MB).');
      return;
    }

    const { rows, delimiter } = parseCsv(await selected.text());
    if (rows.length < 2) {
      setError('The file is empty or has no data rows. Make sure the first row contains the column names.');
      return;
    }
    if (rows.length - 1 > MAX_ROWS) {
      setError(`Too many rows (${rows.length - 1}). The maximum is ${MAX_ROWS} rows per import.`);
      return;
    }

    const [headers, ...data] = rows;
    setFile({ name: selected.name, headers, rows: data, delimiter });
    setMapping(autoMapColumns(headers));
  };

  const confirmImport = () => {
    const saved = addTrades(analysis.valid);
    if (!saved) {
      setError('Browser storage is full, so nothing was imported. Reduce the number of rows or delete old data and screenshots.');
      return;
    }

    // New strategies from the file are created automatically so they appear on the Strategies page
    const names = [...new Set(analysis.valid.map((trade) => trade.strategy))];
    names
      .filter((name) => !strategies.some((strategy) => strategy.name === name))
      .forEach((name) => addStrategy({ name, description: 'Created automatically from CSV import.', rules: [] }));

    setResult({ count: analysis.valid.length });
    setFile(null);
    setError('');
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Import Trades</h1>
        <Button variant="outline" onClick={() => downloadFile('tradescope-template.csv', templateCsv)}>
          <Download /> Download Template
        </Button>
      </div>

      {result && (
        <Card className="mb-5 border-profit/30">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="text-profit" size={18} />
              {result.count} {result.count === 1 ? 'trade' : 'trades'} imported successfully.
            </p>
            <div className="flex gap-2">
              <Button asChild><Link to="/trades">View Trades</Link></Button>
              <Button variant="outline" asChild><Link to="/">Dashboard</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:bg-secondary">
            <FileUp size={22} />
            {file ? `${file.name} · choose another file` : 'Click to choose a CSV file'}
            <input type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={handleFile} />
          </label>
          <p className="mt-3 text-xs text-muted-foreground">
            The first row must contain the column names. Date formats: 2026-12-04 12:51, 2026.12.04 12:51, or 04/12/2026 12:51 (day/month/year).
            Currently supported symbols: XAUUSD, EURUSD, GBPUSD, BTCUSD, SOLUSD. A single import can have up to {MAX_ROWS} rows.
          </p>
          {error && <p className="mt-3 text-sm text-loss">{error}</p>}
        </CardContent>
      </Card>

      {file && (
        <>
          <Card className="mt-5">
            <CardHeader><CardTitle>1. File preview (first 5 rows)</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-xs">
                <thead className="text-muted-foreground">
                  <tr>
                    {file.headers.map((header, index) => (
                      <th key={index} className="py-2 pr-4 font-medium">{header || `Column ${index + 1}`}</th>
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
              <p className="mt-3 text-xs text-muted-foreground">{file.rows.length} data rows read.</p>
            </CardContent>
          </Card>

          <Card className="mt-5">
            <CardHeader><CardTitle>2. Column mapping</CardTitle></CardHeader>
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
                      <option value={-1}>— Not used —</option>
                      {file.headers.map((header, index) => (
                        <option key={index} value={index}>{header || `Column ${index + 1}`}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                If Net P&L is left empty, it is calculated from the entry price, exit price, quantity, and fees. Only choose a Net P&L
                column if its values already have commissions deducted. The Profit column from MetaTrader usually does not.
              </p>
              {missing.length > 0 && (
                <p className="mt-3 text-sm text-loss">Required columns not mapped yet: {missing.map((field) => field.label).join(', ')}.</p>
              )}
            </CardContent>
          </Card>

          {analysis && (
            <Card className="mt-5">
              <CardHeader><CardTitle>3. Validation and confirmation</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Ready to import', value: analysis.valid.length, color: 'text-profit' },
                    { label: 'Errors', value: analysis.errors.length, color: analysis.errors.length ? 'text-loss' : '' },
                    { label: 'Duplicates skipped', value: analysis.duplicates },
                    { label: 'SL/TP estimated', value: analysis.estimated },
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
                    {analysis.estimated} {analysis.estimated === 1 ? 'trade has' : 'trades have'} no Stop Loss or Take Profit. The values are estimated
                    (1% and 2% of the entry price), so R-Multiple and Risk/Reward are not accurate. These trades are tagged "SL/TP estimated".
                  </p>
                )}

                {analysis.errors.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-medium">Rows that cannot be imported (data row number, header not counted)</p>
                    <ul className="space-y-1 text-sm">
                      {analysis.errors.slice(0, 20).map((item) => (
                        <li key={item.line} className="text-muted-foreground">
                          <span className="font-mono text-loss">Row {item.line}:</span> {item.problems.join(' · ')}
                        </li>
                      ))}
                    </ul>
                    {analysis.errors.length > 20 && (
                      <p className="mt-2 text-xs text-muted-foreground">and {analysis.errors.length - 20} more rows with errors.</p>
                    )}
                  </div>
                )}

                {analysis.valid.length > 0 && (
                  <div className="overflow-x-auto">
                    <p className="mb-2 text-sm font-medium">Sample of the data to be imported</p>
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
                            <td className="py-2 pr-4 font-mono">{format(new Date(trade.date), 'MMM dd, yyyy HH:mm')}</td>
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
                    Import {analysis.valid.length} {analysis.valid.length === 1 ? 'trade' : 'trades'}
                  </Button>
                  <span className="text-xs text-muted-foreground">Rows with errors and duplicates are not imported.</span>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </>
  );
}