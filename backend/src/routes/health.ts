import { Hono } from 'hono';
import fs from 'node:fs';
import { config } from '../config.js';

const app = new Hono();

app.get('/health', (c) => {
  const forgeExists = fs.existsSync(config.forgeInstallDir);
  return c.json({
    status: 'ok',
    forgeInstallDir: config.forgeInstallDir,
    forgeExists,
    port: config.port,
  });
});

export const healthRoutes = app;
