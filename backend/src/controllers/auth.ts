import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db/connection';
import { env } from '../config/env';

export async function register(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body;

  if (!username || typeof username !== 'string' || username.trim().length === 0) {
    res.status(400).json({ error: 'Username is required' });
    return;
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }

  const { rows: existing } = await query<{ id: number }>(
    'SELECT id FROM users WHERE username = $1',
    [username.trim()],
  );

  if (existing.length > 0) {
    res.status(400).json({ error: 'Username already taken' });
    return;
  }

  const hashed = bcrypt.hashSync(password, 10);
  const { rows } = await query<{ id: number; username: string }>(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username',
    [username.trim(), hashed],
  );
  const user = rows[0]!;

  const token = jwt.sign(
    { userId: user.id, username: user.username },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions,
  );

  res.status(201).json({ token, user: { id: user.id, username: user.username } });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const { rows } = await query<{ id: number; username: string; password: string }>(
    'SELECT * FROM users WHERE username = $1',
    [username],
  );
  const user = rows[0];

  if (!user) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const token = jwt.sign(
    { userId: user.id, username: user.username },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions,
  );

  res.json({ token, user: { id: user.id, username: user.username } });
}
