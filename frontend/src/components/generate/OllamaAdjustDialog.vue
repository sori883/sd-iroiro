<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  prompt: string
  negativePrompt: string
}>()

const emit = defineEmits<{
  close: []
  accept: [prompt: string, negativePrompt: string]
}>()

const instruction = ref('')
const adjustedPrompt = ref('')
const adjustedNegative = ref('')
const loading = ref(false)
const adjusted = ref(false)

async function handleAdjust() {
  if (!instruction.value.trim()) return
  loading.value = true
  try {
    const { adjustPrompt } = await import('../../api/generate')
    const result = await adjustPrompt(props.prompt, props.negativePrompt, instruction.value)
    adjustedPrompt.value = result.adjustedPrompt
    adjustedNegative.value = result.adjustedNegativePrompt
    adjusted.value = true
  } catch (e) {
    alert('Ollama error: ' + e)
  } finally {
    loading.value = false
  }
}

function handleAccept() {
  emit('accept', adjustedPrompt.value, adjustedNegative.value)
}
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="dialog">
      <h3 style="margin-bottom: 16px;">Ollama Prompt Adjust</h3>

      <div class="form-group">
        <label>Instruction</label>
        <textarea
          v-model="instruction"
          rows="3"
          placeholder="e.g. change background to ocean, make hair blue..."
          :disabled="loading"
        ></textarea>
      </div>

      <div style="margin-bottom: 16px;">
        <button @click="handleAdjust" :disabled="loading || !instruction.trim()">
          {{ loading ? 'Adjusting...' : 'Adjust' }}
        </button>
      </div>

      <template v-if="adjusted">
        <div class="form-group">
          <label>Adjusted Prompt</label>
          <textarea v-model="adjustedPrompt" rows="6"></textarea>
        </div>
        <div class="form-group">
          <label>Adjusted Negative Prompt</label>
          <textarea v-model="adjustedNegative" rows="3"></textarea>
        </div>
        <div style="display: flex; gap: 8px; justify-content: flex-end;">
          <button style="background: #555;" @click="emit('close')">Cancel</button>
          <button @click="handleAccept">Accept</button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.dialog {
  background: #1a1a2e;
  border-radius: 12px;
  padding: 24px;
  width: 700px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
}
</style>
