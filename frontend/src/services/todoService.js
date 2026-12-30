import api from './api';

export const todoService = {
  list: async (params = {}) => {
    const { data } = await api.get('/todos', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/todos/${id}`);
    return data.data.todo;
  },
  create: async (payload) => {
    const { data } = await api.post('/todos', payload);
    return data.data.todo;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/todos/${id}`, payload);
    return data.data.todo;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/todos/${id}/status`, { status });
    return data.data.todo;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/todos/${id}`);
    return data;
  },
};
