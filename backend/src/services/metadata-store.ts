import fs from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import type { SavedMetadata } from '../types/metadata.js';

export async function saveMetadata(metadata: SavedMetadata, dir: string): Promise<string> {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const filePath = path.join(dir, `${metadata.imageId}.json`);
  await fs.writeFile(filePath, JSON.stringify(metadata, null, 2), 'utf-8');
  return filePath;
}

export async function loadMetadata(imageId: number, dir: string): Promise<SavedMetadata | null> {
  const filePath = path.join(dir, `${imageId}.json`);
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as SavedMetadata;
  } catch {
    return null;
  }
}

export async function listMetadata(dir: string): Promise<SavedMetadata[]> {
  if (!existsSync(dir)) return [];

  const files = await fs.readdir(dir);
  const results: SavedMetadata[] = [];

  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    try {
      const content = await fs.readFile(path.join(dir, file), 'utf-8');
      results.push(JSON.parse(content) as SavedMetadata);
    } catch {
      // skip invalid files
    }
  }

  return results.sort((a, b) =>
    new Date(b.extractedAt).getTime() - new Date(a.extractedAt).getTime()
  );
}
