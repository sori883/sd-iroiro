import { Hono } from 'hono';
import { getDownloadState, getAllDownloadStates } from '../services/downloader.js';

const app = new Hono();

app.get('/', (c) => {
  return c.json(getAllDownloadStates());
});

app.get('/:requestId', (c) => {
  const { requestId } = c.req.param();
  const state = getDownloadState(requestId);

  if (!state) {
    return c.json({ error: 'Download not found' }, 404);
  }

  return c.json(state);
});

export const downloadRoutes = app;
