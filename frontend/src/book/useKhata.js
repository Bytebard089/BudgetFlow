import { useCallback, useRef, useState } from 'react';
import api from '../utils/api';
import { lastDay, monthOf, today } from '../utils/format';

const BATCH = 500;

const fetchMonth = async (key) => {
  const entries = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const data = await api.getTransactions({
      startDate: `${key}-01`,
      endDate: `${lastDay(key)}T23:59:59.999Z`,
      sortBy: 'date',
      sortOrder: 'asc',
      limit: BATCH,
      page
    });
    entries.push(...data.transactions);
    pages = data.totalPages;
  }
  return entries;
};

const byDate = (a, b) => a.date.localeCompare(b.date) || a.id - b.id;

// Months already opened are kept, so turning back to one is instant.
export const useKhata = () => {
  const [months, setMonths] = useState({});
  const [range, setRange] = useState(null);
  const opened = useRef(new Set());

  const openMonth = useCallback(async (key) => {
    if (opened.current.has(key)) return;
    const entries = await fetchMonth(key);
    opened.current.add(key);
    setMonths((all) => ({ ...all, [key]: entries }));
  }, []);

  const openRange = useCallback(async () => {
    const [oldest, newest] = await Promise.all(
      ['asc', 'desc'].map((sortOrder) => api.getTransactions({ limit: 1, sortBy: 'date', sortOrder }))
    );
    const now = today().slice(0, 7);
    const ends = [now, ...[oldest, newest].flatMap((d) => d.transactions.map(monthOf))].sort();
    setRange({ first: ends[0], last: ends[ends.length - 1] });
  }, []);

  // Takes the entry off whichever page it was on and puts it on the page it belongs to now.
  const place = useCallback((entry) => {
    const key = monthOf(entry);
    setMonths((all) => {
      const next = {};
      for (const k in all) next[k] = all[k].filter((e) => (e.key || e.id) !== (entry.key || entry.id));
      if (next[key]) next[key] = [...next[key], entry].sort(byDate);
      return next;
    });
    setRange((r) => r && { first: key < r.first ? key : r.first, last: key > r.last ? key : r.last });
  }, []);

  return { months, range, openMonth, openRange, place };
};
