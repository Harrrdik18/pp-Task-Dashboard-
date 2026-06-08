import type { Task } from '../types/task';

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const nextWeek = new Date(today);
nextWeek.setDate(nextWeek.getDate() + 7);
const lastWeek = new Date(today);
lastWeek.setDate(lastWeek.getDate() - 7);

export const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Design landing page mockup',
    description: 'Create wireframes and high-fidelity mockups for the new landing page.',
    priority: 'High',
    assignee: 'Alice',
    dueDate: tomorrow.toISOString(),
    status: 'To Do',
    createdAt: lastWeek.toISOString(),
  },
  {
    id: '2',
    title: 'Implement authentication flow',
    description: 'Set up JWT-based auth with login, register, and token refresh.',
    priority: 'High',
    assignee: 'Bob',
    dueDate: nextWeek.toISOString(),
    status: 'In Progress',
    createdAt: lastWeek.toISOString(),
  },
  {
    id: '3',
    title: 'Write API documentation',
    description: 'Document all REST endpoints using OpenAPI spec.',
    priority: 'Low',
    assignee: 'Alice',
    dueDate: tomorrow.toISOString(),
    status: 'Done',
    createdAt: lastWeek.toISOString(),
  },
  {
    id: '4',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment.',
    priority: 'Medium',
    assignee: 'Bob',
    dueDate: nextWeek.toISOString(),
    status: 'To Do',
    createdAt: lastWeek.toISOString(),
  },
  {
    id: '5',
    title: 'Fix navigation bug on mobile',
    description: 'Hamburger menu does not close on route change in mobile view.',
    priority: 'Medium',
    assignee: 'Charlie',
    dueDate: nextWeek.toISOString(),
    status: 'In Progress',
    createdAt: lastWeek.toISOString(),
  },
  {
    id: '6',
    title: 'Database indexing optimization',
    description: 'Analyze slow queries and add appropriate indexes.',
    priority: 'Low',
    assignee: 'Charlie',
    dueDate: tomorrow.toISOString(),
    status: 'Done',
    createdAt: lastWeek.toISOString(),
  },
];

export const assignees: string[] = ['Alice', 'Bob', 'Charlie'];
