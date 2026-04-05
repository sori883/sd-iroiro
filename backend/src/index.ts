import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { config } from './config.js';
import { imageRoutes } from './routes/images.js';
import { downloadRoutes } from './routes/downloads.js';
import { healthRoutes } from './routes/health.js';
import { metadataRoutes } from './routes/metadata.js';
import { generateRoutes } from './routes/generate.js';
import { forgeRoutes } from './routes/forge.js';
import { galleryRoutes } from './routes/gallery.js';

const app = new Hono();

app.use('*', cors());

app.route('/api/images', imageRoutes);
app.route('/api/downloads', downloadRoutes);
app.route('/api/metadata', metadataRoutes);
app.route('/api/generate', generateRoutes);
app.route('/api/forge', forgeRoutes);
app.route('/api/gallery', galleryRoutes);
app.route('/api', healthRoutes);

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`CivitAI Downloader running on http://localhost:${info.port}`);
});
