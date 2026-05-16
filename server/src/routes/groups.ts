import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { createGroupSchema, updateGroupSchema } from '../utils/validation';

const router = Router();
router.use(authenticate);

const groupInclude = {
  members: {
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  },
};

function formatGroup(g: any) {
  return {
    id: g.id,
    name: g.name,
    type: g.type,
    simplifyDebts: g.simplifyDebts,
    createdAt: g.createdAt,
    updatedAt: g.updatedAt,
    members: g.members.map((m: any) => ({ ...m.user, role: m.role })),
  };
}

// GET /api/groups
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId: req.userId as string } } },
      include: groupInclude,
      orderBy: { updatedAt: 'desc' },
    });
    res.json(groups.map(formatGroup));
  } catch {
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
});

// GET /api/groups/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const groupId = req.params.id as string;
    const group = await prisma.group.findFirst({
      where: { id: groupId, members: { some: { userId: req.userId as string } } },
      include: groupInclude,
    });
    if (!group) { res.status(404).json({ error: 'Group not found' }); return; }
    res.json(formatGroup(group));
  } catch {
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

// POST /api/groups
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = createGroupSchema.parse(req.body);
    const userId = req.userId as string;
    const allMemberIds = [...new Set([userId, ...data.memberIds])];

    const group = await prisma.group.create({
      data: {
        name: data.name,
        type: data.type,
        simplifyDebts: data.simplifyDebts,
        members: {
          create: allMemberIds.map((id) => ({
            userId: id,
            role: id === userId ? 'ADMIN' : 'MEMBER',
          })),
        },
      },
      include: groupInclude,
    });
    res.status(201).json(formatGroup(group));
  } catch (err: any) {
    if (err.name === 'ZodError') { res.status(400).json({ error: 'Validation failed', details: err.errors }); return; }
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// PUT /api/groups/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const groupId = req.params.id as string;
    const data = updateGroupSchema.parse(req.body);
    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId as string, groupId } },
    });
    if (!membership) { res.status(403).json({ error: 'Not a member of this group' }); return; }

    const group = await prisma.group.update({
      where: { id: groupId },
      data,
      include: groupInclude,
    });
    res.json(formatGroup(group));
  } catch (err: any) {
    if (err.name === 'ZodError') { res.status(400).json({ error: 'Validation failed', details: err.errors }); return; }
    res.status(500).json({ error: 'Failed to update group' });
  }
});

// POST /api/groups/:id/members
router.post('/:id/members', async (req: AuthRequest, res: Response) => {
  try {
    const groupId = req.params.id as string;
    const { userIds } = req.body;
    if (!Array.isArray(userIds) || userIds.length === 0) { res.status(400).json({ error: 'userIds array required' }); return; }

    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId as string, groupId } },
    });
    if (!membership) { res.status(403).json({ error: 'Not a member of this group' }); return; }

    await prisma.groupMember.createMany({
      data: userIds.map((uid: string) => ({ userId: uid, groupId })),
      skipDuplicates: true,
    });

    const group = await prisma.group.findUnique({ where: { id: groupId }, include: groupInclude });
    res.json(formatGroup(group));
  } catch {
    res.status(500).json({ error: 'Failed to add members' });
  }
});

// DELETE /api/groups/:id/members/:userId
router.delete('/:id/members/:userId', async (req: AuthRequest, res: Response) => {
  try {
    const groupId = req.params.id as string;
    const targetUserId = req.params.userId as string;
    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId as string, groupId } },
    });
    if (!membership || membership.role !== 'ADMIN') { res.status(403).json({ error: 'Admin access required' }); return; }

    await prisma.groupMember.delete({
      where: { userId_groupId: { userId: targetUserId, groupId } },
    });
    res.json({ message: 'Member removed' });
  } catch {
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

// DELETE /api/groups/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const groupId = req.params.id as string;
    const membership = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: req.userId as string, groupId } },
    });
    if (!membership || membership.role !== 'ADMIN') { res.status(403).json({ error: 'Admin access required' }); return; }

    await prisma.group.delete({ where: { id: groupId } });
    res.json({ message: 'Group deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete group' });
  }
});

export default router;
