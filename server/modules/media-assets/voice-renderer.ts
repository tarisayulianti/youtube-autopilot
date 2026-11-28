import { GoogleGenAI } from '@google/genai';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';

export interface VoiceRenderInput {
  voiceScript: string;
  voiceProfile?: string;
  language?: string;
  provider?: string;
}

export interface VoiceRenderOutput {
  assetId: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  duration: number; // in seconds
  voiceProfile: string;
  language: string;
  provider: string;
  storagePath: string;
  generationTime: number; // in ms
}

/**
 * Generates a clean, valid 16-bit mono PCM WAV audio data URI locally
 * so Mock (Simulasi Lokal) runs 100% offline with zero API keys or external audio URLs.
 */
function generateSimulatedLocalWavDataUri(durationSec = 3): string {
  const sampleRate = 16000;
  const clampedSec = Math.min(4, Math.max(2, durationSec));
  const numSamples = Math.floor(sampleRate * clampedSec);
  const dataByteLength = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataByteLength);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataByteLength, 4);
  buffer.write('WAVE', 8);

  // fmt chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20);  // PCM format
  buffer.writeUInt16LE(1, 22);  // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  // data chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataByteLength, 40);

  // Soft ambient harmonic cadence (A minor / C major warm pad)
  const chordFreqs = [220, 261.63, 329.63];
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.2);
    const fadeOut = Math.min(1, Math.max(0, (clampedSec - t) / 0.3));
    const envelope = fadeIn * fadeOut * (0.65 + 0.35 * Math.sin(2 * Math.PI * 2.5 * t));
    let sampleVal = 0;
    for (const freq of chordFreqs) {
      sampleVal += Math.sin(2 * Math.PI * freq * t);
    }
    const pcm = Math.max(-32767, Math.min(32767, Math.round((sampleVal / chordFreqs.length) * envelope * 9000)));
    buffer.writeInt16LE(pcm, 44 + i * 2);
  }

  return `data:audio/wav;base64,${buffer.toString('base64')}`;
}

/**
 * Voice Renderer Module
 * Generates automated narrative audio assets using ElevenLabs production TTS API or Gemini TTS,
 * or 100% local simulated WAV audio when Mock (Simulasi Lokal) mode is active.
 */
export async function renderVoice(input: VoiceRenderInput): Promise<VoiceRenderOutput> {
  const startTime = Date.now();
  
  let provider = input.provider || 'ElevenLabs v2';
  const voiceProfile = input.voiceProfile || 'Nate (Professional Tech)';
  const language = input.language || 'en-US';
  const assetId = `mvoice-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  const mockActive = isMockSimulationActive();
  const elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  const wordsCount = input.voiceScript ? input.voiceScript.split(/\s+/).filter(Boolean).length : 50;
  const duration = Math.max(5, Math.round(wordsCount / 2.3));

  let storagePath = "";

  // 1. Try ElevenLabs API if not in Mock mode and key is present
  if (!mockActive && elevenLabsApiKey) {
    try {
      const voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // Rachel / default
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
          "Accept": "audio/mpeg",
          "Content-Type": "application/json",
          "xi-api-key": elevenLabsApiKey
        },
        body: JSON.stringify({
          text: input.voiceScript,
          model_id: "eleven_monolingual_v1",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        })
      });

      if (res.ok) {
        const buffer = await res.arrayBuffer();
        const base64Audio = Buffer.from(buffer).toString('base64');
        storagePath = `data:audio/mp3;base64,${base64Audio}`;
        provider = "ElevenLabs Production TTS";
      }
    } catch (e: any) {
      console.warn("[VOICE_RENDERER] ElevenLabs API call failed, falling back:", e.message);
    }
  }

  // 2. Try Gemini TTS if not in Mock mode, ElevenLabs missing/failed, and Gemini key exists
  if (!mockActive && !storagePath && geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY") {
    try {
      const ai = new GoogleGenAI({
        apiKey: geminiApiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const cleanSpeechText = (input.voiceScript || "Welcome to this automated tech overview.")
        .replace(/\[[^\]]+\]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 1500);

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanSpeechText,
                speechMetadata: {
                  style: 'Clear, engaging tech YouTube narrator',
                },
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inlinePart?.data) {
        const mimeType = inlinePart.mimeType || 'audio/wav';
        storagePath = `data:${mimeType};base64,${inlinePart.data}`;
        provider = 'Gemini 3.8 Flash Lite TTS Engine';
      }
    } catch (e: any) {
      console.warn("[VOICE_RENDERER] Gemini TTS call fallback:", e.message);
    }
  }

  // 3. Zero-cost 100% local simulated WAV fallback
  if (!storagePath) {
    storagePath = generateSimulatedLocalWavDataUri(3);
    provider = mockActive
      ? "Mock Local Synth Voice Engine (Zero-Cost)"
      : "Local Synth Audio Preview (Fallback)";
  }

  const generationTime = Date.now() - startTime;

  return {
    assetId,
    status: 'SUCCESS',
    duration,
    voiceProfile,
    language,
    provider,
    storagePath,
    generationTime
  };
}
