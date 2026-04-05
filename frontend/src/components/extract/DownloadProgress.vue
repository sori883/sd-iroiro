<script setup lang="ts">
import type { DownloadState } from '../../types/metadata'

defineProps<{ state: DownloadState }>()

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return (bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i]
}
</script>

<template>
  <div class="card">
    <h3 style="margin-bottom: 12px;">
      Download: {{ state.status }}
    </h3>
    <div v-for="res in state.resources" :key="res.modelVersionId" class="resource-item">
      <div class="resource-header">
        <span class="resource-name">{{ res.name }}</span>
        <span class="resource-type">{{ res.type }}</span>
        <span :class="['resource-status', res.status]">{{ res.status }}</span>
      </div>
      <div v-if="res.status === 'downloading'" class="progress-bar">
        <div class="progress-bar-fill" :style="{ width: res.progress + '%' }"></div>
      </div>
      <div v-if="res.status === 'downloading'" class="resource-bytes">
        {{ formatBytes(res.bytesDownloaded) }} / {{ formatBytes(res.totalBytes) }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.resource-item {
  margin-bottom: 8px;
  padding: 8px;
  background: rgba(255,255,255,0.05);
  border-radius: 4px;
}

.resource-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 0.85rem;
}

.resource-name {
  flex: 1;
}

.resource-type {
  color: #888;
  font-size: 0.75rem;
}

.resource-status {
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 4px;
}

.resource-status.completed { background: #2d6a4f; }
.resource-status.downloading { background: #e94560; }
.resource-status.skipped { background: #555; }
.resource-status.failed { background: #c0392b; }
.resource-status.pending { background: #333; }

.resource-bytes {
  font-size: 0.75rem;
  color: #888;
  margin-top: 4px;
}
</style>
