import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SavedMetadata, ResourceInfo } from '../types/metadata'
import type { Txt2ImgRequest } from '../types/generation'
import * as generateApi from '../api/generate'

export interface LoraEntry {
  name: string
  filename: string
  weight: number
  enabled: boolean
}

export const useGenerationStore = defineStore('generation', () => {
  const prompt = ref('')
  const negativePrompt = ref('')
  const steps = ref(20)
  const samplerName = ref('Euler a')
  const scheduler = ref('Normal')
  const cfgScale = ref(7)
  const width = ref(512)
  const height = ref(512)
  const seed = ref(-1)
  const nIter = ref(1)
  const denoisingStrength = ref<number | undefined>(undefined)
  const modelCheckpoint = ref<string | undefined>(undefined)

  const loras = ref<LoraEntry[]>([])
  const resources = ref<ResourceInfo[]>([])

  const isGenerating = ref(false)
  const progress = ref(0)
  const generatedImages = ref<string[]>([])

  function loadFromMetadata(metadata: SavedMetadata) {
    const g = metadata.generation
    negativePrompt.value = g.negativePrompt
    steps.value = g.steps ?? 20
    const parsed = parseSamplerString(g.sampler ?? 'Euler a')
    samplerName.value = parsed.sampler
    scheduler.value = parsed.scheduler
    cfgScale.value = g.cfgScale ?? 7
    seed.value = g.seed ?? -1
    denoisingStrength.value = g.denoisingStrength ?? undefined
    resources.value = metadata.resources

    if (g.size) {
      const [w, h] = g.size.split('x').map(Number)
      if (w && h) { width.value = w; height.value = h }
    }

    // Set checkpoint from resources
    const checkpoint = metadata.resources.find(r =>
      r.type === 'Checkpoint' || r.type === 'checkpoint'
    )
    modelCheckpoint.value = checkpoint?.filename ?? undefined

    // Extract LoRAs from resources
    loras.value = metadata.resources
      .filter(r => r.type === 'LORA' || r.type === 'lora' || r.type === 'LoCon' || r.type === 'locon')
      .map(r => ({
        name: r.name,
        filename: r.filename.replace(/\.[^.]+$/, ''),
        weight: r.weight ?? 1,
        enabled: true,
      }))

    // Store prompt without lora tags, lora tags will be rebuilt from loras array
    prompt.value = stripLoraTags(g.prompt)
  }

  function buildPrompt(): string {
    const loraTags = loras.value
      .filter(l => l.enabled)
      .map(l => `<lora:${l.filename}:${l.weight}>`)
      .join(' ')
    return loraTags ? `${prompt.value}\n${loraTags}` : prompt.value
  }

  async function generate() {
    isGenerating.value = true
    progress.value = 0
    generatedImages.value = []

    const params: Txt2ImgRequest = {
      prompt: buildPrompt(),
      negative_prompt: negativePrompt.value,
      steps: steps.value,
      sampler_name: samplerName.value,
      scheduler: scheduler.value,
      cfg_scale: cfgScale.value,
      width: width.value,
      height: height.value,
      seed: seed.value,
      batch_size: 1,
      n_iter: nIter.value,
      save_images: true,
      denoising_strength: denoisingStrength.value,
      override_settings: modelCheckpoint.value
        ? { sd_model_checkpoint: modelCheckpoint.value }
        : undefined,
    }

    const pollId = setInterval(async () => {
      try {
        const p = await generateApi.fetchProgress()
        progress.value = p.progress
      } catch { /* ignore */ }
    }, 1000)

    try {
      const result = await generateApi.txt2img(params)
      generatedImages.value = result.images
    } finally {
      clearInterval(pollId)
      isGenerating.value = false
      progress.value = 0
    }
  }

  async function adjustWithOllama(instruction: string) {
    const result = await generateApi.adjustPrompt(
      buildPrompt(),
      negativePrompt.value,
      instruction,
    )
    return result
  }

  return {
    prompt, negativePrompt, steps, samplerName, scheduler, cfgScale,
    width, height, seed, nIter, denoisingStrength, modelCheckpoint,
    loras, resources,
    isGenerating, progress, generatedImages,
    loadFromMetadata, buildPrompt, generate, adjustWithOllama,
  }
})

function stripLoraTags(text: string): string {
  return text.replace(/<lora:[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim()
}

const SCHEDULERS = ['Normal', 'Karras', 'Exponential', 'SGM Uniform']

function parseSamplerString(raw: string): { sampler: string; scheduler: string } {
  for (const s of SCHEDULERS) {
    if (s === 'Normal') continue
    if (raw.toLowerCase().endsWith(` ${s.toLowerCase()}`)) {
      return {
        sampler: raw.slice(0, -(s.length + 1)),
        scheduler: s,
      }
    }
  }
  return { sampler: raw, scheduler: 'Normal' }
}
