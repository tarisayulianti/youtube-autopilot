import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';

export interface ThumbnailRenderInput {
  prompt: string;
  topic?: string;
  title?: string;
  provider?: string;
  resolution?: string;
}

export interface ThumbnailRenderOutput {
  assetId: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  provider: string;
  generationTime: number; // ms
  resolution: string;
  storagePath: string;
}

/**
 * Generates a stunning dark luxury tech SVG thumbnail fallback.
 */
function generateDynamicSvg(title: string, prompt: string): string {
  const displayTitle = title || "Scale-to-Zero Serverless DB Deployments";
  const subtitle = "AUTOPILOT MARKETING SUITE • AI GENERATED";
  
  let startCol = "#0f172a";
  let endCol = "#020617";
  let accentCol1 = "#22d3ee";
  let accentCol2 = "#a855f7";
  
  if (prompt.toLowerCase().includes("database") || prompt.toLowerCase().includes("postgres")) {
    accentCol1 = "#38bdf8";
    accentCol2 = "#10b981";
  } else if (prompt.toLowerCase().includes("burnout") || prompt.toLowerCase().includes("truth")) {
    accentCol1 = "#f43f5e";
    accentCol2 = "#f59e0b";
  }

  const escapeXml = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const cleanTitle = escapeXml(displayTitle);
  const cleanSubtitle = escapeXml(subtitle);
  const cleanPrompt = escapeXml(prompt.length > 80 ? prompt.substring(0, 80) + "..." : prompt);

  return `<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${startCol}" />
        <stop offset="100%" stop-color="${endCol}" />
      </linearGradient>
      <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${accentCol1}" />
        <stop offset="100%" stop-color="${accentCol2}" />
      </linearGradient>
      <radialGradient id="glow" cx="80%" cy="30%" r="50%">
        <stop offset="0%" stop-color="${accentCol1}" stop-opacity="0.15" />
        <stop offset="100%" stop-color="${startCol}" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow2" cx="20%" cy="80%" r="60%">
        <stop offset="0%" stop-color="${accentCol2}" stop-opacity="0.12" />
        <stop offset="100%" stop-color="${startCol}" stop-opacity="0" />
      </radialGradient>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000000" flood-opacity="0.5"/>
      </filter>
    </defs>

    <rect width="1280" height="720" fill="url(#bgGrad)" />
    <rect width="1280" height="720" fill="url(#glow)" />
    <rect width="1280" height="720" fill="url(#glow2)" />

    <g opacity="0.08">
      <path d="M 0,40 L 1280,40 M 0,80 L 1280,80 M 0,120 L 1280,120 M 0,160 L 1280,160 M 0,200 L 1280,200 M 0,240 L 1280,240 M 0,280 L 1280,280 M 0,320 L 1280,320 M 0,360 L 1280,360 M 0,400 L 1280,400 M 0,440 L 1280,440 M 0,480 L 1280,480 M 0,520 L 1280,520 M 0,560 L 1280,560 M 0,600 L 1280,600 M 0,640 L 1280,640 M 0,680 L 1280,680" stroke="#ffffff" stroke-width="1" />
      <path d="M 40,0 L 40,720 M 80,0 L 80,720 M 120,0 L 120,720 M 160,0 L 160,720 M 200,0 L 200,720 M 240,0 L 240,720 M 280,0 L 280,720 M 320,0 L 320,720 M 360,0 L 360,720 M 400,0 L 400,720 M 440,0 L 440,720 M 480,0 L 480,720 M 520,0 L 520,720 M 560,0 L 560,720 M 600,0 L 600,720 M 640,0 L 640,720 M 680,0 L 680,720 M 720,0 L 720,720 M 760,0 L 760,720 M 80,0 L 800,720 M 840,0 L 840,720 M 880,0 L 880,720 M 920,0 L 920,720 M 960,0 L 960,720 M 1000,0 L 1000,720 M 1040,0 L 1040,720 M 1080,0 L 1080,720 M 1120,0 L 1120,720 M 1160,0 L 1160,720 M 1200,0 L 1200,720 M 1240,0 L 1240,720" stroke="#ffffff" stroke-width="1" />
    </g>

    <g opacity="0.3">
      <circle cx="1100" cy="200" r="180" fill="none" stroke="${accentCol1}" stroke-width="3" stroke-dasharray="10 15" />
      <circle cx="1100" cy="200" r="140" fill="none" stroke="${accentCol2}" stroke-width="1" />
      <circle cx="1100" cy="200" r="220" fill="none" stroke="${accentCol1}" stroke-width="0.5" />
      <circle cx="150" cy="550" r="80" fill="none" stroke="${accentCol2}" stroke-width="2" />
      <path d="M 50,550 L 250,550 M 150,450 L 150,650" stroke="${accentCol1}" stroke-width="1" />
    </g>

    <rect x="20" y="20" width="1240" height="680" rx="16" fill="none" stroke="${accentCol1}" stroke-width="2" stroke-opacity="0.2" />

    <g transform="translate(100, 150)" filter="url(#shadow)">
      <text x="0" y="40" fill="${accentCol1}" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="900" letter-spacing="4" opacity="0.9">
        ${cleanSubtitle}
      </text>

      <g transform="translate(0, 70)">
        <text x="0" y="40" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="900" letter-spacing="-1">
          ${cleanTitle.length > 40 ? cleanTitle.substring(0, 38) + "..." : cleanTitle}
        </text>
      </g>

      <g transform="translate(0, 230)">
        <rect x="0" y="0" width="220" height="40" rx="8" fill="${accentCol1}" fill-opacity="0.1" stroke="${accentCol1}" stroke-width="1" stroke-opacity="0.3" />
        <circle cx="24" cy="20" r="6" fill="${accentCol1}" />
        <text x="44" y="25" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" letter-spacing="1">
          L.9 AUTONOMOUS ENG
        </text>

        <text x="0" y="75" fill="#94a3b8" font-family="monospace, monospace" font-size="12" opacity="0.8">
          Prompt: "${cleanPrompt}"
        </text>
      </g>
    </g>

    <g transform="translate(1120, 600)">
      <rect x="0" y="0" width="60" height="60" rx="12" fill="url(#textGrad)" />
      <path d="M 24,18 L 42,30 L 24,42 Z" fill="#020617" />
    </g>
  </svg>`;
}

