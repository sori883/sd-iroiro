import { get, post } from './client'
import type { Txt2ImgRequest, Txt2ImgResponse, ProgressResponse } from '../types/generation'

export function txt2img(params: Txt2ImgRequest): Promise<Txt2ImgResponse> {
  return post('/generate', params)
}

export function adjustPrompt(prompt: string, negativePrompt: string, instruction: string) {
  return post<{ adjustedPrompt: string; adjustedNegativePrompt: string }>(
    '/generate/prompt-adjust',
    { prompt, negativePrompt, instruction },
  )
}

export function fetchProgress(): Promise<ProgressResponse> {
  return get('/generate/progress')
}
