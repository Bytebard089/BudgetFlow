export const INCOME = ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other'];
export const EXPENSE = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Education', 'Other'];

const WORDS = {
  Food: 'chai tea coffee milk samosa grocery groceries vegetables fruit lunch dinner breakfast snack snacks pizza food swiggy zomato sweets',
  Transport: 'cab auto metro bus train petrol fuel uber ola rapido flight taxi',
  Entertainment: 'movie movies concert netflix game games spotify party',
  Shopping: 'shoes shirt jacket clothes jeans amazon flipkart gift bag',
  Bills: 'rent electric electricity water wifi internet recharge phone gas bill bills',
  Healthcare: 'medicine medicines doctor dentist hospital gym',
  Education: 'book books course fee fees tuition exam pen notebook',
  Salary: 'salary stipend pay',
  Freelance: 'freelance design logo client poster',
  Investment: 'interest dividend dividends',
  Business: 'sale sales',
  Gift: 'gift birthday'
};

export const guessCategory = (text, type) => {
  const words = text.toLowerCase().split(/[^a-z]+/);
  const options = type === 'Income' ? INCOME : EXPENSE;
  return options.find((c) => (WORDS[c] || '').split(' ').some((w) => w && words.includes(w))) || 'Other';
};

// "chai 60" → { description: 'Chai', amount: 60 }. The last number in the line is the amount.
export const readLine = (line) => {
  const text = line.trim();
  const found = [...text.matchAll(/(?:₹\s*|\brs\.?\s*)?(?<![\w.])(\d[\d,]*(?:\.\d+)?)(k)?(?![\w])/gi)].pop();
  const amount = found ? Math.round(Number(found[1].replace(/,/g, '')) * (found[2] ? 1000 : 1) * 100) / 100 : 0;
  const rest = found ? text.slice(0, found.index) + text.slice(found.index + found[0].length) : text;
  const words = rest.replace(/\s+/g, ' ').trim();
  const description = words && words[0].toUpperCase() + words.slice(1);

  if (!amount && !description) return { error: 'Write what it was and how much, like chai 60.' };
  if (!amount) return { error: 'How much was it? Add the amount, like chai 60.' };
  if (!description) return { error: 'What was it? Add a word or two, like chai 60.' };
  if (amount >= 1e10) return { error: 'That amount is too large to write down. Check the number.' };
  return { description, amount };
};
