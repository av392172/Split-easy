import apiRequest from './apiClient';

export const groupService = {
  getGroups: () => apiRequest('/groups'),

  getGroupById: (id: string) => apiRequest(`/groups/${id}`),

  createGroup: (data: {
    name: string;
    type?: string;
    simplifyDebts?: boolean;
    memberIds: string[];
  }) => apiRequest('/groups', { method: 'POST', body: data }),

  updateGroup: (id: string, data: { name?: string; type?: string; simplifyDebts?: boolean }) =>
    apiRequest(`/groups/${id}`, { method: 'PUT', body: data }),

  deleteGroup: (id: string) =>
    apiRequest(`/groups/${id}`, { method: 'DELETE' }),

  addMembers: (groupId: string, userIds: string[]) =>
    apiRequest(`/groups/${groupId}/members`, { method: 'POST', body: { userIds } }),

  removeMember: (groupId: string, userId: string) =>
    apiRequest(`/groups/${groupId}/members/${userId}`, { method: 'DELETE' }),
};
