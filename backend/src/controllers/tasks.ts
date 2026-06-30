import { Request, Response } from 'express';
import { query } from '../db/connection';

const VALID_STATUSES = ['pending', 'in_progress', 'completed'] as const;

export async function listTasks(req: Request, res: Response): Promise<void> {
  const { status, sort } = req.query;
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (typeof status === 'string' && VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
    conditions.push('status = $1');
    params.push(status);
  }

  const orderBy =
    sort === '-created_at' ? 'ORDER BY created_at DESC' :
    sort === 'created_at' ? 'ORDER BY created_at ASC' :
    'ORDER BY created_at DESC';

  const sql = `SELECT * FROM tasks${conditions.length > 0 ? ' WHERE ' + conditions.join(' AND ') : ''} ${orderBy}`;
  const { rows } = await query(sql, params);
  res.json(rows);
}

export async function getTask(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const { rows } = await query('SELECT * FROM tasks WHERE id = $1', [id]);
  const task = rows[0];

  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  res.json(task);
}

export async function createTask(req: Request, res: Response): Promise<void> {
  const { title, description, status } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  const taskStatus =
    typeof status === 'string' && VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])
      ? status
      : 'pending';

  const { rows } = await query(
    'INSERT INTO tasks (title, description, status, user_id) VALUES ($1, $2, $3, $4) RETURNING *',
    [title.trim(), description || '', taskStatus, req.user!.userId],
  );

  res.status(201).json(rows[0]);
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const { rows: existing } = await query('SELECT * FROM tasks WHERE id = $1', [id]);
  const task = existing[0];

  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const { title, description, status } = req.body;
  const newTitle = typeof title === 'string' && title.trim().length > 0 ? title.trim() : task.title;
  const newDescription = typeof description === 'string' ? description : task.description;
  const newStatus =
    typeof status === 'string' && VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])
      ? status
      : task.status;

  const { rows } = await query(
    "UPDATE tasks SET title = $1, description = $2, status = $3, updated_at = NOW() WHERE id = $4 RETURNING *",
    [newTitle, newDescription, newStatus, id],
  );

  res.json(rows[0]);
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const { rows } = await query('SELECT id FROM tasks WHERE id = $1', [id]);

  if (rows.length === 0) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  await query('DELETE FROM tasks WHERE id = $1', [id]);
  res.json({ message: 'Task deleted' });
}
