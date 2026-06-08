/*
  State Management Choice: Zustand
  Zustand was chosen over React Context for the following reasons:
  1. Minimal boilerplate — no provider wrappers, no reducer boilerplate
  2. Selective subscriptions — components only re-render when their consumed slice changes
  3. Works outside React components (useful for tests)
  4. Built-in middleware support (persist, devtools, etc.)
  5. Simpler mental model — a plain store with mutations instead of dispatch/action patterns
*/

import { create } from 'zustand';
import type { Task, Priority, Status } from '../types/task';
import { mockTasks, assignees as mockAssignees } from '../mocks/mockData';

interface TaskState {
  tasks: Task[];
  filterPriority: Priority | 'All';
  filterAssignee: string | 'All';
  assignees: string[];

  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => string;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newStatus: Status) => void;
  setFilterPriority: (priority: Priority | 'All') => void;
  setFilterAssignee: (assignee: string | 'All') => void;

  getFilteredTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
}

let nextId = 7;

const useTaskStore = create<TaskState>((set, get) => ({
  tasks: mockTasks,
  filterPriority: 'All',
  filterAssignee: 'All',
  assignees: mockAssignees,

  addTask: (task) => {
    const id = String(nextId++);
    const newTask: Task = {
      ...task,
      id,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
    return id;
  },

  updateTask: (id, updates) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  },

  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));
  },

  moveTask: (taskId, newStatus) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
    }));
  },

  setFilterPriority: (priority) => set({ filterPriority: priority }),
  setFilterAssignee: (assignee) => set({ filterAssignee: assignee }),

  getFilteredTasks: () => {
    const { tasks, filterPriority, filterAssignee } = get();
    return tasks.filter((task) => {
      if (filterPriority !== 'All' && task.priority !== filterPriority) return false;
      if (filterAssignee !== 'All' && task.assignee !== filterAssignee) return false;
      return true;
    });
  },

  getTaskById: (id) => {
    return get().tasks.find((t) => t.id === id);
  },
}));

export default useTaskStore;
