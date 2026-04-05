import { get } from './client'

export interface GalleryImage {
  filename: string
  path: string
  subdir: string
  modifiedAt: string
  size: number
}

export function fetchGalleryImages(): Promise<GalleryImage[]> {
  return get('/gallery')
}

export function getImageUrl(imagePath: string): string {
  // Encode each path segment but keep / intact
  const encoded = imagePath.split('/').map(encodeURIComponent).join('/')
  return `/api/gallery/image/${encoded}`
}
