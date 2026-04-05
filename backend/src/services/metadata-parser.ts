import type { CivitaiImageItem, CivitaiImageMeta, CivitaiModelVersion } from '../types/civitai.js';
import type { ResourceInfo, SavedMetadata } from '../types/metadata.js';
import type { CivitaiClient } from './civitai-client.js';

interface ParsedResource {
  name: string;
  type: string;
  modelVersionId: number;
  modelId: number;
  filename: string;
  weight: number | null;
}

// Handle nested meta.meta structure from CivitAI API
function resolveMeta(image: CivitaiImageItem): CivitaiImageMeta | null {
  if (!image.meta) return null;
  const nested = (image.meta as Record<string, unknown>).meta;
  if (nested && typeof nested === 'object') {
    return nested as CivitaiImageMeta;
  }
  return image.meta;
}

export async function parseResources(
  image: CivitaiImageItem,
  client: CivitaiClient,
): Promise<ParsedResource[]> {
  const resources: ParsedResource[] = [];
  const seen = new Set<number>();
  const meta = resolveMeta(image);

  const addResource = (r: ParsedResource) => {
    if (seen.has(r.modelVersionId)) return;
    seen.add(r.modelVersionId);
    resources.push(r);
  };

  // 1. civitaiResources (has modelVersionId directly)
  if (meta?.civitaiResources?.length) {
    for (const ref of meta.civitaiResources) {
      try {
        const mv = await client.getModelVersion(ref.modelVersionId);
        addResource(toResource(mv, ref.weight ?? null));
      } catch (e) {
        console.warn(`Failed to resolve civitaiResource ${ref.modelVersionId}:`, e);
      }
    }
  }

  // 2. resources (has hash, needs lookup)
  if (meta?.resources?.length) {
    for (const res of meta.resources) {
      if (!res.hash) continue;
      try {
        const mv = await client.getModelVersionByHash(res.hash);
        if (!seen.has(mv.id)) {
          addResource(toResource(mv, res.weight ?? null));
        }
      } catch (e) {
        console.warn(`Failed to resolve resource by hash ${res.hash}:`, e);
      }
    }
  }

  // 3. modelVersionIds (fallback)
  if (resources.length === 0 && image.modelVersionIds?.length) {
    for (const mvId of image.modelVersionIds) {
      try {
        const mv = await client.getModelVersion(mvId);
        addResource(toResource(mv, null));
      } catch (e) {
        console.warn(`Failed to resolve modelVersionId ${mvId}:`, e);
      }
    }
  }

  // 4. Parse LoRA from prompt text
  if (meta?.prompt) {
    const loraRegex = /<lora:([^:>]+):([^>]+)>/g;
    let match;
    while ((match = loraRegex.exec(meta.prompt)) !== null) {
      const loraName = match[1];
      const loraWeight = parseFloat(match[2]);
      const alreadyFound = resources.some(
        (r) => r.name.toLowerCase() === loraName.toLowerCase(),
      );
      if (alreadyFound) continue;

      // Try to resolve via Lora hashes in meta
      const loraHashes = meta['Lora hashes'];
      if (typeof loraHashes === 'string') {
        const hashMatch = loraHashes.match(new RegExp(`${loraName}:\\s*([a-fA-F0-9]+)`));
        if (hashMatch) {
          try {
            const mv = await client.getModelVersionByHash(hashMatch[1]);
            addResource(toResource(mv, loraWeight));
          } catch {
            console.warn(`Failed to resolve LoRA hash for ${loraName}`);
          }
        }
      }
    }
  }

  return resources;
}

function toResource(mv: CivitaiModelVersion, weight: number | null): ParsedResource {
  const primaryFile = mv.files.find((f) => f.primary) ?? mv.files[0];
  return {
    name: mv.model.name,
    type: mv.model.type,
    modelVersionId: mv.id,
    modelId: mv.modelId,
    filename: primaryFile?.name ?? `${mv.name}.safetensors`,
    weight,
  };
}

export function parseGeneration(image: CivitaiImageItem): SavedMetadata['generation'] {
  const meta = resolveMeta(image);
  return {
    prompt: meta?.prompt ?? '',
    negativePrompt: meta?.negativePrompt ?? '',
    steps: meta?.steps ?? null,
    sampler: meta?.sampler ?? null,
    cfgScale: meta?.cfgScale ?? null,
    seed: meta?.seed ?? null,
    size: resolveSize(meta),
    denoisingStrength: (meta?.['Denoising strength'] as number) ?? (meta as Record<string, unknown>)?.['denoise'] as number ?? null,
    model: meta?.['Model'] ?? null,
    modelHash: meta?.['Model hash'] ?? null,
  };
}

function resolveSize(meta: CivitaiImageMeta | null): string | null {
  if (!meta) return null;
  if (meta.Size) return meta.Size as string;
  const m = meta as Record<string, unknown>;
  // Base generation size is in images[0].width/height
  const images = m.images as Array<{ width?: number; height?: number }> | undefined;
  if (images?.[0]?.width && images?.[0]?.height) {
    return `${images[0].width}x${images[0].height}`;
  }
  // Fallback to direct width/height
  if (m.width && m.height) return `${m.width}x${m.height}`;
  return null;
}
