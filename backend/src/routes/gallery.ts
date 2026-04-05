import { Hono } from 'hono';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';

const app = new Hono();

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

interface ImageEntry {
  filename: string;
  path: string;
  subdir: string;
  modifiedAt: string;
  size: number;
}

async function scanDir(dir: string, subdir: string = ''): Promise<ImageEntry[]> {
  const entries: ImageEntry[] = [];
  const fullDir = path.join(dir, subdir);

  if (!fs.existsSync(fullDir)) return entries;

  const items = await fsp.readdir(fullDir, { withFileTypes: true });

  for (const item of items) {
    const rel = path.join(subdir, item.name);
    if (item.isDirectory()) {
      const sub = await scanDir(dir, rel);
      entries.push(...sub);
    } else if (IMAGE_EXTENSIONS.has(path.extname(item.name).toLowerCase())) {
      const stat = await fsp.stat(path.join(fullDir, item.name));
      entries.push({
        filename: item.name,
        path: rel.replace(/\\/g, '/'),
        subdir: subdir.replace(/\\/g, '/'),
        modifiedAt: stat.mtime.toISOString(),
        size: stat.size,
      });
    }
  }

  return entries;
}

// GET /api/gallery - list images
app.get('/', async (c) => {
  const outputsDir = path.join(config.forgeInstallDir, 'outputs');
  const images = await scanDir(outputsDir);
  images.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
  return c.json(images);
});

// GET /api/gallery/image/:path - serve image file
app.get('/image/*', async (c) => {
  const imagePath = c.req.path.replace('/api/gallery/image/', '');
  const decoded = decodeURIComponent(imagePath);
  const fullPath = path.join(config.forgeInstallDir, 'outputs', decoded);

  if (!fs.existsSync(fullPath)) {
    return c.json({ error: 'Image not found' }, 404);
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };

  const stat = await fsp.stat(fullPath);
  const stream = fs.createReadStream(fullPath);
  const webStream = new ReadableStream({
    start(controller) {
      stream.on('data', (chunk) => controller.enqueue(chunk));
      stream.on('end', () => controller.close());
      stream.on('error', (err) => controller.error(err));
    },
  });

  return new Response(webStream, {
    headers: {
      'Content-Type': contentType[ext] || 'application/octet-stream',
      'Content-Length': String(stat.size),
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

export const galleryRoutes = app;
