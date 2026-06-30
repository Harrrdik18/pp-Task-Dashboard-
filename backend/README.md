# Task Dashboard API — Step 2

REST API for a task-management resource built with Express, TypeScript, and PostgreSQL.

## Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your `DATABASE_URL`:

```
DATABASE_URL=postgresql://postgres:password@host:5432/dbname
```

Then run:

```bash
npm run migrate    # create tables
npm run dev        # start server on :3000
npm test           # 17 integration tests
```

## API Endpoints

| Method   | Path             | Auth | Description                                     |
| -------- | ---------------- | ---- | ----------------------------------------------- |
| `POST`   | `/auth/register` | No   | Create user, returns JWT                        |
| `POST`   | `/auth/login`    | No   | Log in, returns JWT                             |
| `GET`    | `/tasks`         | No   | List tasks (`?status=pending&sort=-created_at`) |
| `GET`    | `/tasks/:id`     | No   | Get a single task                               |
| `POST`   | `/tasks`         | JWT  | Create a task                                   |
| `PUT`    | `/tasks/:id`     | JWT  | Update a task                                   |
| `DELETE` | `/tasks/:id`     | JWT  | Delete a task                                   |

### Authentication Flow

1. Call `POST /auth/register` or `POST /auth/login` with `{ username, password }`
2. Receive `{ token, user }` in response
3. Include the token in subsequent requests: `Authorization: Bearer <token>`

Unauthenticated requests to write endpoints return **401** `{ error: "..." }`.

### Error Format

All errors follow a consistent shape:

```json
{ "error": "Human-readable message" }
```

Status codes: 200, 201, 400, 401, 404, 500.

## Database Schema

**users**

| Column     | Type           | Constraints              |
| ---------- | -------------- | ------------------------ |
| id         | `SERIAL`       | `PRIMARY KEY`            |
| username   | `VARCHAR(255)` | `UNIQUE NOT NULL`        |
| password   | `TEXT`         | `NOT NULL` (bcrypt hash) |
| created_at | `TIMESTAMP`    | `DEFAULT NOW()`          |

**tasks**

| Column      | Type        | Constraints                                                    |
| ----------- | ----------- | -------------------------------------------------------------- |
| id          | `SERIAL`    | `PRIMARY KEY`                                                  |
| title       | `TEXT`      | `NOT NULL`                                                     |
| description | `TEXT`      | `DEFAULT ''`                                                   |
| status      | `TEXT`      | `DEFAULT 'pending' CHECK('pending','in_progress','completed')` |
| user_id     | `INTEGER`   | `NOT NULL REFERENCES users(id)`                                |
| created_at  | `TIMESTAMP` | `DEFAULT NOW()`                                                |
| updated_at  | `TIMESTAMP` | `DEFAULT NOW()`                                                |

Schema is auto-created on startup via `src/db/migrate.ts` — no manual setup needed.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── env.ts              # Environment variable loading
│   ├── controllers/
│   │   ├── auth.ts             # Register / login handlers
│   │   └── tasks.ts            # Task CRUD handlers
│   ├── db/
│   │   ├── connection.ts       # pg.Pool + query helper
│   │   └── migrate.ts          # Table creation DDL
│   ├── middleware/
│   │   ├── auth.ts             # JWT verification middleware
│   │   └── errorHandler.ts     # Global error handler
│   ├── routes/
│   │   ├── auth.ts             # /auth routes
│   │   └── tasks.ts            # /tasks routes
│   ├── app.ts                  # Express app factory
│   └── server.ts               # Entry point
├── tests/
│   └── api.test.ts             # 17 integration tests
├── .env.example                # Documented environment variables
├── jest.config.ts
├── package.json
└── tsconfig.json               # strict mode
```

## Key Decisions

### Express over Fastify

Express is the more widely adopted framework. For a project of this scope the performance difference is negligible, and Express's larger ecosystem means fewer surprises.

### pg over better-sqlite3

The original spec recommended `better-sqlite3`, but it requires `node-gyp` and Visual Studio C++ build tools which aren't available on this Windows machine. `pg` is a pure-JavaScript PostgreSQL client with zero native compilation. When the user opted for PostgreSQL (Supabase), this became the natural choice.

### bcryptjs over bcrypt

`bcrypt` also requires native compilation. `bcryptjs` is a drop-in replacement with the same API but pure JavaScript — no build tools needed.

### express-async-errors

Express 4 does not catch promise rejections from async route handlers. Without this, every async handler would need a `try/catch` with `next(err)`. `express-async-errors` patches Express's prototype to route rejected promises to the error handler automatically.

### JWT payload scoping

Tokens contain only `{ userId, username }` — no password hashes, no roles, no personal data. This follows the principle of least exposure; the backend looks up all other data from the database on each request.

### Test isolation

Each test suite's `beforeEach` truncates both tables (`DELETE FROM tasks; DELETE FROM users`). This guarantees tests are fully independent and can run in any order without leaking state.

## AI Usage

the AI was used for:

- **Generating boilerplate** — initial Express app scaffold, file structure, middleware, and test setup
- **Test coverage** — writing integration tests and verifying behaviour edge cases (401, 400, 404 responses)
- **Error handling** — implementing consistent JSON error responses and status codes across all endpoints

All AI-generated code was reviewed and validated by running the full test suite (`npm test` — 17/17 passing) and TypeScript type checking (`tsc --noEmit` — zero errors).
