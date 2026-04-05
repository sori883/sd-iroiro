import { config } from '../config.js';

const SYSTEM_PROMPT = `You are a Stable Diffusion prompt engineer. You will be given an original prompt and a user instruction to modify it.

Rules:
- Keep all <lora:...> tags intact unless the user explicitly asks to remove them
- Maintain the comma-separated tag format common in SD prompts
- Do not add markdown formatting, explanations, or commentary
- Return ONLY the result in the exact format below
- If the user instruction is in Japanese, still return the prompt in English

Return the result in this exact format:
PROMPT: <modified prompt>
NEGATIVE: <modified negative prompt>`;

export class OllamaClient {
  private baseUrl = config.ollamaApiUrl;

  async adjustPrompt(
    prompt: string,
    negativePrompt: string,
    instruction: string,
  ): Promise<{ adjustedPrompt: string; adjustedNegativePrompt: string }> {
    const userMessage = `Original prompt:\n${prompt}\n\nOriginal negative prompt:\n${negativePrompt}\n\nUser instruction:\n${instruction}`;

    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'phi4-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
        stream: false,
      }),
    });

    if (!res.ok) throw new Error(`Ollama error: ${res.status}`);

    const data = (await res.json()) as { message: { content: string } };
    const content = data.message.content;

    // Unload model from VRAM immediately
    await this.unloadModel();

    return parseResponse(content, prompt, negativePrompt);
  }

  private async unloadModel(): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'phi4-mini', keep_alive: 0 }),
      });
    } catch { /* ignore */ }
  }
}

function parseResponse(
  content: string,
  originalPrompt: string,
  originalNegative: string,
): { adjustedPrompt: string; adjustedNegativePrompt: string } {
  const promptMatch = content.match(/PROMPT:\s*([\s\S]*?)(?=NEGATIVE:|$)/);
  const negativeMatch = content.match(/NEGATIVE:\s*([\s\S]*?)$/);

  return {
    adjustedPrompt: promptMatch ? promptMatch[1].trim() : content.trim() || originalPrompt,
    adjustedNegativePrompt: negativeMatch ? negativeMatch[1].trim() : originalNegative,
  };
}
