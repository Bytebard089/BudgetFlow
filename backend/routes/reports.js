const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const { averageMonth, windowStart } = require('../utils/forecast');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/sma-forecast', async (req, res) => {
  try {
    const userId = req.userId;
    const now = new Date();
    const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

    const [expenses, totals] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId, type: 'Expense', date: { gte: windowStart(now), lt: nextMonth } },
        select: { date: true, amount: true }
      }),
      prisma.transaction.groupBy({ by: ['type'], where: { userId }, _sum: { amount: true } })
    ]);

    const { average, months } = averageMonth(expenses, now);
    const total = (type) => totals.find((t) => t.type === type)?._sum.amount || 0;

    res.json({
      sma: average,
      period: '3 months',
      dataPoints: expenses.length,
      months,
      balance: Number((total('Income') - total('Expense')).toFixed(2))
    });
  } catch (error) {
    console.error('SMA forecast error:', error);
    res.status(500).json({ error: 'Server error calculating forecast' });
  }
});

module.exports = router;
