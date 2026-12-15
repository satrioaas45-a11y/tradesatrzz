import { useState } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import DateFilter from '@/components/dashboard/DateFilter';
import TradeForm from '@/components/forms/TradeForm';
import TradeTable from '@/components/tables/TradeTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTradeStore } from '@/store/tradeStore';
import { filterTradesByDate } from '@/utils/dateHelpers';

const PAGE_SIZE = 10;
const field = 'rounded-lg border bg-card px-3 py-2 text-sm';
const getStatus = (pnl) => (pnl > 0 ? 'Win' : pnl < 0 ? 'Loss' : 'Break-even');

export default function Trades() {
  const allTrades = useTradeStore((state) => state.trades);
  const addTrade = useTradeStore((state) => state.addTrade);
  const updateTrade = useTradeStore((state) => state.updateTrade);
  const deleteTrade = useTradeStore((state) => state.deleteTrade);
  const [search, setSearch] = useState('');
  const [symbol, setSymbol] = useState('all');
  const [result, setResult] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [sort, setSort] = useState({ key: 'date', ascending: false });
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  // null = tertutup, {} = tambah baru, berisi trade = edit
  const [editing, setEditing] = useState(null);

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const symbols = [...new Set(allTrades.map((trade) => trade.symbol))].sort();
  const query = search.trim().toLowerCase();

  const filtered = filterTradesByDate(allTrades, dateFilter, custom)
    .map((trade) => ({ ...trade, status: getStatus(trade.netPnl) }))
    .filter((trade) => symbol === 'all' || trade.symbol === symbol)
    .filter((trade) => result === 'all' || trade.status === result)
    .filter((trade) => `${trade.id} ${trade.symbol} ${trade.strategy} ${trade.direction}`.toLowerCase().includes(query))
    .sort((a, b) => {
      const order = typeof a[sort.key] === 'number' ? a[sort.key] - b[sort.key] : a[sort.key].localeCompare(b[sort.key]);
      return sort.ascending ? order : -order;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSort = (key) => {
    setSort({ key, ascending: sort.key === key ? !sort.ascending : true });
    setPage(1);
  };

  const saveTrade = (values) => {
    const dateText = values.date ? format(new Date(values.date), 'dd MMM yyyy') : '';
    if (editing.id) {
      updateTrade(editing.id, values);
      setNotice(`${editing.id} diperbarui.`);
    } else {
      addTrade(values);
      // Bersihkan filter supaya transaksi baru tidak tersembunyi
      setSearch('');
      setSymbol('all');
      setResult('all');
      setDateFilter('all');
      setPage(1);
      setNotice(`Transaksi tanggal ${dateText} tersimpan. Tabel diurutkan dari tanggal terbaru, jadi transaksi lama ada di halaman berikutnya.`);
    }
    setEditing(null);
  };

  const removeTrade = (trade) => {
    if (window.confirm(`Hapus transaksi ${trade.id}?`)) {
      deleteTrade(trade.id);
      setNotice(`${trade.id} dihapus.`);
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Trades</h1>
        <Button onClick={() => { setNotice(''); setEditing({}); }}>
          <Plus /> Tambah Transaksi
        </Button>
      </div>

      {notice && (
        <p className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-profit/30 bg-profit/10 px-3 py-2 text-sm text-profit">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Tutup pesan" className="cursor-pointer">✕</button>
        </p>
      )}

      <DateFilter filter={dateFilter} onFilterChange={change(setDateFilter)} custom={custom} onCustomChange={change(setCustom)} />

      <div className="mb-5 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => change(setSearch)(event.target.value)}
          placeholder="Cari simbol, strategi, ID..."
          aria-label="Cari transaksi"
          className={`${field} min-w-56 flex-1`}
        />
        <select value={symbol} onChange={(event) => change(setSymbol)(event.target.value)} aria-label="Filter simbol" className={field}>
          <option value="all">Semua simbol</option>
          {symbols.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={result} onChange={(event) => change(setResult)(event.target.value)} aria-label="Filter hasil" className={field}>
          <option value="all">Semua hasil</option>
          <option>Win</option>
          <option>Loss</option>
          <option>Break-even</option>
        </select>
      </div>

      <Card>
        <CardContent>
          {visible.length ? (
            <TradeTable trades={visible} sort={sort} onSort={handleSort} onEdit={setEditing} onDelete={removeTrade} />
          ) : (
            <p className="text-sm text-muted-foreground">Tidak ada transaksi yang cocok.</p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {filtered.length} transaksi · Halaman {currentPage} dari {totalPages}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                Sebelumnya
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
                Berikutnya
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? `Edit ${editing.id}` : 'Tambah Transaksi'}</DialogTitle>
            <DialogDescription>Cukup isi hasil profit atau loss. Tanggal bisa diisi kapan saja, termasuk hari-hari kemarin.</DialogDescription>
          </DialogHeader>
          {editing && (
            <TradeForm trade={editing.id ? editing : null} onSubmit={saveTrade} onCancel={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}