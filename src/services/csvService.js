// Nilai teks yang diawali = + - @ bisa dijalankan sebagai rumus oleh Excel, jadi diberi tanda '
const guard = (value) => (/^[=+\-@\t\r]/.test(value) ? `'${value}` : value);

function escapeCell(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const columns = [
  { header: 'ID', value: (trade) => trade.id, text: true },
  { header: 'Date', value: (trade) => trade.date, text: true },
  { header: 'Exit Date', value: (trade) => trade.exitDate, text: true },
  { header: 'Symbol', value: (trade) => trade.symbol, text: true },
  { header: 'Direction', value: (trade) => trade.direction, text: true },
  { header: 'Entry', value: (trade) => trade.entry },
  { header: 'Exit', value: (trade) => trade.exit },
  { header: 'Stop Loss', value: (trade) => trade.stopLoss },
  { header: 'Take Profit', value: (trade) => trade.takeProfit },
  { header: 'Quantity', value: (trade) => trade.quantity },
  { header: 'Gross P&L', value: (trade) => trade.grossPnl },
  { header: 'Fees', value: (trade) => trade.fees },
  { header: 'Net P&L', value: (trade) => trade.netPnl },
  { header: 'R-Multiple', value: (trade) => trade.rMultiple },
  { header: 'Strategy', value: (trade) => trade.strategy, text: true },
  { header: 'Tags', value: (trade) => (trade.tags ?? []).join(';'), text: true },
  { header: 'Mistakes', value: (trade) => (trade.mistakes ?? []).join(';'), text: true },
  { header: 'Notes', value: (trade) => trade.notes, text: true },
];

export function tradesToCsv(trades) {
  const header = columns.map((column) => column.header).join(',');
  const rows = trades.map((trade) =>
    columns
      .map((column) => {
        const value = column.value(trade);
        return escapeCell(column.text ? guard(String(value ?? '')) : value);
      })
      .join(','),
  );
  return [header, ...rows].join('\r\n');
}

export function downloadFile(filename, content, type = 'text/csv;charset=utf-8') {
  // \uFEFF membuat Excel membaca huruf dengan benar
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}




// Membaca teks CSV. Pemisah (koma, titik koma, atau tab) dikenali dari baris pertama.
export function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, '');
  const firstLine = source.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = [',', ';', '\t']
    .map((char) => ({ char, count: firstLine.split(char).length }))
    .sort((a, b) => b.count - a.count)[0].char;

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      rows.push(row);
      row = [];
    } else {
      cell += char;
    }
  }
  row.push(cell);
  rows.push(row);

  return { rows: rows.filter((items) => items.some((item) => item.trim() !== '')), delimiter };
}