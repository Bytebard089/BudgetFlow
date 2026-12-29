// Entries are stored at midnight UTC of the day the user picked, so months are read in UTC too.
const monthKey = (date) => date.toISOString().slice(0, 7);

const windowStart = (now) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1));

// Average spending over this month and the two before it. Months before the first entry are
// left out, so a new user's average is not pulled down by months they never recorded.
const averageMonth = (expenses, now) => {
  const start = windowStart(now);
  const totals = {};
  expenses.forEach(({ date, amount }) => {
    if (date >= start) totals[monthKey(date)] = (totals[monthKey(date)] || 0) + amount;
  });

  const months = [0, 1, 2]
    .map((i) => monthKey(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1))))
    .map((month) => ({ month, total: Number((totals[month] || 0).toFixed(2)) }));
  const first = months.findIndex((m) => m.total > 0);
  if (first === -1) return { average: 0, months: [] };

  const counted = months.slice(first);
  const sum = counted.reduce((total, m) => total + m.total, 0);
  return { average: Number((sum / counted.length).toFixed(2)), months: counted };
};

module.exports = { averageMonth, windowStart };
