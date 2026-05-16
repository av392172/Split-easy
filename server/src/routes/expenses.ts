import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { createExpenseSchema, updateExpenseSchema } from '../utils/validation';

const router = Router();
router.use(authenticate);

const expenseInclude = {
  paidBy: { select: { id: true, name: true, email: true, avatarUrl: true } },
  participants: {
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  },
  group: { select: { id: true, name: true } },
};

function formatExpense(e: any) {
  return {
    ...e,
    participants: e.participants.map((p: any) => ({
      ...p.user,
      splitAmount: p.amount,
      percentage: p.percentage,
      shares: p.shares,
    })),
  };
}

// GET /api/expenses
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const { groupId, search, category } = req.query;

    const where: any = {
      OR: [
        { paidById: userId },
        { participants: { some: { userId } } },
      ],
    };

    if (groupId) where.groupId = groupId as string;
    if (category) where.category = (category as string).toUpperCase();
    if (search) {
      where.AND = [{
        OR: [
          { title: { contains: search as string, mode: 'insensitive' } },
          { notes: { contains: search as string, mode: 'insensitive' } },
        ],
      }];
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: expenseInclude,
      orderBy: { date: 'desc' },
    });
    res.json(expenses.map(formatExpense));
  } catch {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// GET /api/expenses/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const expenseId = req.params.id as string;
    const expense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        OR: [{ paidById: userId }, { participants: { some: { userId } } }],
      },
      include: expenseInclude,
    });
    if (!expense) { res.status(404).json({ error: 'Expense not found' }); return; }
    res.json(formatExpense(expense));
  } catch {
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
});

// POST /api/expenses
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const data = createExpenseSchema.parse(req.body);
    const participants = calculateSplits(data.amount, data.splitType, data.participantIds, data.splits);

    const expense = await prisma.expense.create({
      data: {
        title: data.title,
        amount: data.amount,
        category: data.category,
        splitType: data.splitType,
        notes: data.notes,
        date: new Date(data.date),
        paidById: userId,
        groupId: data.groupId,
        participants: { create: participants },
      },
      include: expenseInclude,
    });
    res.status(201).json(formatExpense(expense));
  } catch (err: any) {
    if (err.name === 'ZodError') { res.status(400).json({ error: 'Validation failed', details: err.errors }); return; }
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const expenseId = req.params.id as string;
    const data = updateExpenseSchema.parse(req.body);

    const existing = await prisma.expense.findFirst({ where: { id: expenseId, paidById: userId } });
    if (!existing) { res.status(403).json({ error: 'You can only edit expenses you paid for' }); return; }

    if (data.participantIds) {
      const participantData = calculateSplits(
        data.amount || existing.amount,
        data.splitType || existing.splitType,
        data.participantIds,
        data.splits
      );
      await prisma.expenseParticipant.deleteMany({ where: { expenseId } });
      await prisma.expenseParticipant.createMany({
        data: participantData.map((p) => ({ ...p, expenseId })),
      });
    }

    const expense = await prisma.expense.update({
      where: { id: expenseId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.amount && { amount: data.amount }),
        ...(data.category && { category: data.category }),
        ...(data.splitType && { splitType: data.splitType }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.date && { date: new Date(data.date) }),
        ...(data.groupId !== undefined && { groupId: data.groupId }),
      },
      include: expenseInclude,
    });
    res.json(formatExpense(expense));
  } catch (err: any) {
    if (err.name === 'ZodError') { res.status(400).json({ error: 'Validation failed', details: err.errors }); return; }
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const expenseId = req.params.id as string;
    const existing = await prisma.expense.findFirst({ where: { id: expenseId, paidById: userId } });
    if (!existing) { res.status(403).json({ error: 'You can only delete expenses you paid for' }); return; }

    await prisma.expense.delete({ where: { id: expenseId } });
    res.json({ message: 'Expense deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

function calculateSplits(
  totalAmount: number,
  splitType: string,
  participantIds: string[],
  splits?: { userId: string; amount?: number; percentage?: number; shares?: number }[]
) {
  switch (splitType) {
    case 'EQUAL': {
      const perPerson = Math.round(totalAmount / participantIds.length * 100) / 100;
      return participantIds.map((userId) => ({ userId, amount: perPerson }));
    }
    case 'EXACT':
      return (splits || []).map((s) => ({ userId: s.userId, amount: s.amount || 0 }));
    case 'PERCENTAGE':
      return (splits || []).map((s) => ({
        userId: s.userId,
        amount: Math.round(totalAmount * (s.percentage || 0) / 100 * 100) / 100,
        percentage: s.percentage,
      }));
    case 'SHARES': {
      const totalShares = (splits || []).reduce((sum, s) => sum + (s.shares || 1), 0);
      return (splits || []).map((s) => ({
        userId: s.userId,
        amount: Math.round(totalAmount * (s.shares || 1) / totalShares * 100) / 100,
        shares: s.shares,
      }));
    }
    default: {
      const perPerson = Math.round(totalAmount / participantIds.length * 100) / 100;
      return participantIds.map((userId) => ({ userId, amount: perPerson }));
    }
  }
}

export default router;
