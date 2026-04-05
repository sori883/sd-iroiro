<script setup lang="ts">
const nIter = defineModel<number>('nIter', { required: true })
</script>

<template>
  <div class="form-group">
    <label>Batch Count (n_iter)</label>
    <input type="number" v-model.number="nIter" min="1" max="100" />
  </div>
</template>
