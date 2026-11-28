import { GoogleGenAI } from "@google/genai";
import { isMockSimulationActive } from "../../core/runtime/simulation-mode.js";

// Model default yang valid dan terverifikasi. "gemini-4-hydrogen" TIDAK ADA di
// katalog Gemini — nilai lama itu membuat semua panggilan content-factory
// gagal (lalu diam-diam mengembalikan null). Bisa di-override lewat env GEMINI_MODEL.
// Migrasi 28 Nov 2026: "gemini-2.5-flash" pensiun Oktober 2026 → "gemini-3.5-flash-lite".
export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export function getAiClient(): GoogleGenAI | null {
  if (isMockSimulationActive()) {
    return null;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

/**
 * Executes a Gemini prompt safely with retry backoff and error protection.
 */
export async function generateGeminiContentSafe(params: {
  contents: string;
  temperature?: number;
  responseMimeType?: string;
  model?: string;
}): Promise<string | null> {
  const ai = getAiClient();
  if (!ai) return null;

  const model = params.model || DEFAULT_GEMINI_MODEL;
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const config: Record<string, any> = {
        ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
      };
      if (params.temperature !== undefined) {
        config.temperature = params.temperature;
      }

      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        ...(Object.keys(config).length > 0 ? { config } : {}),
      });

      return response.text?.trim() || null;
    } catch (err: any) {
      const is429 = err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED');
      console.warn(`[Gemini API Warning] Attempt ${attempt + 1} failed with: ${err.message || err}`);

      if (is429 && attempt < maxRetries) {
        // Wait with backoff before retry
        const waitMs = (attempt + 1) * 2000;
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      // If exhausted or non-retryable, return null to allow caller to fall back gracefully
      return null;
    }
  }

  return null;
}

