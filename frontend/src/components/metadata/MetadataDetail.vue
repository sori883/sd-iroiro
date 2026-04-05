<script setup lang="ts">
import type { SavedMetadata } from '../../types/metadata'

defineProps<{ metadata: SavedMetadata }>()
const emit = defineEmits<{ useForGeneration: [metadata: SavedMetadata] }>()
</script>

<template>
  <div class="card">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h3>Image #{{ metadata.imageId }}</h3>
      <button @click="emit('useForGeneration', metadata)">Use for Generation</button>
    </div>

    <div class="section">
      <label>Prompt</label>
      <pre class="prompt-text">{{ metadata.generation.prompt }}</pre>
    </div>

    <div class="section">
      <label>Negative Prompt</label>
      <pre class="prompt-text negative">{{ metadata.generation.negativePrompt }}</pre>
    </div>

    <div class="form-row" style="margin-bottom: 12px;">
      <div><label>Steps</label><span>{{ metadata.generation.steps ?? '-' }}</span></div>
      <div><label>Sampler</label><span>{{ metadata.generation.sampler ?? '-' }}</span></div>
      <div><label>CFG Scale</label><span>{{ metadata.generation.cfgScale ?? '-' }}</span></div>
      <div><label>Seed</label><span>{{ metadata.generation.seed ?? '-' }}</span></div>
    </div>

    <div class="section">
      <label>Resources ({{ metadata.resources.length }})</label>
      <div v-for="r in metadata.resources" :key="r.modelVersionId" class="resource-row">
        <span class="r-name">{{ r.name }}</span>
        <span class="r-type">{{ r.type }}</span>
        <span v-if="r.weight != null" class="r-weight">{{ r.weight }}</span>
        <span :class="['r-status', r.status]">{{ r.status }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.section {
  margin-bottom: 16px;
}

.prompt-text {
  background: rgba(0,0,0,0.3);
  padding: 10px;
  border-radius: 4px;
  font-size: 0.8rem;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 200px;
  overflow-y: auto;
}

.negative {
  color: #e07070;
}

.resource-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 0.85rem;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.r-name { flex: 1; }
.r-type { color: #888; font-size: 0.75rem; }
.r-weight { color: #e94560; font-size: 0.75rem; }
.r-status { font-size: 0.7rem; padding: 1px 6px; border-radius: 3px; }
.r-status.downloaded { background: #2d6a4f; }
.r-status.skipped { background: #555; }
.r-status.failed { background: #c0392b; }
</style>
