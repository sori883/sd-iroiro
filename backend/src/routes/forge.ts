import { Hono } from 'hono';
import { ForgeClient } from '../services/forge-client.js';

const app = new Hono();
const forge = new ForgeClient();

app.get('/models', async (c) => {
  try {
    const models = await forge.getModels();
    return c.json(models);
  } catch {
    return c.json([], 200);
  }
});

app.get('/loras', async (c) => {
  try {
    const loras = await forge.getLoras();
    return c.json(loras);
  } catch {
    return c.json([], 200);
  }
});

app.get('/samplers', async (c) => {
  try {
    const samplers = await forge.getSamplers();
    return c.json(samplers);
  } catch {
    return c.json([], 200);
  }
});

export const forgeRoutes = app;
