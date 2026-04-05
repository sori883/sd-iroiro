import { post } from './client'

interface ExtractRequest {
  url: string
  download: boolean
}

export function extractImage(params: ExtractRequest) {
  return post<{ requestId?: string; imageId: number; status: string; metadata: unknown }>(
    '/images/extract',
    params,
  )
}
