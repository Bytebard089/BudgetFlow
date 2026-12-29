import React from 'react';
import { dayOf, monthOf, rupees, shortMonth } from '../utils/format';

const Pen = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M4 20l1.4-5L15.6 4.6a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L9 18.6z" fill="#ffc53d" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M4 20l1.4-5L9 18.6z" fill="currentColor" />
  </svg>
);

const Row = ({ entry, withMonth, book }) => {
  const { description, category, crossed, amount, type } = entry;
  const small = category !== description && category;
  const day = Number(dayOf(entry).slice(8));
  const classes = ['row', withMonth && 'dated', crossed && 'crossed', book.fresh === entry.id && 'fresh', book.editing?.id === entry.id && 'editing'];
  const cross = crossed ? 'Put back' : 'Cross out';

  return (
    <li className={classes.filter(Boolean).join(' ')} data-id={entry.id} onClick={(e) => !crossed && !e.target.closest('button') && book.edit(entry)}>
      <span className="day">{withMonth ? `${day} ${shortMonth(monthOf(entry))}` : day}</span>
      <span className="what" title={description}>{description}{small && <small>{small}</small>}</span>
      <b>{withMonth && (type === 'Income' ? '+' : '−')}{rupees(amount)}</b>
      <button type="button" className="pen" data-edit={entry.id} aria-label={`Edit ${description}`} onClick={() => book.edit(entry)}><Pen /></button>
      <button type="button" className="cross" aria-label={`${cross} ${description}`} onClick={() => book.toggle(entry)}>{cross}</button>
    </li>
  );
};

export default Row;
