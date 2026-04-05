<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMetadataStore } from '../stores/metadata'
import { useGenerationStore } from '../stores/generation'
import MetadataList from '../components/metadata/MetadataList.vue'
import MetadataDetail from '../components/metadata/MetadataDetail.vue'
import type { SavedMetadata } from '../types/metadata'

const metadataStore = useMetadataStore()
const generationStore = useGenerationStore()
const router = useRouter()

onMounted(() => {
  metadataStore.loadList()
})

function handleSelect(imageId: number) {
  metadataStore.select(imageId)
}

function handleUseForGeneration(metadata: SavedMetadata) {
  generationStore.loadFromMetadata(metadata)
  router.push('/generate')
}
</script>

<template>
  <div>
    <h2>Metadata</h2>

    <div style="display: flex; gap: 20px;">
      <div style="width: 350px; flex-shrink: 0;">
        <MetadataList
          :items="metadataStore.list"
          @select="handleSelect"
        />
      </div>
      <div style="flex: 1;">
        <MetadataDetail
          v-if="metadataStore.selected"
          :metadata="metadataStore.selected"
          @use-for-generation="handleUseForGeneration"
        />
        <div v-else class="card" style="color: #888;">
          Select a metadata entry to view details.
        </div>
      </div>
    </div>
  </div>
</template>
