import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { createSettlementSchema } from '../utils/validation';

const router = Router();
router.use(authenticate);

const settlementInclude = {
  from: { select: { id: true, name: true, email: true, avatarUrl: true } },
  to: { select: { id: true, name: true, email: true, avatarUrl: true } },
  group: { select: { id: true, name: true } },
};

// GET /api/settlements
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const { groupId } = req.query;

    const where: any = {
      OR: [{ fromId: userId }, { toId: userId }],
    };
    if (groupId) where.groupId = groupId as string;

    const settlements = await prisma.settlement.findMany({
      where,
      include: settlementInclude,
      orderBy: { date: 'desc' },
    });
    res.json(settlements);
  } catch {
    res.status(500).json({ error: 'Failed to fetch settlements' });
  }
});

// POST /api/settlements
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const data = createSettlementSchema.parse(req.body);

    const settlement = await prisma.settlement.create({
      data: {
        amount: data.amount,
        notes: data.notes,
        date: new Date(data.date),
        fromId: userId,
        toId: data.toId,
        groupId: data.groupId,
      },
      include: settlementInclude,
    });
    res.status(201).json(settlement);
  } catch (err: any) {
    if (err.name === 'ZodError') { res.status(400).json({ error: 'Validation failed', details: err.errors }); return; }
    res.status(500).json({ error: 'Failed to create settlement' });
  }
});

// DELETE /api/settlements/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const settlementId = req.params.id as string;
    const existing = await prisma.settlement.findFirst({
      where: { id: settlementId, OR: [{ fromId: userId }, { toId: userId }] },
    });
    if (!existing) { res.status(403).json({ error: 'Not authorized' }); return; }

    await prisma.settlement.delete({ where: { id: settlementId } });
    res.json({ message: 'Settlement deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete settlement' });
  }
});

export default router;
