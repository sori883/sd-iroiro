<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { fetchGalleryImages, getImageUrl, type GalleryImage } from '../api/gallery'

const images = ref<GalleryImage[]>([])
const loading = ref(false)
const selectedImage = ref<GalleryImage | null>(null)
const filterSubdir = ref('')

onMounted(() => loadImages())

async function loadImages() {
  loading.value = true
  try {
    images.value = await fetchGalleryImages()
  } finally {
    loading.value = false
  }
}

const subdirs = computed(() => {
  const dirs = new Set(images.value.map(i => i.subdir).filter(Boolean))
  return ['', ...Array.from(dirs).sort()]
})

const filteredImages = computed(() => {
  if (!filterSubdir.value) return images.value
  return images.value.filter(i => i.subdir === filterSubdir.value)
})

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  const kb = bytes / 1024
  if (kb < 1024) return kb.toFixed(1) + ' KB'
  return (kb / 1024).toFixed(1) + ' MB'
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString()
}
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 style="margin: 0;">Gallery</h2>
      <div style="display: flex; gap: 8px; align-items: center;">
        <select v-model="filterSubdir" style="width: 200px;">
          <option value="">All ({{ images.length }})</option>
          <option v-for="dir in subdirs.slice(1)" :key="dir" :value="dir">
            {{ dir }} ({{ images.filter(i => i.subdir === dir).length }})
          </option>
        </select>
        <button @click="loadImages" :disabled="loading">Reload</button>
      </div>
    </div>

    <div v-if="loading" class="card" style="color: #888;">Loading...</div>

    <div v-else-if="filteredImages.length === 0" class="card" style="color: #888;">
      No images found.
    </div>

    <div v-else class="gallery-grid">
      <div
        v-for="img in filteredImages"
        :key="img.path"
        class="gallery-item"
        @click="selectedImage = img"
      >
        <img :src="getImageUrl(img.path)" :alt="img.filename" loading="lazy" />
        <div class="gallery-info">
          <span class="gallery-name">{{ img.filename }}</span>
          <span class="gallery-meta">{{ formatSize(img.size) }}</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="selectedImage" class="overlay" @click.self="selectedImage = null">
      <div class="modal-content">
        <img :src="getImageUrl(selectedImage.path)" :alt="selectedImage.filename" class="modal-img" />
        <div class="modal-info">
          <p>{{ selectedImage.filename }}</p>
          <p style="color: #888; font-size: 0.8rem;">
            {{ selectedImage.subdir }} | {{ formatSize(selectedImage.size) }} | {{ formatDate(selectedImage.modifiedAt) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.gallery-item {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background: #1a1a2e;
  transition: transform 0.2s;
}

.gallery-item:hover {
  transform: scale(1.02);
}

.gallery-item img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  display: block;
}

.gallery-info {
  padding: 6px 8px;
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
}

.gallery-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.gallery-meta {
  color: #888;
  flex-shrink: 0;
  margin-left: 8px;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  cursor: pointer;
}

.modal-content {
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.modal-img {
  max-width: 90vw;
  max-height: 80vh;
  border-radius: 8px;
  object-fit: contain;
}

.modal-info {
  margin-top: 12px;
  text-align: center;
}
</style>
