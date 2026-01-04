import { create } from 'zustand';
import { apiRequest } from './api';
import {
  Task,
  Category,
  CreateTaskInput,
  UpdateTaskInput,
  CreateCategoryInput,
  SortOption,
  SortOrder,
  FilterStatus,
  FilterPriority,
  Priority,
} from './types';

interface TaskStore {
  tasks: Task[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  sortBy: SortOption;
  sortOrder: SortOrder;
  filterStatus: FilterStatus;
  filterPriority: FilterPriority;
  filterCategory: string | null;
  searchQuery: string;

  fetchTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskStatus: (id: string) => Promise<void>;

  fetchCategories: () => Promise<void>;
  createCategory: (input: CreateCategoryInput) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  setSortBy: (sort: SortOption) => void;
  setSortOrder: (order: SortOrder) => void;
  setFilterStatus: (status: FilterStatus) => void;
  setFilterPriority: (priority: FilterPriority) => void;
  setFilterCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;

  getFilteredAndSortedTasks: () => Task[];
}

const priorityWeight: Record<Priority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  categories: [],
  isLoading: false,
  error: null,
  sortBy: 'created_at',
  sortOrder: 'desc',
  filterStatus: 'all',
  filterPriority: 'all',
  filterCategory: null,
  searchQuery: '',

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest('/api/tasks');
      set({ tasks: data ?? [], isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

    createTask: async (input: CreateTaskInput) => {
      try {
        await apiRequest('/api/tasks', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        await get().fetchTasks();
      } catch (error: any) {
        set({ error: error.message });
        throw error;
      }
    },

  updateTask: async (id: string, input: UpdateTaskInput) => {
    try {
      await apiRequest(`/api/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      await get().fetchTasks();
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  deleteTask: async (id: string) => {
    try {
      await apiRequest(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  toggleTaskStatus: async (id: string) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await get().updateTask(id, {
      status: newStatus,
    });
  },

  fetchCategories: async () => {
    try {
      const data = await apiRequest('/api/categories');
      set({ categories: data ?? [] });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

    createCategory: async (input: CreateCategoryInput) => {
      try {
        await apiRequest('/api/categories', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        await get().fetchCategories();
      } catch (error: any) {
        set({ error: error.message });
        throw error;
      }
    },

  deleteCategory: async (id: string) => {
    try {
      await apiRequest(`/api/categories/${id}`, {
        method: 'DELETE',
      });
      set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  setSortBy: (sort) => set({ sortBy: sort }),
  setSortOrder: (order) => set({ sortOrder: order }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  setFilterPriority: (priority) => set({ filterPriority: priority }),
  setFilterCategory: (categoryId) => set({ filterCategory: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  getFilteredAndSortedTasks: () => {
    const { tasks, filterStatus, filterPriority, filterCategory, searchQuery, sortBy, sortOrder } = get();

    let filtered = [...tasks];

    if (filterStatus !== 'all') {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }

    if (filterPriority !== 'all') {
      filtered = filtered.filter((t) => t.priority === filterPriority);
    }

    if (filterCategory) {
      filtered = filtered.filter((t) => t.category_id === filterCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'priority': {
          const aWeight = priorityWeight[a.priority] + (a.deadline ? 0.5 : 0);
          const bWeight = priorityWeight[b.priority] + (b.deadline ? 0.5 : 0);
          comparison = bWeight - aWeight;
          break;
        }
        case 'due_date':
          if (!a.due_date && !b.due_date) comparison = 0;
          else if (!a.due_date) comparison = 1;
          else if (!b.due_date) comparison = -1;
          else comparison = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
          break;
        case 'deadline':
          if (!a.deadline && !b.deadline) comparison = 0;
          else if (!a.deadline) comparison = 1;
          else if (!b.deadline) comparison = -1;
          else comparison = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        default:
          comparison = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      return sortOrder === 'desc' ? comparison : -comparison;
    });

    return filtered;
  },
}));
