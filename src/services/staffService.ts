import api from './api';

export const staffService = {
  // Get all active staff members
  getAllStaff: () => api.get('/users'),

  // Register a new staff member (Admin only)
  registerStaff: (data: any) => api.post('/auth/register', data),

  updateRole: (userId: number, newRole: string) => 
    api.patch('/users/changerole', { 
userId: Number(userId),
        newRole: newRole // Your backend expects 'newRole', not 'role' based on your validator!
    }),
  // Reset a user's password
  resetPassword: (userId: number, newPassword: string) => 
    api.patch('/users/reset-password', { userId, newPassword }),

  // Deactivate a user (Soft delete)
  deactivateUser: (id: number) => api.delete(`/users/${id}`),

  activateUser: (id: number) => api.put(`/users/activate/${id}`),



  updateProfile: async (data: { name?: string; password?: string }) => {
    return (await api.patch('/users/change-profile', data)).data;
  },

  selfDeactivate: async () => {
    return (await api.post('/users/self-deactivate')).data;
  },
};