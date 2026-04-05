<script setup lang="ts">
import { ref } from 'vue'
import UrlInputForm from '../components/extract/UrlInputForm.vue'
import DownloadProgress from '../components/extract/DownloadProgress.vue'
import { extractImage } from '../api/images'
import { fetchDownloadState } from '../api/downloads'
import { usePolling } from '../composables/usePolling'
import type { DownloadState, SavedMetadata } from '../types/metadata'

const formRef = ref<InstanceType<typeof UrlInputForm>>()
const downloadState = ref<DownloadState | null>(null)
const metadata = ref<SavedMetadata | null>(null)
const error = ref('')

async function handleSubmit(url: string, download: boolean) {
  error.value = ''
  downloadState.value = null
  metadata.value = null
  formRef.value?.setLoading(true)

  try {
    const result = await extractImage({ url, download })
    metadata.value = result.metadata as SavedMetadata

    if (download && result.requestId) {
      pollDownload(result.requestId)
    }
  } catch (e) {
    error.value = String(e)
  } finally {
    formRef.value?.setLoading(false)
  }
}

function pollDownload(requestId: string) {
  const { start } = usePolling(async () => {
    const state = await fetchDownloadState(requestId)
    downloadState.value = state
    return state.status === 'completed' || state.status === 'failed'
  }, 1500)
  start()
}
</script>

<template>
  <div>
    <UrlInputForm ref="formRef" @submit="handleSubmit" />

    <div v-if="error" class="card" style="color: #e94560;">{{ error }}</div>

    <DownloadProgress v-if="downloadState" :state="downloadState" />

    <div v-if="metadata && !downloadState" class="card">
      <h3 style="margin-bottom: 8px;">Metadata Extracted</h3>
      <p style="font-size: 0.85rem; color: #aaa;">
        Image #{{ metadata.imageId }} - {{ metadata.resources.length }} resources found
      </p>
    </div>
  </div>
</template>
