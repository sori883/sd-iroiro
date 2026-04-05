import { get } from './client'

export function fetchModels(): Promise<{ title: string; model_name: string }[]> {
  return get('/forge/models')
}

export function fetchLoras(): Promise<{ name: string; alias: string }[]> {
  return get('/forge/loras')
}

export function fetchSamplers(): Promise<{ name: string }[]> {
  return get('/forge/samplers')
}
