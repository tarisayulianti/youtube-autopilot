import { generateGeminiContentSafe } from './gemini-helper.js';
import { SEOResult } from './seo-engine.js';
import { SubtitleResult } from './subtitle-engine.js';

export interface RenderManifestResult {
  renderManifest: {
    resolution: string;
    fps: number;
    assets: Array<{
      type: 'audio' | 'video' | 'image' | 'text';
      src: string;
      start: number;
      duration: number;
    }>;
  };
}

export async function generateRenderManifest(topicHint: string, seo: SEOResult, subtitle: SubtitleResult): Promise<RenderManifestResult> {
  const prompt = `Generate a structured video render manifest mapping the assets for rendering a video on "${topicHint}".
      SEO context: ${JSON.stringify(seo)}
      Subtitle Draft: ${subtitle.subtitleDraft.slice(0, 150)}...
      
      Return a JSON block containing the resolution, fps, and list of required media assets on the timeline:
      {
        "renderManifest": {
          "resolution": "1280x720",
          "fps": 30,
          "assets": [
            { "type": "audio", "src": "assets/audio/voiceover.mp3", "start": 0, "duration": 15 },
            { "type": "video", "src": "assets/templates/intro.mp4", "start": 0, "duration": 45 },
            { "type": "text", "src": "text overlay value", "start": 0, "duration": 10 }
          ]
        }
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.5,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      if (data.renderManifest) {
        return { renderManifest: data.renderManifest };
      }
    } catch {}
  }

  // High-fidelity fallback
  return {
    renderManifest: {
      resolution: "1280x720",
      fps: 30,
      assets: [
        {
          type: "video",
          src: "assets/templates/intro-animation-high.mp4",
          start: 0,
          duration: 10
        },
        {
          type: "audio",
          src: "assets/audio/synth-wave-background.wav",
          start: 0,
          duration: 60
        },
        {
          type: "image",
          src: "assets/thumbnails/banner-concept-draft.png",
          start: 0,
          duration: 5
        },
        {
          type: "text",
          src: `Topic: ${topicHint}`,
          start: 1,
          duration: 4
        }
      ]
    }
  };
}

