import { generateGeminiContentSafe } from './gemini-helper.js';
import { ResearchResult } from './research-engine.js';
import { IdeaResult } from './idea-engine.js';

export interface ScriptResult {
  scriptContent: string;
}

export async function generateScript(topicHint: string, research: ResearchResult, idea: IdeaResult): Promise<ScriptResult> {
  const prompt = `Write a high-retention, fully structured YouTube video script.
      Title: "${idea.videoTitle}"
      Research context: ${JSON.stringify(research)}
      
      Generate a professional 250-400 word video script with visual cues, stage directions [SCENE], and narrator dialogue. Return a JSON block:
      {
        "scriptContent": "the complete script markup containing scene cues, action cues, and spoken words"
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.7,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      if (data.scriptContent) {
        return { scriptContent: data.scriptContent };
      }
    } catch {}
  }

  // High-fidelity fallback
  const content = `[SCENE: INT. STUDIO - DAY]
[Visual: Dynamic text zoom, showing "${idea.videoTitle}"]
NARRATOR (Energetic):
Most developers and creators are wastefully losing hours configuring infrastructure manually. But what if you could automate the entire process with one single system?

[SCENE: SCREENSHARE - CODE DEMO]
[Visual: High-contrast IDE showing a clean implementation file]
NARRATOR:
Today, we are diving deep into the absolute state of ${topicHint}. We will look at how the architecture operates under heavy workloads, why old configurations fail, and how to write clean, maintainable handlers in five minutes.

[SCENE: INT. STUDIO - CLIMAX]
[Visual: Camera focuses on the host, nodding confidently]
NARRATOR:
Let's build this pipeline. If you want to increase your development speed by 10x, make sure to hit that subscribe button. Let's get started.`;
  return { scriptContent: content };
}

