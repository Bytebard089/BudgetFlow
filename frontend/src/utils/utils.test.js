import test from 'node:test';
import assert from 'node:assert';
import { guessCategory, readLine } from './entry.js';
import { addMonths, lastDay, monthName, rupees, shortMonth, today, total } from './format.js';

test('reads what it was and how much from one line', () => {
  assert.deepEqual(readLine('chai 60'), { description: 'Chai', amount: 60 });
  assert.deepEqual(readLine('  ₹1,250.50 new  shoes '), { description: 'New shoes', amount: 1250.5 });
  assert.deepEqual(readLine('rent rs. 14,000'), { description: 'Rent', amount: 14000 });
  assert.deepEqual(readLine('laptop 45k'), { description: 'Laptop', amount: 45000 });
  assert.deepEqual(readLine('Room 204 rent 9000'), { description: 'Room 204 rent', amount: 9000 });
});

test('a number inside a word is not an amount', () => {
  assert.match(readLine('mp3 player').error, /How much/);
});

test('says what is missing', () => {
  assert.match(readLine('').error, /what it was and how much/);
  assert.match(readLine('chai').error, /How much/);
  assert.match(readLine('60').error, /What was it/);
  assert.match(readLine('chai 0').error, /How much/);
  assert.match(readLine('chai 99999999999').error, /too large/);
});

test('guesses a category from whole words only', () => {
  assert.equal(guessCategory('cab home', 'Expense'), 'Transport');
  assert.equal(guessCategory('team outing', 'Expense'), 'Other');
  assert.equal(guessCategory('birthday money', 'Income'), 'Gift');
  assert.equal(guessCategory('', 'Income'), 'Other');
});

test('today is the local day, also just after midnight', () => {
  assert.equal(today(new Date(2026, 11, 29, 0, 30)), '2026-12-29');
});

test('months step over a year end and know their last day', () => {
  assert.equal(addMonths('2027-01', -1), '2026-12');
  assert.equal(lastDay('2028-02'), '2028-02-29');
  assert.equal(monthName('2026-12', '2026-12-29'), 'December');
  assert.equal(monthName('2025-12', '2026-12-29'), 'December 2025');
  assert.equal(shortMonth('2026-12', '2026-12-29'), 'Dec');
  assert.equal(shortMonth('2025-12', '2026-12-29'), 'Dec 25');
});

test('rupees use Indian grouping and show paise only when there are any', () => {
  assert.equal(rupees(1234567), '₹12,34,567');
  assert.equal(rupees(-99.5), '−₹99.50');
});

test('crossed-out entries are not counted', () => {
  assert.equal(total([{ type: 'Expense', amount: 0.1 }, { type: 'Expense', amount: 0.2 }, { type: 'Expense', amount: 5, crossed: true }], 'Expense'), 0.3);
});
