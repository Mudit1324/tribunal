import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

export interface ModelCallResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

export async function callGemini(
  prompt: string,
  modelName: string,
  systemInstruction?: string,
  maxRetries = 4,
  baseDelayMs = 1000
): Promise<ModelCallResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set');
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = modelName || DEFAULT_MODEL;

  let attempt = 0;
  while (true) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          ...(systemInstruction ? { systemInstruction } : {}),
        },
      });

      const text = typeof (response as any).text === 'function' ? (response as any).text() : (response as any).text;
      if (text === undefined || text === null) {
        throw new Error('Empty response received from Gemini model');
      }

      const usage = (response as any).usageMetadata || (response as any).usage_metadata || {};
      const inputTokens = usage.promptTokenCount || usage.prompt_token_count || 0;
      const outputTokens = usage.candidatesTokenCount || usage.candidates_token_count || 0;

      return {
        text: String(text),
        inputTokens,
        outputTokens,
      };
    } catch (error: any) {
      attempt++;
      const errorMessage = error?.message || String(error);
      const errLower = errorMessage.toLowerCase();

      const isRetryable =
        errorMessage.includes('429') ||
        errorMessage.includes('503') ||
        errorMessage.includes('500') ||
        errorMessage.includes('RESOURCE_EXHAUSTED') ||
        errorMessage.includes('UNAVAILABLE') ||
        errLower.includes('rate limit') ||
        errLower.includes('quota') ||
        errLower.includes('high demand') ||
        errLower.includes('overloaded') ||
        errLower.includes('temporarily unavailable') ||
        errLower.includes('service unavailable');

      if (isRetryable && attempt <= maxRetries) {
        const delay = Math.min(baseDelayMs * Math.pow(2, attempt - 1) + Math.random() * 500, 8000);
        console.warn(
          `Retryable error for model ${model} (attempt ${attempt}/${maxRetries}): ${errorMessage}. Retrying in ${Math.round(delay)}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}
