import path from 'node:path';
import fs from 'node:fs';

const FORGE_DIR_MAP: Record<string, string> = {
  // CivitAI model.type (from model-versions API)
  'Checkpoint': 'models/Stable-diffusion',
  'LORA': 'models/Lora',
  'LoCon': 'models/Lora',
  'TextualInversion': 'embeddings',
  'VAE': 'models/VAE',
  'Controlnet': 'models/ControlNet',
  'Hypernetwork': 'models/hypernetworks',
  'Upscaler': 'models/ESRGAN',
  // civitaiResources type names (lowercase)
  'checkpoint': 'models/Stable-diffusion',
  'lora': 'models/Lora',
  'locon': 'models/Lora',
  'embedding': 'embeddings',
  'vae': 'models/VAE',
  'controlnet': 'models/ControlNet',
  // resources array type names
  'model': 'models/Stable-diffusion',
  'refinermodel': 'models/Stable-diffusion',
  'refinervae': 'models/VAE',
  'upscaler': 'models/ESRGAN',
};

export function resolveForgeDir(resourceType: string, forgeInstallDir: string): string {
  const subDir = FORGE_DIR_MAP[resourceType] ?? 'models/other';
  const fullPath = path.join(forgeInstallDir, subDir);
  fs.mkdirSync(fullPath, { recursive: true });
  return fullPath;
}
