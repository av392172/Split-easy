import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(6).max(100),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['TRIP', 'HOME', 'COUPLE', 'OTHER']).default('OTHER'),
  simplifyDebts: z.boolean().default(true),
  memberIds: z.array(z.string()).min(1),
});

export const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['TRIP', 'HOME', 'COUPLE', 'OTHER']).optional(),
  simplifyDebts: z.boolean().optional(),
});

export const createExpenseSchema = z.object({
  title: z.string().min(1).max(200),
  amount: z.number().positive(),
  category: z.enum([
    'GENERAL', 'FOOD', 'TRANSPORT', 'HOUSING', 'ENTERTAINMENT',
    'SHOPPING', 'UTILITIES', 'TRAVEL', 'HEALTH', 'EDUCATION',
    'GROCERIES', 'DRINKS', 'RENT', 'INSURANCE', 'TAXES', 'OTHER',
  ]).default('GENERAL'),
  splitType: z.enum(['EQUAL', 'EXACT', 'PERCENTAGE', 'SHARES']).default('EQUAL'),
  notes: z.string().optional(),
  date: z.string().datetime().or(z.string()),
  groupId: z.string().optional(),
  participantIds: z.array(z.string()).min(1),
  splits: z.array(z.object({
    userId: z.string(),
    amount: z.number().optional(),
    percentage: z.number().optional(),
    shares: z.number().int().optional(),
  })).optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const createSettlementSchema = z.object({
  toId: z.string(),
  amount: z.number().positive(),
  notes: z.string().optional(),
  date: z.string().datetime().or(z.string()),
  groupId: z.string().optional(),
});
