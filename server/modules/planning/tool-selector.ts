/**
 * @file tool-selector.ts
 * @description Evaluates and selects the optimal AI/automation tool provider based on latency, cost, and availability.
 */

import { ToolSelection } from "./planning-db";

export class ToolSelector {
  private static toolCatalog: ToolSelection[] = [
    {
      toolId: "tool-gemini-pro",
      name: "Gemini 2.5 Pro Text reasoning",
      provider: "Gemini",
      latencyMs: 1200,
      costUsd: 0.015,
      confidence: 98,
      availability: "HIGH"
    },
    {
      toolId: "tool-gemini-flash",
      name: "Gemini 2.5 Flash swift processing",
      provider: "Gemini",
      latencyMs: 450,
      costUsd: 0.0015,
      confidence: 92,
      availability: "HIGH"
    },
    {
      toolId: "tool-imagen",
      name: "Imagen 3 Graphic Compositor",
      provider: "Imagen",
      latencyMs: 4000,
      costUsd: 0.03,
      confidence: 95,
      availability: "HIGH"
    },
    {
      toolId: "tool-elevenlabs",
      name: "ElevenLabs Prime Voice synthesizer",
      provider: "ElevenLabs",
      latencyMs: 2500,
      costUsd: 0.05,
      confidence: 96,
      availability: "MEDIUM"
    },
    {
      toolId: "tool-ffmpeg-cloud",
      name: "FFmpeg Cloud Transcoding node",
      provider: "FFmpeg",
      latencyMs: 8000,
      costUsd: 0.10,
      confidence: 99,
      availability: "HIGH"
    },
    {
      toolId: "tool-youtube-api",
      name: "YouTube Data v3 API Connector",
      provider: "YouTube",
      latencyMs: 300,
      costUsd: 0.0,
      confidence: 99,
      availability: "HIGH"
    },
    {
      toolId: "tool-analytics",
      name: "Recharts & D3 Real-time Engine",
      provider: "Analytics",
      latencyMs: 120,
      costUsd: 0.0,
      confidence: 100,
      availability: "HIGH"
    }
  ];

  /**
   * Evaluates the active catalog and matches the best tool provider for a given task requirement.
   */
  public static selectBestTool(capability: string, constraints?: { maxLatencyMs?: number; maxCostUsd?: number }): ToolSelection {
    let filtered = this.toolCatalog;

    // Direct matching based on capability keywords
    const cap = capability.toLowerCase();
    if (cap.includes("render") || cap.includes("video") || cap.includes("transcode")) {
      filtered = this.toolCatalog.filter(t => t.provider === "FFmpeg");
    } else if (cap.includes("image") || cap.includes("thumbnail") || cap.includes("art")) {
      filtered = this.toolCatalog.filter(t => t.provider === "Imagen");
    } else if (cap.includes("voice") || cap.includes("speech") || cap.includes("audio")) {
      filtered = this.toolCatalog.filter(t => t.provider === "ElevenLabs");
    } else if (cap.includes("publish") || cap.includes("upload") || cap.includes("youtube")) {
      filtered = this.toolCatalog.filter(t => t.provider === "YouTube");
    } else if (cap.includes("analytics") || cap.includes("ctr") || cap.includes("metrics")) {
      filtered = this.toolCatalog.filter(t => t.provider === "Analytics");
    } else {
      // Default to Gemini models
      filtered = this.toolCatalog.filter(t => t.provider === "Gemini");
    }

    if (filtered.length === 0) {
      return this.toolCatalog[1]; // Fallback to Gemini Flash
    }

    // Filter by constraints
    if (constraints) {
      if (constraints.maxLatencyMs) {
        const withLatency = filtered.filter(t => t.latencyMs <= constraints.maxLatencyMs!);
        if (withLatency.length > 0) filtered = withLatency;
      }
      if (constraints.maxCostUsd) {
        const withCost = filtered.filter(t => t.costUsd <= constraints.maxCostUsd!);
        if (withCost.length > 0) filtered = withCost;
      }
    }

    // Sort by confidence / latency (higher confidence, lower latency preferred)
    return filtered.sort((a, b) => {
      if (b.confidence !== a.confidence) {
        return b.confidence - a.confidence;
      }
      return a.latencyMs - b.latencyMs;
    })[0];
  }

  public static listAllTools(): ToolSelection[] {
    return this.toolCatalog;
  }
}
export default ToolSelector;
