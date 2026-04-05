export interface SavedMetadata {
  imageId: number;
  sourceUrl: string;
  extractedAt: string;
  generation: {
    prompt: string;
    negativePrompt: string;
    steps: number | null;
    sampler: string | null;
    cfgScale: number | null;
    seed: number | null;
    size: string | null;
    denoisingStrength: number | null;
    model: string | null;
    modelHash: string | null;
  };
  resources: ResourceInfo[];
}

export interface ResourceInfo {
  name: string;
  type: string;
  modelVersionId: number;
  modelId: number;
  filename: string;
  weight: number | null;
  savedTo: string;
  status: 'downloaded' | 'skipped' | 'failed' | 'pending';
  error?: string;
}

export interface DownloadState {
  requestId: string;
  imageId: number;
  status: 'pending' | 'downloading' | 'completed' | 'failed';
  resources: DownloadResourceState[];
  metadata: SavedMetadata | null;
  error?: string;
}

export interface DownloadResourceState {
  name: string;
  type: string;
  modelVersionId: number;
  status: 'pending' | 'downloading' | 'completed' | 'skipped' | 'failed';
  progress: number;
  bytesDownloaded: number;
  totalBytes: number;
  error?: string;
}
