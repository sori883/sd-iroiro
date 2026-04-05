import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { ForgeClient } from '../services/forge-client.js';
import { OllamaClient } from '../services/ollama-client.js';

const app = new Hono();
const forge = new ForgeClient();
const ollama = new OllamaClient();

const generateSchema = z.object({
  prompt: z.string().min(1),
  negative_prompt: z.string().default(''),
  steps: z.number().int().positive().default(20),
  sampler_name: z.string().default('Euler a'),
  scheduler: z.string().default('Normal'),
  cfg_scale: z.number().positive().default(7),
  width: z.number().int().positive().default(512),
  height: z.number().int().positive().default(512),
  seed: z.number().int().default(-1),
  batch_size: z.number().int().positive().default(1),
  n_iter: z.number().int().positive().default(1),
  denoising_strength: z.number().optional(),
  save_images: z.boolean().default(true),
  override_settings: z.object({
    sd_model_checkpoint: z.string().optional(),
  }).optional(),
});

app.post('/', zValidator('json', generateSchema), async (c) => {
  const params = c.req.valid('json');
  const result = await forge.txt2img(params);
  return c.json(result);
});

const adjustSchema = z.object({
  prompt: z.string(),
  negativePrompt: z.string(),
  instruction: z.string().min(1),
});

app.post('/prompt-adjust', zValidator('json', adjustSchema), async (c) => {
  const { prompt, negativePrompt, instruction } = c.req.valid('json');

  // Unload Forge checkpoint to free VRAM for Ollama
  await forge.unloadCheckpoint();

  try {
    const result = await ollama.adjustPrompt(prompt, negativePrompt, instruction);
    return c.json(result);
  } finally {
    // Reload Forge checkpoint after Ollama is done
    await forge.reloadCheckpoint();
  }
});

app.get('/progress', async (c) => {
  const progress = await forge.getProgress();
  return c.json(progress);
});

export const generateRoutes = app;
