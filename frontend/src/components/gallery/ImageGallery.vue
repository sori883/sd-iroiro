<script setup lang="ts">
import { ref } from 'vue'
import ImageModal from './ImageModal.vue'

defineProps<{ images: string[] }>()

const selectedImage = ref<string | null>(null)
</script>

<template>
  <div>
    <div class="gallery-grid">
      <div
        v-for="(img, i) in images"
        :key="i"
        class="gallery-item"
        @click="selectedImage = img"
      >
        <img :src="'data:image/png;base64,' + img" alt="Generated image" />
      </div>
    </div>
    <ImageModal
      v-if="selectedImage"
      :image="selectedImage"
      @close="selectedImage = null"
    />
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
  transition: transform 0.2s;
}

.gallery-item:hover {
  transform: scale(1.02);
}

.gallery-item img {
  width: 100%;
  height: auto;
  display: block;
}
</style>
