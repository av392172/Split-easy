import apiRequest from './apiClient';

export const friendService = {
  getFriends: () => apiRequest('/friends'),

  getPendingRequests: () => apiRequest('/friends/pending'),

  sendRequest: (userId: string) =>
    apiRequest('/friends/request', { method: 'POST', body: { userId } }),

  acceptRequest: (requestId: string) =>
    apiRequest(`/friends/${requestId}/accept`, { method: 'PUT' }),

  rejectRequest: (requestId: string) =>
    apiRequest(`/friends/${requestId}/reject`, { method: 'PUT' }),

  removeFriend: (userId: string) =>
    apiRequest(`/friends/${userId}`, { method: 'DELETE' }),

  getFriendBalances: (userId: string) =>
    apiRequest(`/friends/${userId}/balances`),
};
