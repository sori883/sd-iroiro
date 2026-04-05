export interface CivitaiImageResponse {
  items: CivitaiImageItem[];
  metadata: {
    totalItems?: number;
    currentPage?: number;
    pageSize?: number;
    totalPages?: number;
    nextPage?: string;
  };
}

export interface CivitaiImageItem {
  id: number;
  url: string;
  hash: string;
  width: number;
  height: number;
  nsfw: boolean;
  nsfwLevel: number;
  createdAt: string;
  postId: number;
  username: string;
  meta: CivitaiImageMeta | null;
  modelVersionIds?: number[];
}

export interface CivitaiImageMeta {
  prompt?: string;
  negativePrompt?: string;
  steps?: number;
  sampler?: string;
  cfgScale?: number;
  seed?: number;
  Size?: string;
  'Model'?: string;
  'Model hash'?: string;
  'Denoising strength'?: number;
  'Lora hashes'?: string;
  'Hires upscaler'?: string;
  'Hires steps'?: number;
  'Hires upscale'?: number;
  resources?: CivitaiMetaResource[];
  civitaiResources?: CivitaiResourceRef[];
  [key: string]: unknown;
}

export interface CivitaiMetaResource {
  hash?: string;
  name?: string;
  type?: string;
  weight?: number;
}

export interface CivitaiResourceRef {
  type: string;
  weight?: number;
  modelVersionId: number;
}

export interface CivitaiModelVersion {
  id: number;
  modelId: number;
  name: string;
  baseModel: string;
  downloadUrl: string;
  model: {
    name: string;
    type: string;
  };
  files: CivitaiFile[];
}

export interface CivitaiFile {
  id: number;
  name: string;
  sizeKB: number;
  downloadUrl: string;
  hashes?: {
    AutoV1?: string;
    AutoV2?: string;
    SHA256?: string;
    CRC32?: string;
    BLAKE3?: string;
  };
  metadata?: {
    fp?: string;
    size?: string;
    format?: string;
  };
  primary?: boolean;
}
