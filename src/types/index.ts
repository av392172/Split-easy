export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
}

export type ExpenseCategory =
  | 'general'
  | 'food'
  | 'transport'
  | 'housing'
  | 'entertainment'
  | 'shopping'
  | 'utilities'
  | 'travel'
  | 'health'
  | 'education'
  | 'groceries'
  | 'drinks'
  | 'rent'
  | 'insurance'
  | 'taxes'
  | 'other';

export type SplitType = 'equal' | 'exact' | 'percentage' | 'shares';

export interface SplitDetail {
  userId: string;
  amount?: number;
  percentage?: number;
  shares?: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paidBy: User;
  participants: User[];
  date: string;
  groupId?: string;
  category: ExpenseCategory;
  splitType: SplitType;
  splitDetails?: SplitDetail[];
  notes?: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  members: User[];
  createdAt: string;
  simplifyDebts: boolean;
  type: 'trip' | 'home' | 'couple' | 'other';
}

export interface Settlement {
  id: string;
  fromUser: User;
  toUser: User;
  amount: number;
  date: string;
  groupId?: string;
  notes?: string;
  createdAt: string;
}

export interface Friend {
  user: User;
  balance: number; // positive = they owe you, negative = you owe them
}

export interface DebtSimplification {
  from: User;
  to: User;
  amount: number;
}

export interface BalanceSummary {
  userId: string;
  userName: string;
  amount: number; // positive = they owe you, negative = you owe them
}

export const CATEGORY_CONFIG: Record<ExpenseCategory, { icon: string; label: string; color: string }> = {
  general: { icon: 'file-text', label: 'General', color: '#8E8E93' },
  food: { icon: 'coffee', label: 'Food & Dining', color: '#FF9500' },
  transport: { icon: 'truck', label: 'Transport', color: '#007AFF' },
  housing: { icon: 'home', label: 'Housing', color: '#5856D6' },
  entertainment: { icon: 'film', label: 'Entertainment', color: '#FF2D55' },
  shopping: { icon: 'shopping-bag', label: 'Shopping', color: '#AF52DE' },
  utilities: { icon: 'zap', label: 'Utilities', color: '#FFCC00' },
  travel: { icon: 'map', label: 'Travel', color: '#34C759' },
  health: { icon: 'heart', label: 'Health', color: '#FF3B30' },
  education: { icon: 'book', label: 'Education', color: '#5AC8FA' },
  groceries: { icon: 'shopping-cart', label: 'Groceries', color: '#4CD964' },
  drinks: { icon: 'glass-water', label: 'Drinks', color: '#FF6B35' },
  rent: { icon: 'key', label: 'Rent', color: '#8E44AD' },
  insurance: { icon: 'shield', label: 'Insurance', color: '#2C3E50' },
  taxes: { icon: 'percent', label: 'Taxes', color: '#E74C3C' },
  other: { icon: 'more-horizontal', label: 'Other', color: '#95A5A6' },
};

export const GROUP_TYPE_CONFIG: Record<Group['type'], { icon: string; label: string }> = {
  trip: { icon: 'map-pin', label: 'Trip' },
  home: { icon: 'home', label: 'Home' },
  couple: { icon: 'heart', label: 'Couple' },
  other: { icon: 'users', label: 'Other' },
};
