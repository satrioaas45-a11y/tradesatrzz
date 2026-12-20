import { mistakeTypes } from '@/data/mistakeTypes';
import { contractSizes } from '@/utils/tradeRules';

export const MAX_ROWS = 2000;

export const importFields = [
  { key: 'date', label: 'Entry date', required: true, aliases: ['date', 'entrydate', 'opentime', 'opendate', 'time', 'datetime', 'tanggal', 'tanggalentry'] },
  { key: 'exitDate', label: 'Exit date', aliases: ['exitdate', 'closetime', 'closedate', 'exittime', 'tanggalexit'] },
  { key: 'symbol', label: 'Symbol', required: true, aliases: ['symbol', 'instrument', 'pair', 'ticker', 'item', 'simbol'] },
  { key: 'direction', label: 'Direction (Long/Short or Buy/Sell)', required: true, aliases: ['direction', 'type', 'side', 'action', 'arah'] },
  { key: 'entry', label: 'Entry price', required: true, aliases: ['entry', 'entryprice', 'openprice', 'price', 'hargaentry'] },
  { key: 'exit', label: 'Exit price', required: true, aliases: ['exit', 'exitprice', 'closeprice', 'hargaexit'] },
  { key: 'quantity', label: 'Quantity (lots / units)', required: true, aliases: ['quantity', 'qty', 'lots', 'lot', 'volume', 'size', 'jumlah'] },
  { key: 'stopLoss', label: 'Stop Loss', aliases: ['stoploss', 'sl'] },
  { key: 'takeProfit', label: 'Take Profit', aliases: ['takeprofit', 'tp'] },
  { key: 'fees', label: 'Fees / commission', aliases: ['fees', 'fee', 'commission', 'komisi'] },
  { key: 'netPnl', label: 'Net P&L (fees already deducted)', aliases: ['netpl', 'netpnl', 'netprofit'] },
  { key: 'strategy', label: 'Strategy', aliases: ['strategy', 'setup', 'strategi'] },
  { key: 'tags', label: 'Tags', aliases: ['tags', 'tag', 'label'] },
  { key: 'mistakes', label: 'Mistakes', aliases: ['mistakes', 'mistake', 'kesalahan'] },
  { key: 'notes', label: 'Notes', aliases: ['notes', 'note', 'comment', 'catatan'] },
];

export const templateCsv = [
  'Date,Exit Date,Symbol,Direction,Entry,Exit,Stop Loss,Take Profit,Quantity,Fees,Net P&L,Strategy,Tags,Notes',
  '2026-12-01 09:30,2026-12-01 11:00,XAUUSD,Long,2650.50,2658.00,2645.00,2665.00,0.1,3.50,71.50,Breakout,Gold,Sample trade',
].join('\r\n');

const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// Guesses the file column for each field. A column is only used once.
export function autoMapColumns(headers) {
  const names = headers.map(normalize);
  const used = new Set();
  const mapping = {};

  importFields.forEach((field) => {
    const index = names.findIndex((name, position) => !used.has(position) && field.aliases.includes(name));
    mapping[field.key] = index;
    if (index >= 0) used.add(index);
  });
  return mapping;
}

export function parseNumber(text, decimalComma = false) {
  let value = String(text ?? '').trim().replace(/[\s$€£]/g, '').replace(/^\((.*)\)$/, '-$1');
  if (value === '') return NaN;

  const hasComma = value.includes(',');
  const hasDot = value.includes('.');
  if (hasComma && hasDot) {
    value = value.lastIndexOf(',') > value.lastIndexOf('.') ? value.replace(/\./g, '').replace(',', '.') : value.replace(/,/g, '');
  } else if (hasComma) {
    const isThousands = !decimalComma && /^-?\d{1,3}(,\d{3})+$/.test(value);
    value = isThousands ? value.replace(/,/g, '') : value.replace(',', '.');
  } else if ((value.match(/\./g) ?? []).length > 1) {
    value = value.replace(/\./g, '');
  }
  return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : NaN;
}

// Recognized formats: 2026-12-04 12:51, 2026.12.04 12:51:30, 04/12/2026 12:51 (day/month/year), and ISO with a time zone.
export function parseDate(text) {
  const value = String(text ?? '').trim();
  if (!value) return null;

  if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  let year, month, day, rest;
  let match = value.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (match) {
    [, year, month, day, ...rest] = match;
  } else {
    match = value.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!match) return null;
    [, day, month, year, ...rest] = match;
  }

  const [hour = 0, minute = 0, second = 0] = rest.map((item) => Number(item ?? 0));
  const date = new Date(Number(year), Number(month) - 1, Number(day), hour, minute, second);
  const valid = date.getMonth() === Number(month) - 1 && date.getDate() === Number(day) && hour < 24 && minute < 60;
  return valid ? date : null;
}

const parseDirection = (text) => {
  const value = text.toLowerCase();
  if (['long', 'buy', 'b', 'beli'].includes(value)) return 'Long';
  if (['short', 'sell', 's', 'jual'].includes(value)) return 'Short';
  return null;
};

