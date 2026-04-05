<script setup lang="ts">
import type { SavedMetadata } from '../../types/metadata'

defineProps<{ items: SavedMetadata[] }>()
const emit = defineEmits<{ select: [imageId: number] }>()

function excerpt(text: string, max = 80): string {
  return text.length > max ? text.slice(0, max) + '...' : text
}
</script>

<template>
  <div>
    <div
      v-for="item in items"
      :key="item.imageId"
      class="card metadata-card"
      @click="emit('select', item.imageId)"
    >
      <div class="meta-header">
        <span class="meta-id">#{{ item.imageId }}</span>
        <span class="meta-date">{{ new Date(item.extractedAt).toLocaleDateString() }}</span>
      </div>
      <p class="meta-prompt">{{ excerpt(item.generation.prompt) }}</p>
      <div class="meta-resources">
        <span v-for="r in item.resources.slice(0, 3)" :key="r.modelVersionId" class="meta-tag">
          {{ r.name }}
        </span>
        <span v-if="item.resources.length > 3" class="meta-tag">
          +{{ item.resources.length - 3 }}
        </span>
      </div>
    </div>
    <p v-if="items.length === 0" style="color: #888;">No metadata found.</p>
  </div>
</template>

<style scoped>
.metadata-card {
  cursor: pointer;
  transition: border-color 0.2s;
  border: 1px solid transparent;
}

.metadata-card:hover {
  border-color: #e94560;
}

.meta-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.meta-id {
  color: #e94560;
  font-weight: bold;
}

.meta-date {
  color: #888;
  font-size: 0.8rem;
}

.meta-prompt {
  font-size: 0.85rem;
  color: #aaa;
  margin-bottom: 8px;
}

.meta-resources {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.meta-tag {
  font-size: 0.7rem;
  background: rgba(255,255,255,0.1);
  padding: 2px 8px;
  border-radius: 4px;
  color: #ccc;
}
</style>