export async function renderThumbnail(input: ThumbnailRenderInput): Promise<ThumbnailRenderOutput> {
  const startTime = Date.now();
  const provider = input.provider || 'Gemini Imagen 3';
  const resolution = input.resolution || '1280x720';
  const assetId = `mthumb-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  const mockActive = isMockSimulationActive();
  const apiKey = process.env.GEMINI_API_KEY;
  let storagePath = "";
  let usedProvider = provider;

  if (!mockActive && apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const promptText = `High click-through-rate YouTube thumbnail image, 16:9 widescreen format, cinematic luxury tech background. Subject: ${input.title || input.topic || "Tech Concept"}. Details: ${input.prompt}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: promptText,
        config: {
          imageConfig: {
            aspectRatio: '16:9'
          }
        }
      });

      // Check if image part was returned
      if (response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
        const base64Data = response.candidates[0].content.parts[0].inlineData.data;
        const mimeType = response.candidates[0].content.parts[0].inlineData.mimeType || "image/png";
        storagePath = `data:${mimeType};base64,${base64Data}`;
        usedProvider = "Gemini Imagen 3.1 Flash Production API";
      }
    } catch (e: any) {
      console.warn("[IMAGEN_RENDERER] Gemini image generation API fallback to dynamic SVG:", e.message);
    }
  }

  if (!storagePath) {
    const svgContent = generateDynamicSvg(input.title || input.topic || "Untitled Video Concept", input.prompt);
    storagePath = `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
    usedProvider = mockActive ? "Mock Local SVG Engine (Zero-Cost)" : "Dynamic SVG Engine (Fallback)";
  }

  const generationTime = Date.now() - startTime;

  return {
    assetId,
    status: 'SUCCESS',
    provider: usedProvider,
    generationTime,
    resolution,
    storagePath
  };
}
