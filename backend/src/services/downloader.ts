import path from 'node:path';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { CivitaiClient } from './civitai-client.js';
import type { DownloadState, DownloadResourceState, SavedMetadata } from '../types/metadata.js';
import { resolveForgeDir } from '../utils/path-resolver.js';
import { saveMetadata } from './metadata-store.js';
import { config } from '../config.js';

const downloadStates = new Map<string, DownloadState>();

export function getDownloadState(requestId: string): DownloadState | undefined {
  return downloadStates.get(requestId);
}

export function getAllDownloadStates(): DownloadState[] {
  return Array.from(downloadStates.values());
}

export function startDownload(
  imageId: number,
  metadata: SavedMetadata,
  client: CivitaiClient,
  forgeInstallDir: string,
): string {
  const requestId = randomUUID();

  const resourceStates: DownloadResourceState[] = metadata.resources.map((r) => ({
    name: r.name,
    type: r.type,
    modelVersionId: r.modelVersionId,
    status: 'pending',
    progress: 0,
    bytesDownloaded: 0,
    totalBytes: 0,
  }));

  const state: DownloadState = {
    requestId,
    imageId,
    status: 'downloading',
    resources: resourceStates,
    metadata,
  };

  downloadStates.set(requestId, state);

  processDownloads(state, client, forgeInstallDir).catch((err) => {
    state.status = 'failed';
    state.error = String(err);
  });

  return requestId;
}

async function processDownloads(
  state: DownloadState,
  client: CivitaiClient,
  forgeInstallDir: string,
): Promise<void> {
  for (let i = 0; i < state.resources.length; i++) {
    const rs = state.resources[i];
    const metaResource = state.metadata!.resources[i];

    const targetDir = resolveForgeDir(rs.type, forgeInstallDir);
    const destPath = path.join(targetDir, metaResource.filename);

    // Skip if already exists
    if (fs.existsSync(destPath)) {
      rs.status = 'skipped';
      rs.progress = 100;
      metaResource.status = 'skipped';
      metaResource.savedTo = destPath;
      continue;
    }

    rs.status = 'downloading';

    try {
      await client.downloadModel(rs.modelVersionId, destPath, (downloaded, total) => {
        rs.bytesDownloaded = downloaded;
        rs.totalBytes = total;
        rs.progress = total > 0 ? Math.round((downloaded / total) * 100) : 0;
      });

      rs.status = 'completed';
      rs.progress = 100;
      metaResource.status = 'downloaded';
      metaResource.savedTo = destPath;
    } catch (err) {
      rs.status = 'failed';
      rs.error = String(err);
      metaResource.status = 'failed';
      metaResource.error = String(err);
    }
  }

  const hasFailure = state.resources.some((r) => r.status === 'failed');
  state.status = hasFailure ? 'failed' : 'completed';

  // Save metadata JSON
  try {
    const metadataDir = config.metadataDir;
    await saveMetadata(state.metadata!, metadataDir);
  } catch (err) {
    console.error('Failed to save metadata:', err);
  }
}
