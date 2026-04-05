<script setup lang="ts">
const prompt = defineModel<string>('prompt', { required: true })
const negativePrompt = defineModel<string>('negativePrompt', { required: true })

const emit = defineEmits<{ openOllama: [] }>()
</script>

<template>
  <div>
    <div class="form-group">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <label>Prompt</label>
        <button class="btn-small" @click="emit('openOllama')">Adjust with Ollama</button>
      </div>
      <textarea v-model="prompt" rows="6"></textarea>
    </div>
    <div class="form-group">
      <label>Negative Prompt</label>
      <textarea v-model="negativePrompt" rows="3"></textarea>
    </div>
  </div>
</template>

<style scoped>
.btn-small {
  padding: 4px 10px;
  font-size: 0.75rem;
  background: #533483;
}
</style>
