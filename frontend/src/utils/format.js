export const rupees = (amount) => {
  const value = Math.round(Math.abs(amount) * 100) / 100;
  const digits = Number.isInteger(value) ? 0 : 2;
  return `${amount < 0 && value ? '−' : ''}₹${value.toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};

const pad = (n) => String(n).padStart(2, '0');

// Today where the user is. toISOString() would give yesterday until 5:30 in the morning in India.
export const today = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const dayOf = (entry) => entry.date.slice(0, 10);
export const monthOf = (entry) => entry.date.slice(0, 7);

export const addMonths = (key, n) => {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1 + n, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
};

export const lastDay = (key) => {
  const [year, month] = key.split('-').map(Number);
  return `${key}-${pad(new Date(Date.UTC(year, month, 0)).getUTCDate())}`;
};

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const monthName = (key, now = today()) => {
  const [year, month] = key.split('-');
  return NAMES[month - 1] + (year === now.slice(0, 4) ? '' : ` ${year}`);
};

// "Dec", or "Dec 25" for a month in another year.
export const shortMonth = (key, now = today()) =>
  NAMES[key.slice(5) - 1].slice(0, 3) + (key.slice(0, 4) === now.slice(0, 4) ? '' : ` ${key.slice(2, 4)}`);

export const total = (entries, type) =>
  Math.round(entries.reduce((sum, e) => (e.type === type && !e.crossed ? sum + e.amount : sum), 0) * 100) / 100;