const tradeKey = (time, symbol, direction, entry, exit, quantity) => [time, symbol, direction, entry, exit, quantity].join('|');

export function buildTradesFromRows(rows, mapping, existingTrades, { decimalComma = false } = {}) {
  const seen = new Set(
    existingTrades.map((trade) => tradeKey(new Date(trade.date).getTime(), trade.symbol, trade.direction, trade.entry, trade.exit, trade.quantity)),
  );
  const valid = [];
  const errors = [];
  let duplicates = 0;
  let estimated = 0;

  rows.forEach((row, index) => {
    // The apostrophe in front of formulas (added by exports) is removed again
    const get = (key) => (mapping[key] >= 0 ? (row[mapping[key]] ?? '').trim().replace(/^'(?=[=+\-@])/, '') : '');
    const number = (key) => parseNumber(get(key), decimalComma);
    const problems = [];

    const date = parseDate(get('date'));
    if (!date) problems.push(`Entry date "${get('date')}" is not valid`);
    const exitDate = get('exitDate') ? parseDate(get('exitDate')) : date;
    if (!exitDate) problems.push(`Exit date "${get('exitDate')}" is not valid`);
    if (date && exitDate && exitDate < date) problems.push('Exit date is before the entry date');

    const symbol = get('symbol').toUpperCase().replace(/[^A-Z]/g, '');
    if (!contractSizes[symbol]) problems.push(`Symbol "${get('symbol')}" is not supported yet`);

    const direction = parseDirection(get('direction'));
    if (!direction) problems.push(`Direction "${get('direction')}" is not recognized`);

    const required = {};
    [['entry', 'Entry price'], ['exit', 'Exit price'], ['quantity', 'Quantity']].forEach(([key, label]) => {
      required[key] = number(key);
      if (!(required[key] > 0)) problems.push(`${label} "${get(key)}" must be a number greater than 0`);
    });

    // Empty or 0 counts as not filled in (MetaTrader writes 0.00 when there is no SL/TP)
    const optionalPrice = (key, label) => {
      if (!get(key)) return null;
      const value = number(key);
      if (Number.isNaN(value) || value < 0) problems.push(`${label} "${get(key)}" is not valid`);
      return value > 0 ? value : null;
    };
    const stopLoss = optionalPrice('stopLoss', 'Stop Loss');
    const takeProfit = optionalPrice('takeProfit', 'Take Profit');

    let fees = 0;
    if (get('fees')) {
      fees = number('fees');
      if (Number.isNaN(fees)) problems.push(`Fees "${get('fees')}" is not valid`);
      fees = Math.abs(fees); // brokers often report commissions as negative numbers
    }

    let fileNet = null;
    if (get('netPnl')) {
      fileNet = number('netPnl');
      if (Number.isNaN(fileNet)) problems.push(`Net P&L "${get('netPnl')}" is not valid`);
    }

    if (problems.length === 0) {
      const side = direction === 'Long' ? 1 : -1;
      const { entry, exit, quantity } = required;
      const decimals = entry < 10 ? 5 : 2;
      const round = (value) => Number(value.toFixed(decimals));

      if (stopLoss !== null && (entry - stopLoss) * side <= 0) problems.push('Stop Loss does not match the trade direction');
      if (takeProfit !== null && (takeProfit - entry) * side <= 0) problems.push('Take Profit does not match the trade direction');

      if (problems.length === 0) {
        const isEstimated = stopLoss === null || takeProfit === null;
        const finalStopLoss = stopLoss ?? round(entry * (1 - side * 0.01));
        const finalTakeProfit = takeProfit ?? round(entry * (1 + side * 0.02));

        const size = quantity * contractSizes[symbol];
        const netPnl = Number((fileNet ?? (exit - entry) * side * size - fees).toFixed(2));
        const grossPnl = Number((netPnl + fees).toFixed(2));
        const risk = Math.abs(entry - finalStopLoss) * size;

        const key = tradeKey(date.getTime(), symbol, direction, entry, exit, quantity);
        if (seen.has(key)) {
          duplicates += 1;
          return;
        }
        seen.add(key);
        if (isEstimated) estimated += 1;

        const tags = new Set(get('tags').split(/[;,|]/).map((tag) => tag.trim()).filter(Boolean));
        tags.add('Imported');
        if (isEstimated) tags.add('SL/TP estimated');

        valid.push({
          date: date.toISOString(),
          exitDate: exitDate.toISOString(),
          symbol,
          direction,
          entry,
          exit,
          stopLoss: finalStopLoss,
          takeProfit: finalTakeProfit,
          quantity,
          grossPnl,
          fees,
          netPnl,
          rMultiple: Number((netPnl / risk).toFixed(2)),
          strategy: get('strategy') || 'Imported',
          tags: [...tags],
          mistakes: get('mistakes').split(/[;,|]/).map((item) => item.trim()).filter((item) => mistakeTypes.includes(item)),
          notes: get('notes'),
        });
        return;
      }
    }
    errors.push({ line: index + 1, problems });
  });

  return { valid, errors, duplicates, estimated };
}