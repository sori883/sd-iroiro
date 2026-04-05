import { Hono } from 'hono';
import { config } from '../config.js';
import { listMetadata, loadMetadata } from '../services/metadata-store.js';

const app = new Hono();

app.get('/', async (c) => {
  const metadata = await listMetadata(config.metadataDir);
  return c.json(metadata);
});

app.get('/:imageId', async (c) => {
  const imageId = Number(c.req.param('imageId'));
  if (isNaN(imageId)) return c.json({ error: 'Invalid imageId' }, 400);

  const metadata = await loadMetadata(imageId, config.metadataDir);
  if (!metadata) return c.json({ error: 'Metadata not found' }, 404);

  return c.json(metadata);
});

export const metadataRoutes = app;
