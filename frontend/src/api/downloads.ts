import { get } from './client'
import type { DownloadState } from '../types/metadata'

export function fetchDownloadState(requestId: string): Promise<DownloadState> {
  return get(`/downloads/${requestId}`)
}
