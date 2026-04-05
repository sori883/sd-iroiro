<script setup lang="ts">
import { ref } from 'vue'
import { useGenerationStore } from '../stores/generation'
import PromptEditor from '../components/generate/PromptEditor.vue'
import OllamaAdjustDialog from '../components/generate/OllamaAdjustDialog.vue'
import GenerationParams from '../components/generate/GenerationParams.vue'
import BatchSettings from '../components/generate/BatchSettings.vue'
import GenerationProgress from '../components/generate/GenerationProgress.vue'
import ResourceEditor from '../components/generate/ResourceEditor.vue'
import ImageGallery from '../components/gallery/ImageGallery.vue'

const gen = useGenerationStore()
const showOllama = ref(false)

function handleOllamaAccept(prompt: string, negativePrompt: string) {
  gen.prompt = prompt
  gen.negativePrompt = negativePrompt
  showOllama.value = false
}
</script>

<template>
  <div>
    <h2>Generate</h2>

    <div v-if="!gen.prompt && gen.loras.length === 0" class="card" style="color: #888;">
      Go to Metadata tab and select an entry to load prompt.
    </div>

    <template v-else>
      <div class="card">
        <PromptEditor
          v-model:prompt="gen.prompt"
          v-model:negative-prompt="gen.negativePrompt"
          @open-ollama="showOllama = true"
        />

        <ResourceEditor />

        <GenerationParams
          v-model:steps="gen.steps"
          v-model:sampler-name="gen.samplerName"
          v-model:scheduler="gen.scheduler"
          v-model:cfg-scale="gen.cfgScale"
          v-model:width="gen.width"
          v-model:height="gen.height"
          v-model:seed="gen.seed"
        />

        <BatchSettings v-model:n-iter="gen.nIter" />

        <div style="margin-top: 16px;">
          <button @click="gen.generate()" :disabled="gen.isGenerating">
            {{ gen.isGenerating ? 'Generating...' : 'Generate' }}
          </button>
        </div>
      </div>

      <GenerationProgress :progress="gen.progress" :is-generating="gen.isGenerating" />

      <ImageGallery v-if="gen.generatedImages.length" :images="gen.generatedImages" />
    </template>

    <OllamaAdjustDialog
      v-if="showOllama"
      :prompt="gen.prompt"
      :negative-prompt="gen.negativePrompt"
      @accept="handleOllamaAccept"
      @close="showOllama = false"
    />
  </div>
</template>
