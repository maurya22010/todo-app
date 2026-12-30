import { create } from 'zustand';
import { todoService } from '../services/todoService';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
};

export const useTodoStore = create((set, get) => ({
  todos: [],
  stats: { total: 0, pending: 0, inProgress: 0, completed: 0 },
  pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
  filters: { ...DEFAULT_FILTERS },
  viewMode: 'cards',
  loading: false,
  saving: false,

  setViewMode: (viewMode) => set({ viewMode }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
        page: key === 'page' ? value : 1,
      },
    })),

  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  fetchTodos: async (overrideParams = null) => {
    set({ loading: true });
    try {
      const { filters, viewMode } = get();
      const params = overrideParams || {
        search: filters.search,
        status: filters.status,
        priority: filters.priority,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        page: filters.page,
        limit: viewMode === 'cards' ? 9 : 10,
      };
      const data = await todoService.list(params);
      set({
        todos: data.todos || [],
        stats: data.stats || { total: 0, pending: 0, inProgress: 0, completed: 0 },
        pagination: data.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 },
      });
      return data;
    } finally {
      set({ loading: false });
    }
  },

  createTodo: async (payload) => {
    set({ saving: true });
    try {
      const created = await todoService.create(payload);
      await get().fetchTodos();
      return created;
    } finally {
      set({ saving: false });
    }
  },

  updateTodo: async (id, payload) => {
    set({ saving: true });
    try {
      const updated = await todoService.update(id, payload);
      await get().fetchTodos();
      return updated;
    } finally {
      set({ saving: false });
    }
  },

  updateTodoStatus: async (id, status) => {
    const updated = await todoService.updateStatus(id, status);
    await get().fetchTodos();
    return updated;
  },

  deleteTodo: async (id) => {
    await todoService.remove(id);
    await get().fetchTodos();
  },

  clearTodos: () =>
    set({
      todos: [],
      stats: { total: 0, pending: 0, inProgress: 0, completed: 0 },
      pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
      filters: { ...DEFAULT_FILTERS },
    }),
}));
