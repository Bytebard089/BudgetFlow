import React, { useLayoutEffect, useRef, useState } from 'react';
import { EXPENSE, INCOME, guessCategory, readLine } from '../utils/entry';
import { dayOf, rupees, today } from '../utils/format';

const blank = () => ({ line: '', type: 'Expense', category: 'Other', picked: false, date: today() });

const plain = (amount) => String(Math.round(amount * 100) / 100);

const EntryBar = ({ editing, message, say, onSave, onCancel }) => {
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const line = useRef(null);
  const { type, category, date } = form;

  useLayoutEffect(() => {
    if (!editing) return setForm(blank());
    setForm({
      line: `${editing.description} ${plain(editing.amount)}`,
      type: editing.type,
      category: editing.category || 'Other',
      picked: true,
      date: dayOf(editing)
    });
    line.current.focus({ preventScroll: true });
  }, [editing]);

  const write = (e) => {
    const text = e.target.value;
    say('');
    setForm((f) => ({ ...f, line: text, category: f.picked ? f.category : guessCategory(text, f.type) }));
  };

  const setType = (next) =>
    setForm((f) => (f.type === next ? f : { ...f, type: next, picked: false, category: guessCategory(f.line, next) }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const { error, description, amount } = readLine(form.line);
    if (error) {
      say(error);
      return line.current.focus();
    }
    if (!/^(19|20|21)\d\d-/.test(date)) return say('Pick the day it happened.');
    setBusy(true);
    const saved = await onSave({ type, amount, description, category, date });
    setBusy(false);
    if (saved && !editing) {
      setForm(blank());
      line.current?.focus({ preventScroll: true });
    }
  };

  // An older entry can carry a category this list no longer has.
  const options = type === 'Income' ? INCOME : EXPENSE;
  return (
    <form className={`bar ${editing ? 'saving' : ''}`} onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && editing && onCancel()} noValidate>
      <div className="kind" role="group" aria-label="Money out or in">
        <button type="button" aria-pressed={type === 'Expense'} onClick={() => setType('Expense')}>Spent</button>
        <button type="button" aria-pressed={type === 'Income'} onClick={() => setType('Income')}>Got</button>
      </div>
      <input ref={line} className="line" placeholder="chai 60" aria-label="What was it and how much" autoComplete="off" maxLength={120} value={form.line} onChange={write} />
      <select aria-label="Category" value={category} onChange={({ target }) => setForm((f) => ({ ...f, category: target.value, picked: true }))}>
        {(options.includes(category) ? options : [...options, category]).map((c) => <option key={c}>{c}</option>)}
      </select>
      <input type="date" aria-label="Date" value={date} onChange={({ target }) => setForm((f) => ({ ...f, date: target.value }))} />
      <button className="go" aria-disabled={busy}>{editing ? 'Save' : 'Write'}</button>
      <p className="said" role="status">{message}</p>
      {editing && <button type="button" className="cancel" onClick={onCancel}>Cancel</button>}
    </form>
  );
};

export const written = (verb, { description, amount, category }) => `${verb}: ${description}, ${rupees(amount)}${category ? ` under ${category}` : ''}.`;

export default EntryBar;
