import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SavedMetadata } from '../types/metadata'
import { fetchMetadataList, fetchMetadata } from '../api/metadata'

export const useMetadataStore = defineStore('metadata', () => {
  const list = ref<SavedMetadata[]>([])
  const selected = ref<SavedMetadata | null>(null)
  const loading = ref(false)

  async function loadList() {
    loading.value = true
    try {
      list.value = await fetchMetadataList()
    } finally {
      loading.value = false
    }
  }

  async function select(imageId: number) {
    loading.value = true
    try {
      selected.value = await fetchMetadata(imageId)
    } finally {
      loading.value = false
    }
  }

  function clearSelection() {
    selected.value = null
  }

  return { list, selected, loading, loadList, select, clearSelection }
})
