import type {
  CivitaiImageResponse,
  CivitaiImageItem,
  CivitaiModelVersion,
} from '../types/civitai.js';

export class CivitaiClient {
  private baseUrl = 'https://civitai.com/api/v1';

  constructor(private apiKey: string) {}

  private async fetchWithRetry(url: string, retries = 3): Promise<Response> {
    for (let i = 0; i < retries; i++) {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
      });

      if (res.status === 429) {
        const wait = Math.pow(2, i) * 1000;
        console.log(`Rate limited, retrying in ${wait}ms...`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }

      if (!res.ok) {
        throw new Error(`CivitAI API error: ${res.status} ${res.statusText} (${url})`);
      }

      return res;
    }
    throw new Error(`CivitAI API: max retries exceeded (${url})`);
  }

  async getImageMetadata(imageId: number): Promise<CivitaiImageItem> {
    // Use list endpoint with nsfw=true to include NSFW images
    const res = await this.fetchWithRetry(
      `${this.baseUrl}/images?imageId=${imageId}&nsfw=true`,
    );
    const data = (await res.json()) as CivitaiImageResponse;

    if (!data.items || data.items.length === 0) {
      throw new Error(`Image not found: ${imageId}`);
    }

    return data.items[0];
  }

  async getModelVersion(modelVersionId: number): Promise<CivitaiModelVersion> {
    const res = await this.fetchWithRetry(`${this.baseUrl}/model-versions/${modelVersionId}`);
    return (await res.json()) as CivitaiModelVersion;
  }

  async getModelVersionByHash(hash: string): Promise<CivitaiModelVersion> {
    const res = await this.fetchWithRetry(`${this.baseUrl}/model-versions/by-hash/${hash}`);
    return (await res.json()) as CivitaiModelVersion;
  }

  async downloadModel(
    modelVersionId: number,
    destPath: string,
    onProgress?: (downloaded: number, total: number) => void,
  ): Promise<void> {
    const url = `${this.baseUrl.replace('/api/v1', '')}/api/download/models/${modelVersionId}?token=${this.apiKey}`;
    const res = await fetch(url, { redirect: 'follow' });

    if (!res.ok) {
      throw new Error(`Download failed: ${res.status} ${res.statusText}`);
    }

    const totalBytes = Number(res.headers.get('content-length')) || 0;
    let downloadedBytes = 0;

    const { createWriteStream } = await import('node:fs');
    const { Readable } = await import('node:stream');
    const { pipeline } = await import('node:stream/promises');

    const tmpPath = destPath + '.tmp';

    const body = res.body;
    if (!body) throw new Error('No response body');

    const nodeStream = Readable.fromWeb(body as never);

    const transform = new (await import('node:stream')).Transform({
      transform(chunk, _encoding, callback) {
        downloadedBytes += chunk.length;
        onProgress?.(downloadedBytes, totalBytes);
        callback(null, chunk);
      },
    });

    await pipeline(nodeStream, transform, createWriteStream(tmpPath));

    const fs = await import('node:fs/promises');
    await fs.rename(tmpPath, destPath);
  }
}
