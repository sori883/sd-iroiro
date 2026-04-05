<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useGenerationStore, type LoraEntry } from '../../stores/generation'
import { fetchModels } from '../../api/forge'

const gen = useGenerationStore()
const availableModels = ref<{ title: string; model_name: string }[]>([])

onMounted(async () => {
  try {
    availableModels.value = await fetchModels()
  } catch { /* ignore */ }
})

function toggleLora(lora: LoraEntry) {
  lora.enabled = !lora.enabled
}

const otherResources = computed(() =>
  gen.resources.filter(r =>
    r.type !== 'LORA' && r.type !== 'lora' &&
    r.type !== 'LoCon' && r.type !== 'locon' &&
    r.type !== 'Checkpoint' && r.type !== 'checkpoint'
  )
)
</script>

<template>
  <div class="resource-editor">
    <!-- Checkpoint -->
    <div class="section">
      <label>Checkpoint Model</label>
      <select v-model="gen.modelCheckpoint">
        <option :value="undefined">-- Default --</option>
        <option v-for="m in availableModels" :key="m.title" :value="m.title">
          {{ m.model_name }}
        </option>
      </select>
    </div>

    <!-- LoRA -->
    <div class="section" v-if="gen.loras.length > 0">
      <label>LoRA ({{ gen.loras.filter(l => l.enabled).length }}/{{ gen.loras.length }})</label>
      <div v-for="lora in gen.loras" :key="lora.filename" class="lora-row">
        <label class="lora-toggle">
          <input type="checkbox" :checked="lora.enabled" @change="toggleLora(lora)" />
          <span class="lora-name" :class="{ disabled: !lora.enabled }">{{ lora.name }}</span>
        </label>
        <input
          type="number"
          class="lora-weight"
          v-model.number="lora.weight"
          min="-5"
          max="5"
          step="0.1"
          :disabled="!lora.enabled"
        />
      </div>
    </div>

    <!-- Other resources -->
    <div class="section" v-if="otherResources.length > 0">
      <label>Other Resources</label>
      <div v-for="r in otherResources" :key="r.modelVersionId" class="other-row">
        <span>{{ r.name }}</span>
        <span class="other-type">{{ r.type }}</span>
        <span class="other-status" :class="r.status">{{ r.status }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.section {
  margin-bottom: 16px;
}

.lora-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: rgba(255,255,255,0.05);
  border-radius: 4px;
  margin-bottom: 4px;
}

.lora-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  cursor: pointer;
  margin: 0;
}

.lora-name {
  font-size: 0.85rem;
}

.lora-name.disabled {
  color: #666;
  text-decoration: line-through;
}

.lora-weight {
  width: 70px !important;
  text-align: center;
  flex-shrink: 0;
}

.other-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  font-size: 0.85rem;
  background: rgba(255,255,255,0.05);
  border-radius: 4px;
  margin-bottom: 4px;
}

.other-type {
  color: #888;
  font-size: 0.75rem;
}

.other-status {
  font-size: 0.7rem;
  padding: 1px 6px;
  border-radius: 3px;
  margin-left: auto;
}

.other-status.downloaded { background: #2d6a4f; }
.other-status.skipped { background: #555; }
</style>
