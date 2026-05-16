import apiRequest from './apiClient';

export const settlementService = {
  getSettlements: (groupId?: string) => {
    const qs = groupId ? `?groupId=${groupId}` : '';
    return apiRequest(`/settlements${qs}`);
  },

  getSettlementsByGroup: (groupId: string) =>
    apiRequest(`/settlements?groupId=${groupId}`),

  createSettlement: (data: {
    toId: string;
    amount: number;
    notes?: string;
    date: string;
    groupId?: string;
  }) => apiRequest('/settlements', { method: 'POST', body: data }),

  deleteSettlement: (id: string) =>
    apiRequest(`/settlements/${id}`, { method: 'DELETE' }),
};
