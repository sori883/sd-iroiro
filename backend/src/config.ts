import { config as dotenvConfig } from 'dotenv';
import { z } from 'zod';

dotenvConfig();

const configSchema = z.object({
  civitaiApiKey: z.string().min(1),
  forgeInstallDir: z.string().min(1),
  forgeApiUrl: z.string().default('http://localhost:7860'),
  ollamaApiUrl: z.string().default('http://localhost:11434'),
  metadataDir: z.string().default('./civitai-metadata'),
  port: z.number().int().positive().default(3100),
});

export type Config = z.infer<typeof configSchema>;

const parsed = configSchema.safeParse({
  civitaiApiKey: process.env.CIVITAI_API_KEY,
  forgeInstallDir: process.env.FORGE_INSTALL_DIR,
  forgeApiUrl: process.env.FORGE_API_URL || 'http://localhost:7860',
  ollamaApiUrl: process.env.OLLAMA_API_URL || 'http://localhost:11434',
  metadataDir: process.env.METADATA_DIR || './civitai-metadata',
  port: Number(process.env.PORT) || 3100,
});

if (!parsed.success) {
  console.error('Invalid configuration:', parsed.error.format());
  process.exit(1);
}

export const config: Config = parsed.data;
