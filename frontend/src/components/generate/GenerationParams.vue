<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchSamplers } from '../../api/forge'

const steps = defineModel<number>('steps', { required: true })
const samplerName = defineModel<string>('samplerName', { required: true })
const scheduler = defineModel<string>('scheduler', { required: true })
const cfgScale = defineModel<number>('cfgScale', { required: true })
const width = defineModel<number>('width', { required: true })
const height = defineModel<number>('height', { required: true })
const seed = defineModel<number>('seed', { required: true })

const samplers = ref<string[]>([])

onMounted(async () => {
  try {
    const list = await fetchSamplers()
    const names = list.map(s => s.name)
    // Ensure current sampler value is in the list
    if (samplerName.value && !names.includes(samplerName.value)) {
      names.unshift(samplerName.value)
    }
    samplers.value = names
  } catch {
    // Forge not ready - use current value as only option
    if (samplerName.value) {
      samplers.value = [samplerName.value]
    }
  }
})
</script>

<template>
  <div>
    <div class="form-row">
      <div class="form-group">
        <label>Steps</label>
        <input type="number" v-model.number="steps" min="1" max="150" />
      </div>
      <div class="form-group">
        <label>Sampler</label>
        <select v-model="samplerName">
          <option v-for="s in samplers" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <div class="form-group">
        <label>Scheduler</label>
        <select v-model="scheduler">
          <option value="Normal">Normal</option>
          <option value="Karras">Karras</option>
          <option value="Exponential">Exponential</option>
          <option value="SGM Uniform">SGM Uniform</option>
        </select>
      </div>
      <div class="form-group">
        <label>CFG Scale</label>
        <input type="number" v-model.number="cfgScale" min="1" max="30" step="0.5" />
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Width</label>
        <input type="number" v-model.number="width" min="64" max="2048" step="64" />
      </div>
      <div class="form-group">
        <label>Height</label>
        <input type="number" v-model.number="height" min="64" max="2048" step="64" />
      </div>
      <div class="form-group">
        <label>Seed (-1 = random)</label>
        <input type="number" v-model.number="seed" min="-1" />
      </div>
    </div>
  </div>
</template>
