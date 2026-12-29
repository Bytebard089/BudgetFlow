const test = require('node:test');
const assert = require('node:assert');
const { averageMonth, windowStart } = require('./forecast');

const spent = (date, amount) => ({ date: new Date(date), amount });
const now = new Date('2026-12-29T10:00:00Z');

test('the window is this month and the two before it', () => {
  assert.equal(windowStart(now).toISOString(), '2026-10-01T00:00:00.000Z');
  assert.equal(windowStart(new Date('2027-01-31T10:00:00Z')).toISOString(), '2026-11-01T00:00:00.000Z');
});

test('a few days of a fourth month do not pull the average down', () => {
  const result = averageMonth([
    spent('2026-09-30', 100),
    spent('2026-10-05', 3000),
    spent('2026-11-05', 6000),
    spent('2026-12-05', 9000)
  ], now);
  assert.equal(result.average, 6000);
  assert.deepEqual(result.months, [
    { month: '2026-10', total: 3000 },
    { month: '2026-11', total: 6000 },
    { month: '2026-12', total: 9000 }
  ]);
});

test('months before the first entry are left out of the average', () => {
  assert.equal(averageMonth([spent('2026-11-05', 4000), spent('2026-12-05', 2000)], now).average, 3000);
});

test('a month with no spending after the first entry counts as zero', () => {
  assert.equal(averageMonth([spent('2026-10-05', 6000), spent('2026-12-05', 3000)], now).average, 3000);
});

test('no spending gives zero', () => {
  assert.deepEqual(averageMonth([], now), { average: 0, months: [] });
});
