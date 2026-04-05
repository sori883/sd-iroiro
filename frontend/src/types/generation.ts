export interface Txt2ImgRequest {
  prompt: string
  negative_prompt: string
  steps: number
  sampler_name: string
  scheduler: string
  cfg_scale: number
  width: number
  height: number
  seed: number
  batch_size: number
  n_iter: number
  denoising_strength?: number
  save_images?: boolean
  override_settings?: {
    sd_model_checkpoint?: string
  }
}

export interface Txt2ImgResponse {
  images: string[]
  parameters: Record<string, unknown>
  info: string
}

export interface ProgressResponse {
  progress: number
  eta_relative: number
  state: {
    skipped: boolean
    interrupted: boolean
    job: string
    job_count: number
    job_no: number
    sampling_step: number
    sampling_steps: number
  }
  current_image: string | null
}
