// Helpers kecil untuk angka, tanggal, dan label hitung mundur.

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const parseNumber = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string') return 0;
  const cleaned = value.replace(/[^0-9.,-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
};

const groupThousands = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const formatRupiah = (value) => {
  const num = parseNumber(value);
  const rounded = Math.round(Math.abs(num));
  return `${num < 0 ? '-' : ''}Rp${groupThousands(String(rounded))}`;
};

export const parseDate = (input) => {
  if (!input) return null;
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input;
  if (typeof input === 'object' && typeof input.toDate === 'function') {
    const converted = input.toDate();
    return Number.isNaN(converted.getTime()) ? null : converted;
  }
  if (typeof input === 'number') {
    const fromNumber = new Date(input);
    return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
  }
  const text = String(input).trim();
  if (!text) return null;
  const match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const formatDateID = (input) => {
  const date = parseDate(input);
  if (!date) return 'Tanpa tanggal';
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
};

export const toMillis = (value) => {
  if (!value) return 0;
  if (typeof value === 'object' && typeof value.toMillis === 'function') return value.toMillis();
  const date = parseDate(value);
  return date ? date.getTime() : 0;
};

// Batas edit hadiah: 1 jam setelah item dibuat.
export const ITEM_EDIT_WINDOW_MS = 60 * 60 * 1000;

export const itemEditRemainingMs = (item) => {
  const created = toMillis(item && item.createdAt);
  if (!created) return 0;
  return created + ITEM_EDIT_WINDOW_MS - Date.now();
};

export const isItemEditable = (item) => itemEditRemainingMs(item) > 0;

export const daysUntil = (input) => {
  const date = parseDate(input);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
};

export const countdownLabel = (input) => {
  const days = daysUntil(input);
  if (days === null) return 'Tanpa tanggal';
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  if (days > 1) return `${days} hari lagi`;
  if (days === -1) return 'Kemarin';
  return `${Math.abs(days)} hari lalu`;
};
