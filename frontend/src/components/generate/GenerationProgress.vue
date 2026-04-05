<script setup lang="ts">
defineProps<{
  progress: number
  isGenerating: boolean
}>()
</script>

<template>
  <div v-if="isGenerating" class="card">
    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
      <span>Generating...</span>
      <span>{{ Math.round(progress * 100) }}%</span>
    </div>
    <div class="progress-bar">
      <div class="progress-bar-fill" :style="{ width: (progress * 100) + '%' }"></div>
    </div>
  </div>
</template>
