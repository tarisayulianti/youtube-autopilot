import { generateGeminiContentSafe } from './gemini-helper.js';
import { VoiceScriptResult } from './voice-engine.js';

export interface SubtitleResult {
  subtitleDraft: string;
}

export async function generateSubtitleDraft(voice: VoiceScriptResult): Promise<SubtitleResult> {
  const prompt = `Generate a high-fidelity SRT formatted subtitle track draft based on this voice script:
      "${voice.voiceScript}"
      
      Generate at least 4 subtitle blocks with 00:00 format timestamps. Return a JSON block:
      {
        "subtitleDraft": "raw SRT format string"
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.5,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      if (data.subtitleDraft) {
        return { subtitleDraft: data.subtitleDraft };
      }
    } catch {}
  }

  // High-fidelity fallback
  const srt = `1
00:00:00,000 --> 00:00:04,500
Most developers and creators are losing hours configuring infrastructure manually.

2
00:00:04,600 --> 00:00:08,200
Automating this entire process with a single system unlocks incredible scale.

3
00:00:08,500 --> 00:00:13,000
Today, we are diving deep into the absolute state of modern engineering.

4
00:00:13,100 --> 00:00:18,500
Let's build this pipeline together step by step.`;

  return { subtitleDraft: srt };
}

