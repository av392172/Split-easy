import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const password = await bcrypt.hash('password123', 12);

  // Create users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@email.com' },
      update: {},
      create: { email: 'alice@email.com', name: 'Alice', password, avatarUrl: 'https://i.pravatar.cc/150?u=alice' },
    }),
    prisma.user.upsert({
      where: { email: 'bob@email.com' },
      update: {},
      create: { email: 'bob@email.com', name: 'Bob', password, avatarUrl: 'https://i.pravatar.cc/150?u=bob' },
    }),
    prisma.user.upsert({
      where: { email: 'charlie@email.com' },
      update: {},
      create: { email: 'charlie@email.com', name: 'Charlie', password, avatarUrl: 'https://i.pravatar.cc/150?u=charlie' },
    }),
    prisma.user.upsert({
      where: { email: 'diana@email.com' },
      update: {},
      create: { email: 'diana@email.com', name: 'Diana', password, avatarUrl: 'https://i.pravatar.cc/150?u=diana' },
    }),
  ]);

  const [alice, bob, charlie, diana] = users;

  // Create friendships
  await prisma.friendship.createMany({
    data: [
      { fromId: alice.id, toId: bob.id, status: 'ACCEPTED' },
      { fromId: alice.id, toId: charlie.id, status: 'ACCEPTED' },
      { fromId: alice.id, toId: diana.id, status: 'ACCEPTED' },
      { fromId: bob.id, toId: charlie.id, status: 'ACCEPTED' },
    ],
    skipDuplicates: true,
  });

  // Create groups
  const baliTrip = await prisma.group.create({
    data: {
      name: 'Trip to Bali',
      type: 'TRIP',
      simplifyDebts: true,
      members: {
        create: [
          { userId: alice.id, role: 'ADMIN' },
          { userId: bob.id },
          { userId: charlie.id },
        ],
      },
    },
  });

  const apartment = await prisma.group.create({
    data: {
      name: 'Apartment Bills',
      type: 'HOME',
      simplifyDebts: false,
      members: {
        create: [
          { userId: alice.id, role: 'ADMIN' },
          { userId: bob.id },
        ],
      },
    },
  });

  // Create expenses
  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  await prisma.expense.create({
    data: {
      title: 'Flight tickets',
      amount: 1500,
      category: 'TRAVEL',
      date: daysAgo(30),
      paidById: alice.id,
      groupId: baliTrip.id,
      notes: 'Round trip flights',
      participants: {
        create: [
          { userId: alice.id, amount: 500 },
          { userId: bob.id, amount: 500 },
          { userId: charlie.id, amount: 500 },
        ],
      },
    },
  });

  await prisma.expense.create({
    data: {
      title: 'Dinner at Italian Place',
      amount: 120,
      category: 'FOOD',
      date: daysAgo(25),
      paidById: bob.id,
      groupId: baliTrip.id,
      participants: {
        create: [
          { userId: alice.id, amount: 40 },
          { userId: bob.id, amount: 40 },
          { userId: charlie.id, amount: 40 },
        ],
      },
    },
  });

  await prisma.expense.create({
    data: {
      title: 'Monthly Rent',
      amount: 2400,
      category: 'RENT',
      date: daysAgo(5),
      paidById: alice.id,
      groupId: apartment.id,
      participants: {
        create: [
          { userId: alice.id, amount: 1200 },
          { userId: bob.id, amount: 1200 },
        ],
      },
    },
  });

  await prisma.expense.create({
    data: {
      title: 'Groceries',
      amount: 85,
      category: 'GROCERIES',
      date: daysAgo(3),
      paidById: bob.id,
      groupId: apartment.id,
      participants: {
        create: [
          { userId: alice.id, amount: 42.5 },
          { userId: bob.id, amount: 42.5 },
        ],
      },
    },
  });

  await prisma.expense.create({
    data: {
      title: 'Electricity Bill',
      amount: 150,
      category: 'UTILITIES',
      date: daysAgo(10),
      paidById: alice.id,
      groupId: apartment.id,
      participants: {
        create: [
          { userId: alice.id, amount: 75 },
          { userId: bob.id, amount: 75 },
        ],
      },
    },
  });

  // Create a settlement
  await prisma.settlement.create({
    data: {
      amount: 200,
      date: daysAgo(20),
      fromId: bob.id,
      toId: alice.id,
      groupId: apartment.id,
      notes: 'Partial rent payment',
    },
  });

  console.log('Seed complete!');
  console.log('Login credentials: any email above with password "password123"');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
