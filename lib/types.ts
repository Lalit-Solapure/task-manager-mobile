export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export const CATEGORY_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
];

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  deadline: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  category?: Category;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  category_id?: string;
  due_date?: string;
  deadline?: string;
  tags?: string[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  category_id?: string | null;
  due_date?: string | null;
  deadline?: string | null;
  tags?: string[];
}

export interface CreateCategoryInput {
  name: string;
  color?: string;
  icon?: string;
}

export type SortOption = 'created_at' | 'due_date' | 'deadline' | 'priority' | 'title';
export type SortOrder = 'asc' | 'desc';
export type FilterStatus = 'all' | TaskStatus;
export type FilterPriority = 'all' | Priority;
