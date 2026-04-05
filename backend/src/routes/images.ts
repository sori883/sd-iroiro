import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { config } from '../config.js';
import { CivitaiClient } from '../services/civitai-client.js';
import { parseResources, parseGeneration } from '../services/metadata-parser.js';
import { startDownload } from '../services/downloader.js';
import { parseImageId } from '../utils/url-parser.js';
import type { SavedMetadata, ResourceInfo } from '../types/metadata.js';

const app = new Hono();
const client = new CivitaiClient(config.civitaiApiKey);

const extractSchema = z.object({
  url: z.string().min(1),
  download: z.boolean().default(false),
});

app.post('/extract', zValidator('json', extractSchema), async (c) => {
  const { url, download } = c.req.valid('json');

  let imageId: number;
  try {
    imageId = parseImageId(url);
  } catch (e) {
    return c.json({ error: String(e) }, 400);
  }

  const image = await client.getImageMetadata(imageId);

  const generation = parseGeneration(image);
  const resources = await parseResources(image, client);

  const resourceInfos: ResourceInfo[] = resources.map((r) => ({
    name: r.name,
    type: r.type,
    modelVersionId: r.modelVersionId,
    modelId: r.modelId,
    filename: r.filename,
    weight: r.weight,
    savedTo: '',
    status: 'pending' as const,
  }));

  const metadata: SavedMetadata = {
    imageId,
    sourceUrl: url,
    extractedAt: new Date().toISOString(),
    generation,
    resources: resourceInfos,
  };

  if (download) {
    const requestId = startDownload(imageId, metadata, client, config.forgeInstallDir);
    return c.json({ requestId, imageId, status: 'downloading', metadata });
  }

  return c.json({ imageId, status: 'extracted', metadata });
});

export const imageRoutes = app;
