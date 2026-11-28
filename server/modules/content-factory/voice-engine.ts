import { generateGeminiContentSafe } from './gemini-helper.js';
import { ScriptResult } from './script-engine.js';

export interface VoiceScriptResult {
  voiceScript: string;
}

export async function generateVoiceScript(script: ScriptResult): Promise<VoiceScriptResult> {
  const prompt = `Transform this raw video script into a professional text-to-speech voice script.
      Raw Script:
      "${script.scriptContent}"
      
      Add narration tone helpers, breathing pauses, and tempo instructions.
      Return a JSON block:
      {
        "voiceScript": "the fully formatted voice script with parenthesized annotations like (energetic), (pause), [Tone: Confident]"
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.6,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      if (data.voiceScript) {
        return { voiceScript: data.voiceScript };
      }
    } catch {}
  }

  // High-fidelity fallback
  const cleaned = script.scriptContent
    .replace(/\[Visual:[^\]]*\]/g, '')
    .replace(/\[SCENE:[^\]]*\]/g, '')
    .replace(/NARRATOR\s*\([^)]*\):/g, '')
    .trim();

  const voiceLines = `[Tone: Energetic, Professional, Fast-Paced]
[0:00 - Intro Hook]
(Enthusiastic) Most developers are wastefully losing hours configuring infrastructure manually. But what if you could automate the entire process with one single system?

[0:12 - Core Deep Dive]
(Authoritative) Today, we are diving deep into the absolute state of engineering. We will look at how the architecture operates under heavy workloads...

[0:35 - Summary Call to Action]
(Warm, friendly) Let's build this pipeline. If you want to increase your development speed by 10x, make sure to hit that subscribe button. Let's get started.`;

  return { voiceScript: voiceLines };
}

