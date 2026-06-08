import { describe, it, expect, beforeEach } from 'vitest';
import useTaskStore from '../store/useTaskStore';

const mockTask = {
  title: 'Test task',
  description: 'A test task',
  priority: 'High' as const,
  assignee: 'Alice',
  dueDate: new Date(Date.now() + 86400000).toISOString(),
  status: 'To Do' as const,
};

describe('Task Store', () => {
  beforeEach(() => {
    useTaskStore.setState({
      tasks: [],
      filterPriority: 'All',
      filterAssignee: 'All',
    });
  });

  it('should add a new task', () => {
    const store = useTaskStore.getState();
    const id = store.addTask(mockTask);

    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Test task');
    expect(tasks[0].priority).toBe('High');
    expect(tasks[0].status).toBe('To Do');
    expect(tasks[0].id).toBe(id);
    expect(tasks[0].createdAt).toBeDefined();
  });

  it('should change task status via moveTask', () => {
    const store = useTaskStore.getState();
    const id = store.addTask(mockTask);

    useTaskStore.getState().moveTask(id, 'Done');

    const tasks = useTaskStore.getState().tasks;
    expect(tasks[0].status).toBe('Done');
  });

  it('should update task fields', () => {
    const store = useTaskStore.getState();
    const id = store.addTask(mockTask);

    useTaskStore.getState().updateTask(id, {
      title: 'Updated title',
      priority: 'Low',
    });

    const task = useTaskStore.getState().getTaskById(id);
    expect(task?.title).toBe('Updated title');
    expect(task?.priority).toBe('Low');
  });

  it('should delete a task', () => {
    const store = useTaskStore.getState();
    store.addTask(mockTask);
    store.addTask({ ...mockTask, title: 'Second task' });

    const allTasks = useTaskStore.getState().tasks;
    const idToDelete = allTasks[0].id;

    useTaskStore.getState().deleteTask(idToDelete);

    const remaining = useTaskStore.getState().tasks;
    expect(remaining).toHaveLength(1);
    expect(remaining[0].title).toBe('Second task');
  });

  it('should filter tasks by priority', () => {
    const store = useTaskStore.getState();
    store.addTask(mockTask);
    store.addTask({
      ...mockTask,
      title: 'Low priority task',
      priority: 'Low',
    });
    store.addTask({
      ...mockTask,
      title: 'Medium priority task',
      priority: 'Medium',
    });

    useTaskStore.getState().setFilterPriority('High');
    const filtered = useTaskStore.getState().getFilteredTasks();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Test task');

    useTaskStore.getState().setFilterPriority('All');
    const all = useTaskStore.getState().getFilteredTasks();
    expect(all).toHaveLength(3);
  });

  it('should filter tasks by assignee', () => {
    const store = useTaskStore.getState();
    store.addTask(mockTask);
    store.addTask({
      ...mockTask,
      title: 'Bob task',
      assignee: 'Bob',
    });

    useTaskStore.getState().setFilterAssignee('Bob');
    const filtered = useTaskStore.getState().getFilteredTasks();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Bob task');

    useTaskStore.getState().setFilterAssignee('All');
    const all = useTaskStore.getState().getFilteredTasks();
    expect(all).toHaveLength(2);
  });

  it('should combine priority and assignee filters', () => {
    const store = useTaskStore.getState();
    store.addTask(mockTask);
    store.addTask({
      ...mockTask,
      title: 'Bob high',
      assignee: 'Bob',
      priority: 'High',
    });
    store.addTask({
      ...mockTask,
      title: 'Bob low',
      assignee: 'Bob',
      priority: 'Low',
    });

    useTaskStore.getState().setFilterPriority('High');
    useTaskStore.getState().setFilterAssignee('Bob');

    const filtered = useTaskStore.getState().getFilteredTasks();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Bob high');
  });
});
