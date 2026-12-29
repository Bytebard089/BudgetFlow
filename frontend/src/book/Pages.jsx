import React from 'react';
import { Link } from 'react-router-dom';
import { EXPENSE, INCOME } from '../utils/entry';
import { addMonths, monthName, rupees, total } from '../utils/format';
import Row from './Row';
import Scribble from './Scribble';

const Rows = ({ entries, ...rest }) => (
  <ul>{entries.map((e) => <Row key={e.key || e.id} entry={e} {...rest} />)}</ul>
);

const Total = ({ label, value }) => <p className="total"><span>{label}</span><span>{rupees(value)}</span></p>;

const Heading = ({ children, hindi }) => <h2>{children}{hindi && <span lang="hi">{hindi}</span>}</h2>;

const byCategory = (entries) =>
  EXPENSE.map((c) => [c, total(entries.filter((e) => (EXPENSE.includes(e.category) ? e.category : 'Other') === c), 'Expense')])
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1]);

const Where = ({ entries, limit }) => {
  const groups = byCategory(entries).slice(0, limit);
  return <ul>{groups.map(([name, value]) => <Scribble key={name} label={name} value={value} most={groups[0][1]} />)}</ul>;
};

// Three months at a time, with the open one in the middle when there are pages on both sides.
const Months = ({ month, range }) => {
  const from = [addMonths(month, -1), addMonths(range.last, -2)].sort()[0];
  const keys = [0, 1, 2].map((n) => addMonths(from, n)).filter((k) => k >= range.first && k <= range.last);
  return (
    <nav className="months" aria-label="Months">
      {keys.map((k) => <Link key={k} to={`/dashboard?m=${k}`} aria-current={k === month ? 'page' : undefined}>{monthName(k)}</Link>)}
    </nav>
  );
};

const MonthLeft = ({ spread, book }) => {
  const entries = book.months[spread.month] || [];
  const spent = entries.some((e) => e.type === 'Expense' && !e.crossed);
  return (
    <>
      <Months month={spread.month} range={book.range} />
      <Heading hindi="जमा">Came in</Heading>
      <Rows entries={entries.filter((e) => e.type === 'Income')} book={book} />
      {!entries.length && <p className="empty">Nothing written in {monthName(spread.month)} yet. Type something like “chai 60” in the line below and press Write.</p>}
      {spent && <><h3>Most of it went on</h3><Where entries={entries} limit={5} /></>}
      <Total label="Total in" value={total(entries, 'Income')} />
    </>
  );
};

const MonthRight = ({ spread, book }) => {
  const entries = book.months[spread.month] || [];
  return (
    <>
      <Heading hindi="नाम">Went out</Heading>
      <Rows entries={entries.filter((e) => e.type === 'Expense')} book={book} />
      <Total label="Total out" value={total(entries, 'Expense')} />
    </>
  );
};

export const PER_SPREAD = 20;

const SORTS = { 'date-desc': 'Newest first', 'date-asc': 'Oldest first', 'amount-desc': 'Largest first', 'amount-asc': 'Smallest first' };

const AllLeft = ({ spread, book }) => {
  const { entries, query } = spread.list;
  const half = entries.slice(0, PER_SPREAD / 2);
  const set = (change) => book.find({ ...book.query, ...change, page: 1 });
  const filtered = query.search || query.type || query.category;
  return (
    <>
      <Heading>All entries</Heading>
      <div className="tools">
        <input type="search" placeholder="Find rent, chai, movie…" aria-label="Search entries by name" value={book.query.search} onChange={(e) => set({ search: e.target.value })} />
        <div role="group" aria-label="Money in or out">
          {[['', 'All'], ['Income', 'In'], ['Expense', 'Out']].map(([value, label]) => (
            <button key={label} type="button" aria-pressed={book.query.type === value} onClick={() => set({ type: value })}>{label}</button>
          ))}
        </div>
        <select aria-label="Category" value={book.query.category} onChange={(e) => set({ category: e.target.value })}>
          <option value="">Every category</option>
          {[...new Set([...EXPENSE, ...INCOME])].filter((c) => c !== 'Other').concat('Other').map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Order" value={book.query.sort} onChange={(e) => set({ sort: e.target.value })}>
          {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <Rows entries={half} withMonth book={book} />
      {!half.length && <p className="empty">{filtered ? 'Nothing in the khata matches that.' : 'Nothing written yet. Type something like “chai 60” in the line below and press Write.'}</p>}
    </>
  );
};

const AllRight = ({ spread, book }) => {
  const { entries, total: count, pages, query } = spread.list;
  const turn = (by) => book.turnList({ ...query, page: query.page + by });
  return (
    <>
      <Rows entries={entries.slice(PER_SPREAD / 2)} withMonth book={book} />
      {count > 0 && (
        <div className="pager">
          <button type="button" data-pager="-1" disabled={query.page <= 1} onClick={() => turn(-1)}>← Back</button>
          <span>{count} {count === 1 ? 'entry' : 'entries'}{pages > 1 && `, page ${query.page} of ${pages}`}</span>
          <button type="button" data-pager="1" disabled={query.page >= pages} onClick={() => turn(1)}>Next →</button>
        </div>
      )}
    </>
  );
};

const COUNTED = ['', 'So far this is only one month. It becomes an average once there are more.', 'The average of your last two months.', 'The average of your last three months.'];

const UsualLeft = ({ spread }) => {
  const { sma, months = [], balance } = spread.forecast;
  const most = Math.max(...months.map((m) => m.total));
  return (
    <>
      <Heading>A usual month</Heading>
      {sma > 0 ? (
        <>
          <p>You spend about this much:</p>
          <p className="big">{rupees(Math.round(sma))}</p>
          <p className="mb-5">{COUNTED[months.length]}</p>
          <ul>{months.map((m) => <Scribble key={m.month} label={monthName(m.month)} value={m.total} most={most} />)}</ul>
        </>
      ) : <p className="empty">Nothing spent in the last three months, so there is no average yet.</p>}
      {balance !== undefined && <Total label={balance < 0 ? 'Overspent, all months' : 'Left, all months'} value={Math.abs(balance)} />}
    </>
  );
};

const UsualRight = ({ spread, book }) => {
  const entries = book.months[spread.month] || [];
  const out = total(entries, 'Expense');
  return (
    <>
      <Heading>Where {monthName(spread.month)} went</Heading>
      {out > 0 ? <Where entries={entries} /> : <p className="empty">Nothing spent in {monthName(spread.month)}.</p>}
      <Total label="Total out" value={out} />
    </>
  );
};

const PAGES = { month: [MonthLeft, MonthRight], all: [AllLeft, AllRight], usual: [UsualLeft, UsualRight] };

const Page = ({ side, spread, book }) => {
  const Side = PAGES[spread.view][side === 'left' ? 0 : 1];
  return <Side spread={spread} book={book} />;
};

export default Page;
