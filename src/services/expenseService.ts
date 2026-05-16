import apiRequest from './apiClient';

export const expenseService = {
  getExpenses: (params?: { groupId?: string; search?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.groupId) query.set('groupId', params.groupId);
    if (params?.search) query.set('search', params.search);
    if (params?.category) query.set('category', params.category);
    const qs = query.toString();
    return apiRequest(`/expenses${qs ? `?${qs}` : ''}`);
  },

  getExpenseById: (id: string) => apiRequest(`/expenses/${id}`),

  getExpensesByGroup: (groupId: string) =>
    apiRequest(`/expenses?groupId=${groupId}`),

  createExpense: (data: {
    title: string;
    amount: number;
    category?: string;
    splitType?: string;
    notes?: string;
    date: string;
    groupId?: string;
    participantIds: string[];
    splits?: { userId: string; amount?: number; percentage?: number; shares?: number }[];
  }) => apiRequest('/expenses', { method: 'POST', body: data }),

  updateExpense: (id: string, data: any) =>
    apiRequest(`/expenses/${id}`, { method: 'PUT', body: data }),

  deleteExpense: (id: string) =>
    apiRequest(`/expenses/${id}`, { method: 'DELETE' }),
};
