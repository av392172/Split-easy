import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate);

// GET /api/friends
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { fromId: userId, status: 'ACCEPTED' },
          { toId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        from: { select: { id: true, name: true, email: true, avatarUrl: true } },
        to: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    });

    const friends = friendships.map((f) => (f.fromId === userId ? f.to : f.from));

    const friendsWithBalances = await Promise.all(
      friends.map(async (friend) => {
        const balance = await calculateBalance(userId, friend.id);
        return { user: friend, balance };
      })
    );
    res.json(friendsWithBalances);
  } catch {
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
});

// GET /api/friends/pending
router.get('/pending', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const requests = await prisma.friendship.findMany({
      where: { toId: userId, status: 'PENDING' },
      include: { from: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
    res.json(requests.map((r) => ({ id: r.id, user: r.from, createdAt: r.createdAt })));
  } catch {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// POST /api/friends/request
router.post('/request', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const { userId: toId } = req.body;
    if (!toId) { res.status(400).json({ error: 'userId is required' }); return; }
    if (toId === userId) { res.status(400).json({ error: 'Cannot add yourself' }); return; }

    const existing = await prisma.friendship.findFirst({
      where: { OR: [{ fromId: userId, toId }, { fromId: toId, toId: userId }] },
    });
    if (existing) { res.status(409).json({ error: 'Friendship already exists', status: existing.status }); return; }

    const friendship = await prisma.friendship.create({
      data: { fromId: userId, toId },
      include: { to: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
    res.status(201).json({ id: friendship.id, user: friendship.to, status: 'PENDING' });
  } catch {
    res.status(500).json({ error: 'Failed to send request' });
  }
});

// PUT /api/friends/:id/accept
router.put('/:id/accept', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const requestId = req.params.id as string;
    const friendship = await prisma.friendship.findFirst({
      where: { id: requestId, toId: userId, status: 'PENDING' },
    });
    if (!friendship) { res.status(404).json({ error: 'Request not found' }); return; }

    await prisma.friendship.update({ where: { id: requestId }, data: { status: 'ACCEPTED' } });
    res.json({ message: 'Friend request accepted' });
  } catch {
    res.status(500).json({ error: 'Failed to accept request' });
  }
});

// PUT /api/friends/:id/reject
router.put('/:id/reject', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const requestId = req.params.id as string;
    const friendship = await prisma.friendship.findFirst({
      where: { id: requestId, toId: userId, status: 'PENDING' },
    });
    if (!friendship) { res.status(404).json({ error: 'Request not found' }); return; }

    await prisma.friendship.update({ where: { id: requestId }, data: { status: 'REJECTED' } });
    res.json({ message: 'Friend request rejected' });
  } catch {
    res.status(500).json({ error: 'Failed to reject request' });
  }
});

// DELETE /api/friends/:userId
router.delete('/:userId', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const friendId = req.params.userId as string;
    await prisma.friendship.deleteMany({
      where: { OR: [{ fromId: userId, toId: friendId }, { fromId: friendId, toId: userId }] },
    });
    res.json({ message: 'Friend removed' });
  } catch {
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

// GET /api/friends/:userId/balances
router.get('/:userId/balances', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId as string;
    const friendId = req.params.userId as string;

    const expenses = await prisma.expense.findMany({
      where: {
        OR: [
          { paidById: userId, participants: { some: { userId: friendId } } },
          { paidById: friendId, participants: { some: { userId } } },
        ],
      },
      include: {
        participants: {
          where: { OR: [{ userId }, { userId: friendId }] },
          select: { userId: true, amount: true },
        },
      },
      orderBy: { date: 'desc' },
    });

    const settlements = await prisma.settlement.findMany({
      where: { OR: [{ fromId: userId, toId: friendId }, { fromId: friendId, toId: userId }] },
      orderBy: { date: 'desc' },
    });

    const balance = await calculateBalance(userId, friendId);
    res.json({ balance, expenses, settlements });
  } catch {
    res.status(500).json({ error: 'Failed to fetch balances' });
  }
});

async function calculateBalance(userId: string, friendId: string): Promise<number> {
  let balance = 0;

  const userPaid = await prisma.expense.findMany({
    where: { paidById: userId, participants: { some: { userId: friendId } } },
    include: { participants: { where: { userId: friendId } } },
  });
  userPaid.forEach((e) => { balance += e.participants[0]?.amount || 0; });

  const friendPaid = await prisma.expense.findMany({
    where: { paidById: friendId, participants: { some: { userId } } },
    include: { participants: { where: { userId } } },
  });
  friendPaid.forEach((e) => { balance -= e.participants[0]?.amount || 0; });

  const userSettled = await prisma.settlement.aggregate({
    where: { fromId: userId, toId: friendId },
    _sum: { amount: true },
  });
  balance -= userSettled._sum.amount || 0;

  const friendSettled = await prisma.settlement.aggregate({
    where: { fromId: friendId, toId: userId },
    _sum: { amount: true },
  });
  balance += friendSettled._sum.amount || 0;

  return Math.round(balance * 100) / 100;
}

export default router;
