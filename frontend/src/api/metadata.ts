import { get } from './client'
import type { SavedMetadata } from '../types/metadata'

export function fetchMetadataList(): Promise<SavedMetadata[]> {
  return get('/metadata')
}

export function fetchMetadata(imageId: number): Promise<SavedMetadata> {
  return get(`/metadata/${imageId}`)
}
