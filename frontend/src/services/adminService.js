import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },
  getUserById: async (id) => {
    const { data } = await api.get(`/admin/users/${id}`);
    return data.data;
  },
  updateUser: async (id, payload) => {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data.data.user;
  },
  toggleUserStatus: async (id, isActive) => {
    const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
    return data.data.user;
  },
  deleteUser: async (id) => {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  getTodos: async (params = {}) => {
    const { data } = await api.get('/admin/todos', { params });
    return data.data;
  },
  getTodoById: async (id) => {
    const { data } = await api.get(`/admin/todos/${id}`);
    return data.data.todo;
  },
  updateTodo: async (id, payload) => {
    const { data } = await api.put(`/admin/todos/${id}`, payload);
    return data.data.todo;
  },
  deleteTodo: async (id) => {
    const { data } = await api.delete(`/admin/todos/${id}`);
    return data;
  },
};
