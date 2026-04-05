<script setup lang="ts">
defineProps<{ image: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div class="overlay" @click.self="$emit('close')">
    <img :src="'data:image/png;base64,' + image" alt="Full size" class="modal-img" />
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  cursor: pointer;
}

.modal-img {
  max-width: 90vw;
  max-height: 90vh;
  border-radius: 8px;
}
</style>
