import apiRequest from './apiClient';

export const userService = {
  searchUsers: (query: string) =>
    apiRequest(`/users/search?q=${encodeURIComponent(query)}`),

  updateProfile: (data: { name?: string; phone?: string; avatarUrl?: string }) =>
    apiRequest('/users/profile', { method: 'PUT', body: data }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest('/users/password', { method: 'PUT', body: { currentPassword, newPassword } }),
};
