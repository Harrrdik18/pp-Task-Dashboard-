import { createApp } from './app';
import { pool } from './db/connection';
import { migrate } from './db/migrate';
import { env } from './config/env';

async function main(): Promise<void> {
  await migrate();

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });

  function shutdown(): void {
    server.close(() => {
      pool.end().then(() => process.exit(0));
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
