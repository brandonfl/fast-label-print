import { normalizeKey, parseDate } from './format.js';

const QTY_HEADERS = ['quantite', 'qte', 'qty', 'quantity', 'nombre', 'copies', 'exemplaires'];
const TRUE_VALUES = ['1', 'oui', 'o', 'yes', 'y', 'true', 'vrai', 'x'];

function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const counts = { '\t': 0, ';': 0, ',': 0 };
  let inQuotes = false;
  for (const char of firstLine) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && char in counts) counts[char]++;
  }
  const [best, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return count > 0 ? best : ',';
}

export function parseCSV(text) {
  const source = text.replace(/^﻿/, '');
  const delimiter = detectDelimiter(source);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field === '') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function convertValue(field, raw) {
  const value = raw.trim();
  switch (field.type) {
    case 'checkbox':
      return TRUE_VALUES.includes(normalizeKey(value));
    case 'number':
      return value === '' ? '' : Number(value.replace(',', '.'));
    case 'date':
      return parseDate(value);
    case 'select': {
      const wanted = normalizeKey(value);
      const option = field.options.find((o) => normalizeKey(o.value) === wanted || normalizeKey(o.label) === wanted);
      return option ? option.value : undefined;
    }
    case 'textarea':
      return raw.replace(/\r\n?/g, '\n').trim();
    default:
      return value;
  }
}

/** Maps CSV rows (first row = headers) to template items. Returns { items, mapped, ignored }. */
export function rowsToItems(rows, template) {
  if (rows.length < 2) return { items: [], mapped: [], ignored: rows[0] ?? [] };
  const [headers, ...dataRows] = rows;
  const columns = headers.map((header) => {
    const key = normalizeKey(header);
    if (QTY_HEADERS.includes(key)) return { header, qty: true };
    const field = template.fields.find((f) => normalizeKey(f.key) === key || normalizeKey(f.label) === key);
    return { header, field };
  });
  const items = dataRows.map((cells) => {
    const data = {};
    let qty = 1;
    columns.forEach((column, index) => {
      const raw = cells[index] ?? '';
      if (column.qty) qty = Number(raw.trim()) || 1;
      else if (column.field) {
        const value = convertValue(column.field, raw);
        if (value !== undefined) data[column.field.key] = value;
      }
    });
    return { data, qty };
  });
  return {
    items,
    mapped: columns.filter((c) => c.field).map((c) => `${c.header} → ${c.field.label}`),
    ignored: columns.filter((c) => !c.field && !c.qty).map((c) => c.header),
  };
}

function escapeCell(value, delimiter) {
  const text = String(value ?? '');
  return /["\n\r]/.test(text) || text.includes(delimiter) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function templateCSV(template, delimiter = ';') {
  const headers = [...template.fields.map((f) => f.label), 'Quantité'];
  const sample = template.fields.map((f) => {
    const value = template.sample[f.key];
    if (f.type === 'checkbox') return value ? 'oui' : 'non';
    return value ?? '';
  });
  const lines = [headers, [...sample, 1]].map((cells) => cells.map((c) => escapeCell(c, delimiter)).join(delimiter));
  return `﻿${lines.join('\r\n')}\r\n`;
}
