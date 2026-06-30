import request from 'supertest';
import { createApp } from '../src/app';
import { pool, query } from '../src/db/connection';
import { migrate } from '../src/db/migrate';

let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-value';
  app = createApp();
  await migrate();
});

beforeEach(async () => {
  await query('DELETE FROM tasks');
  await query('DELETE FROM users');
});

afterAll(async () => {
  await pool.end();
});

describe('POST /auth/register', () => {
  test('creates a user and returns 201 with token', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'alice', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({ username: 'alice' });
    expect(res.body.user).toHaveProperty('id');
  });

  test('returns 400 when username is missing', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when password is too short', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'bob', password: '12345' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when username is already taken', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'duplicate', password: 'password123' });

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'duplicate', password: 'otherpass123' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'loginuser', password: 'password123' });
  });

  test('returns 200 with token for valid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'loginuser', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('returns 401 for invalid password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'loginuser', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });
});

describe('Tasks CRUD', () => {
  let token: string;

  beforeEach(async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'taskowner', password: 'password123' });
    token = res.body.token;
  });

  test('POST /tasks — unauthenticated returns 401', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'hacked task' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('POST /tasks — missing title returns 400', async () => {
    const res = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'missing title' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('POST /tasks — creates a task and returns 201', async () => {
    const res = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My task', description: 'Something to do', status: 'in_progress' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('My task');
    expect(res.body.description).toBe('Something to do');
    expect(res.body.status).toBe('in_progress');
  });

  test('GET /tasks — lists tasks', async () => {
    const res = await request(app).get('/tasks');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  test('GET /tasks/:id — returns a task', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Specific task' });

    const res = await request(app).get(`/tasks/${createRes.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Specific task');
  });

  test('GET /tasks/:id — non-existent returns 404', async () => {
    const res = await request(app).get('/tasks/99999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('PUT /tasks/:id — updates a task', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Before update' });

    const res = await request(app)
      .put(`/tasks/${createRes.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'After update', status: 'completed' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('After update');
    expect(res.body.status).toBe('completed');
  });

  test('PUT /tasks/:id — unauthenticated returns 401', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Protected task' });

    const res = await request(app)
      .put(`/tasks/${createRes.body.id}`)
      .send({ title: 'No auth' });

    expect(res.status).toBe(401);
  });

  test('DELETE /tasks/:id — deletes a task', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'To delete' });

    const res = await request(app)
      .delete(`/tasks/${createRes.body.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Task deleted');

    const getRes = await request(app).get(`/tasks/${createRes.body.id}`);
    expect(getRes.status).toBe(404);
  });

  test('DELETE /tasks/:id — unauthenticated returns 401', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Another task' });

    const res = await request(app).delete(`/tasks/${createRes.body.id}`);
    expect(res.status).toBe(401);
  });
});

describe('Query parameter filtering', () => {
  let token: string;

  beforeEach(async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'filteruser', password: 'password123' });
    token = res.body.token;

    await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Pending task', status: 'pending' });

    await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Completed task', status: 'completed' });
  });

  test('GET /tasks?status=completed filters correctly', async () => {
    const res = await request(app).get('/tasks?status=completed');
    expect(res.status).toBe(200);
    expect(res.body.every((t: { status: string }) => t.status === 'completed')).toBe(true);
  });
});
