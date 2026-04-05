<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  submit: [url: string, download: boolean]
}>()

const url = ref('')
const download = ref(true)
const loading = ref(false)

defineExpose({ setLoading: (v: boolean) => loading.value = v })

function handleSubmit() {
  if (!url.value.trim()) return
  emit('submit', url.value.trim(), download.value)
}
</script>

<template>
  <div class="card">
    <h2>CivitAI Image Extract</h2>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label>CivitAI Image URL</label>
        <input
          v-model="url"
          type="text"
          placeholder="https://civitai.com/images/..."
          :disabled="loading"
        />
      </div>
      <div style="display: flex; align-items: center; gap: 12px; margin-top: 12px;">
        <label style="display: flex; align-items: center; gap: 6px; margin: 0; cursor: pointer;">
          <input type="checkbox" v-model="download" :disabled="loading" />
          Download models
        </label>
        <button type="submit" :disabled="loading || !url.trim()">
          {{ loading ? 'Extracting...' : 'Extract' }}
        </button>
      </div>
    </form>
  </div>
</template>
