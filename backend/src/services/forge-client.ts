import { config } from '../config.js';

export class ForgeClient {
  private baseUrl = config.forgeApiUrl;

  async unloadCheckpoint(): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/sdapi/v1/unload-checkpoint`, { method: 'POST' });
    } catch { /* ignore */ }
  }

  async reloadCheckpoint(): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/sdapi/v1/reload-checkpoint`, { method: 'POST' });
    } catch { /* ignore */ }
  }

  async txt2img(params: Txt2ImgRequest): Promise<Txt2ImgResponse> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/txt2img`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error(`Forge txt2img error: ${res.status}`);
    return (await res.json()) as Txt2ImgResponse;
  }

  async getProgress(): Promise<ProgressResponse> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/progress`);
    if (!res.ok) throw new Error(`Forge progress error: ${res.status}`);
    return (await res.json()) as ProgressResponse;
  }

  async getModels(): Promise<unknown[]> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/sd-models`);
    if (!res.ok) throw new Error(`Forge models error: ${res.status}`);
    return (await res.json()) as unknown[];
  }

  async getLoras(): Promise<unknown[]> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/loras`);
    if (!res.ok) throw new Error(`Forge loras error: ${res.status}`);
    return (await res.json()) as unknown[];
  }

  async getSamplers(): Promise<unknown[]> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/samplers`);
    if (!res.ok) throw new Error(`Forge samplers error: ${res.status}`);
    return (await res.json()) as unknown[];
  }
}

export interface Txt2ImgRequest {
  prompt: string;
  negative_prompt: string;
  steps: number;
  sampler_name: string;
  scheduler: string;
  cfg_scale: number;
  width: number;
  height: number;
  seed: number;
  batch_size: number;
  n_iter: number;
  denoising_strength?: number;
  save_images?: boolean;
  override_settings?: {
    sd_model_checkpoint?: string;
  };
}

export interface Txt2ImgResponse {
  images: string[];
  parameters: Record<string, unknown>;
  info: string;
}

export interface ProgressResponse {
  progress: number;
  eta_relative: number;
  state: {
    skipped: boolean;
    interrupted: boolean;
    job: string;
    job_count: number;
    job_no: number;
    sampling_step: number;
    sampling_steps: number;
  };
  current_image: string | null;
}
