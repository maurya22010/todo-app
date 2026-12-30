import api from './api';

export const userService = {
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data.data.user;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/users/profile', payload);
    return data.data.user;
  },
  uploadProfileImage: async (file) => {
    const formData = new FormData();
    formData.append('profileImage', file);
    const { data } = await api.put('/users/profile-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.user;
  },
  removeProfileImage: async () => {
    const { data } = await api.put('/users/profile-image', { removeImage: true });
    return data.data.user;
  },
  changePassword: async (payload) => {
    const { data } = await api.put('/users/change-password', payload);
    return data;
  },
};
