import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { monthName, monthOf, today, total } from '../utils/format';
import Balance from './Balance';
import Cover from './Cover';
import EntryBar, { written } from './EntryBar';
import Page, { PER_SPREAD } from './Pages';
import { still } from './still';
import { useKhata } from './useKhata';

const TABS = [
  { view: 'month', to: '/dashboard', label: 'This month' },
  { view: 'all', to: '/transactions', label: 'All entries' },
  { view: 'usual', to: '/forecast', label: 'Usual month' }
];
const place = (spread) => TABS.findIndex((t) => t.view === spread.view);
const goesBack = (from, to) => (from.view === to.view ? to.month < from.month : place(to) < place(from));

const fetchList = async (query) => {
  const [sortBy, sortOrder] = query.sort.split('-');
  const { search, type, category, page } = query;
  const data = await api.getTransactions({
    page, limit: PER_SPREAD, sortBy, sortOrder,
    ...(search.trim() && { search: search.trim() }),
    ...(type && { type }),
    ...(category && { category })
  });
  return { entries: data.transactions, total: data.total, pages: data.totalPages, query };
};

const focusOn = (selector) => requestAnimationFrame(() => document.querySelector(`.spread ${selector}`)?.focus({ preventScroll: true }));

const Ledger = () => {
  const { user, logout } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const editId = useMatch('/edit-entry/:id')?.params.id;
  const { months, range, openMonth, openRange, place: placeEntry } = useKhata();

  const [spread, setSpread] = useState(null); // the two pages lying open
  const [turn, setTurn] = useState(null); // { from, to, back } while a page is in the air
  const [query, setQuery] = useState({ search: '', type: '', category: '', sort: 'date-desc', page: 1 });
  const [editing, setEditing] = useState(null);
  const [fresh, setFresh] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const lastMonth = useRef(today().slice(0, 7));
  const asked = useRef(0);
  const typing = useRef();
  const working = useRef(new Set());

  const view = TABS.find((t) => t.to === pathname)?.view || 'month';
  const wanted = new URLSearchParams(search).get('m');
  if (view === 'month') lastMonth.current = /^\d{4}-(0[1-9]|1[0-2])$/.test(wanted) ? wanted : today().slice(0, 7);
  const month = lastMonth.current;

  const show = useCallback((from, to, back) => {
    setError('');
    if (still()) return setSpread(to);
    setTurn({ from, to, back });
  }, []);

  // Everything the next pages need is fetched first, so a page never turns onto a blank one.
  useEffect(() => {
    if (turn || (spread?.view === view && spread.month === month)) return;
    let current = true;
    const next = { view, month };
    Promise.all([
      openMonth(month),
      range || openRange(),
      view === 'all' && fetchList(query).then((list) => { next.list = list; }),
      view === 'usual' && api.getSMAForecast().then((forecast) => { next.forecast = forecast; })
    ]).then(
      () => current && show(spread, next, spread && goesBack(spread, next)),
      (e) => current && setError(e.message)
    );
    return () => { current = false; };
  }, [view, month, turn, spread, attempt]);

  useEffect(() => {
    if (!turn) return;
    const timer = setTimeout(land, 1300); // in case the animation never reports its end
    return () => clearTimeout(timer);
  }, [turn]);

  useEffect(() => {
    if (spread || turn || error) return;
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => { clearTimeout(timer); setSlow(false); };
  }, [spread, turn, error]);

  useEffect(() => {
    document.title = `${view === 'month' ? monthName(month) : TABS.find((t) => t.view === view).label} | BudgetFlow`;
  }, [view, month]);

  useEffect(() => {
    if (!editId) return;
    api.getTransaction(editId).then(
      (entry) => {
        navigate(`/dashboard?m=${monthOf(entry)}`, { replace: true });
        setEditing(entry);
      },
      () => {
        navigate('/transactions', { replace: true });
        setMessage('That entry is no longer in the khata.');
      }
    );
  }, [editId]);

  useEffect(() => {
    if (fresh && spread && !turn) document.querySelector(`.spread [data-id="${fresh}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [fresh, spread, turn]);

  function land() {
    setSpread(turn.to);
    setTurn(null);
  }

  const patchList = (change) => {
    const apply = (s) => (s?.list ? { ...s, list: change(s.list) } : s);
    setSpread(apply);
    setTurn((t) => t && { ...t, to: apply(t.to) });
  };

  const replaceEntry = (entry) => {
    const same = (e) => (e.key || e.id) === (entry.key || entry.id);
    placeEntry(entry);
    patchList((list) => ({ ...list, entries: list.entries.map((e) => (same(e) ? entry : e)) }));
  };

  const openList = async (next, onReady) => {
    const ticket = ++asked.current;
    setQuery(next);
    try {
      const list = await fetchList(next);
      if (ticket === asked.current) onReady(list);
    } catch (e) {
      if (ticket === asked.current) setMessage(e.message);
    }
  };

  const find = (next) => {
    clearTimeout(typing.current);
    setQuery(next);
    typing.current = setTimeout(() => openList(next, (list) => patchList(() => list)), next.search === query.search ? 0 : 250);
  };

  const turnList = (next) => {
    const by = next.page - spread.list.query.page;
    openList(next, (list) => {
      show(spread, { ...spread, list }, by < 0);
      setTimeout(() => focusOn(`[data-pager="${by}"]:enabled`), still() ? 0 : 1050);
    });
  };

  const edit = (entry) => {
    setEditing(entry);
    setMessage(`Editing ${entry.description}. Change anything here, then save.`);
  };

  const cancel = () => {
    const { id } = editing;
    setEditing(null);
    setMessage('Nothing changed.');
    focusOn(`[data-edit="${id}"]`);
  };

  const save = async (values) => {
    try {
      const { transaction } = editing ? await api.updateTransaction(editing.id, values) : await api.addTransaction(values);
      const entry = editing ? { ...transaction, key: editing.key } : transaction;
      replaceEntry(entry);
      setFresh(entry.id);
      setMessage(written(editing ? 'Saved' : 'Written', entry));
      if (editing) focusOn(`[data-edit="${entry.id}"]`);
      setEditing(null);
      const to = monthOf(entry);
      if (view !== 'all' || !editing) {
        if (view !== 'month' || to !== month) navigate(to === today().slice(0, 7) ? '/dashboard' : `/dashboard?m=${to}`);
      }
      return true;
    } catch (e) {
      setMessage(`Not saved. ${e.message}`);
      return false;
    }
  };

  // Crossing out deletes the entry straight away. The line stays on the page, and Put back writes it again.
  const toggle = async (entry) => {
    const key = entry.key || entry.id;
    if (working.current.has(key)) return;
    working.current.add(key);
    if (editing?.id === entry.id) setEditing(null);
    replaceEntry({ ...entry, key, crossed: !entry.crossed });
    setMessage(entry.crossed ? `Put back: ${entry.description}.` : `Crossed out: ${entry.description}. Put back undoes it until you leave or reload the page.`);
    try {
      if (entry.crossed) {
        const { type, amount, description, category, date } = entry;
        const { transaction } = await api.addTransaction({ type, amount, description, category, date });
        replaceEntry({ ...transaction, key });
      } else {
        await api.deleteTransaction(entry.id);
      }
    } catch (e) {
      replaceEntry({ ...entry, key });
      setMessage(`${entry.crossed ? 'Not put back' : 'Not crossed out'}. ${e.message}`);
    } finally {
      working.current.delete(key);
    }
  };

  const book = { months, range, editing, fresh, query, edit, toggle, find, turnList };
  const left = turn ? (turn.back ? turn.to : turn.from) : spread;
  const right = turn ? (turn.back ? turn.from : turn.to) : spread;
  const open = Boolean(spread || turn);
  const entries = months[(turn?.to || spread)?.month] || [];
  const balance = total(entries, 'Income') - total(entries, 'Expense');
  const balanceMonth = (turn?.to || spread)?.month;

  return (
    <div className={`khata ${open ? 'open' : 'closed'}`}>
      <header className="top">
        <h1 className="brand">BudgetFlow</h1>
        <button type="button" className="sign-out" onClick={logout}>Sign out</button>
        {open && <Balance className="on-phone" value={balance} month={balanceMonth} />}
      </header>

      {open && (
        <nav className="tabs" aria-label="Sections">
          {TABS.map((t) => <Link key={t.view} to={t.to} aria-current={view === t.view ? 'page' : undefined}>{t.label}</Link>)}
        </nav>
      )}

      {open ? (
        <main>
          {error && <p role="alert" className="load-error">{error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>}
          <div className="spread">
            <section tabIndex={0} className="page left" aria-label="Left page">{left && <Page side="left" spread={left} book={book} />}</section>
            <section tabIndex={0} className="page right" aria-label="Right page">{right && <Page side="right" spread={right} book={book} />}</section>
            {turn?.from && (
              <div className="flip" aria-hidden="true" inert="">
                <div className={`leaf ${turn.back ? 'back' : 'forward'}`} onAnimationEnd={(e) => e.target === e.currentTarget && land()}>
                  <div className={`page ${turn.back ? 'left' : 'right'}`}><Page side={turn.back ? 'left' : 'right'} spread={turn.from} book={book} /></div>
                  <div className={`page ${turn.back ? 'right' : 'left'}`}><Page side={turn.back ? 'right' : 'left'} spread={turn.to} book={book} /></div>
                </div>
              </div>
            )}
          </div>
          <Balance className="on-desk" value={balance} month={balanceMonth} />
          <EntryBar editing={editing} message={message} say={setMessage} onSave={save} onCancel={cancel} />
        </main>
      ) : (
        <main className="left-half">
          {error ? (
            <div role="alert">
              <p className="mb-6 max-w-[30ch] text-2xl font-semibold">{error}</p>
              <button type="button" className="open-button" onClick={() => { setError(''); setAttempt(attempt + 1); }}>Try again</button>
            </div>
          ) : (
            <p role="status" className="max-w-[30ch] text-2xl font-semibold">Opening your khata…{slow && ' The server was asleep and is starting. This can take a minute.'}</p>
          )}
        </main>
      )}

      {!open && <div className="cover" aria-hidden="true"><Cover name={user.name} /></div>}
      {turn && !turn.from && (
        <div className="flip opening" aria-hidden="true" inert="">
          <div className="leaf forward" onAnimationEnd={(e) => e.target === e.currentTarget && land()}>
            <div className="cover"><Cover name={user.name} /></div>
            <div className="inside" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Ledger;
