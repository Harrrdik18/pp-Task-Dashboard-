export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'To Do' | 'In Progress' | 'Done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  assignee: string;
  dueDate: string;
  status: Status;
  createdAt: string;
}

export const PRIORITY_VALUES: Priority[] = ['Low', 'Medium', 'High'];
export const STATUS_VALUES: Status[] = ['To Do', 'In Progress', 'Done'];
