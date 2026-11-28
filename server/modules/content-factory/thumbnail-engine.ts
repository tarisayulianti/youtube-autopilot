import { generateGeminiContentSafe } from './gemini-helper.js';
import { IdeaResult } from './idea-engine.js';

export interface ThumbnailResult {
  thumbnailPrompt: string;
}

export async function generateThumbnailPrompt(topicHint: string, idea: IdeaResult): Promise<ThumbnailResult> {
  const prompt = `Create a detailed, click-worthy visual art prompt for generating a YouTube thumbnail.
      Title: "${idea.videoTitle}"
      Topic: "${topicHint}"
      
      Generate a professional prompt optimized for text-to-image models (like Imagen or Midjourney).
      The prompt should specify layout, high-contrast typography ideas, camera angles, color grading, and focal point.
      
      Return a JSON block:
      {
        "thumbnailPrompt": "the descriptive textual image generation prompt"
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.8,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      if (data.thumbnailPrompt) {
        return { thumbnailPrompt: data.thumbnailPrompt };
      }
    } catch {}
  }

  // High-fidelity fallback
  return {
    thumbnailPrompt: `A high-contrast cinematic modern studio view of a glowing neon cybernetic mind interface on a sleek dark metallic desk, 3d render style, dark aesthetic with vibrant cyan and deep orange laser lights, large high-contrast bold 3D text overlay: "${idea.videoTitle.slice(0, 24)}..."`
  };
}

