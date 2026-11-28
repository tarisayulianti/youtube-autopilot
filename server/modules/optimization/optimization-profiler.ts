/**
 * @file optimization-profiler.ts
 * @description Ingests real-time system latency metrics and formats performance profiles.
 *
 * HONESTY (K4): previously EVERY field was fabricated (fixed base + Math.random()
 * noise: CPU 35+15, Gemini 1600+400ms, Imagen 3800+800ms, FPS 25+10, ...).
 * Now only CPU (from os.loadavg) and RAM used (from os freemem/totalmem) are
 * measured. All other fields are null (no probe exists for them) — never
 * invented constants. To make them real, wire actual samplers (e.g. record
 * Gemini call durations, FFmpeg render timings, queue depths).
 */

import os from "os";
import { optDb, PerformanceProfile } from "./optimization-db";

export class OptimizationProfiler {
  /**
   * Samples live variables to synthesize a comprehensive system performance profile
   */
  public static gatherSystemProfile(): PerformanceProfile {
    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    const cpuUtilizationPercent: number | null =
      cpus.length > 0 && Number.isFinite(loadAvg[0])
        ? Math.min(99.9, Math.round((loadAvg[0] / cpus.length) * 100 * 10) / 10)
        : null;
    const ramUtilizationMb: number | null = Math.round(
      (os.totalmem() - os.freemem()) / (1024 * 1024)
    );

    const profile: PerformanceProfile = {
      cpuUtilizationPercent,
      ramUtilizationMb,
      diskIoKbPs: null, // no disk-I/O probe exists
      databaseLatencyMs: null, // no DB latency sampler exists
      apiLatencyMs: null, // no API latency sampler exists
      geminiLatencyMs: null, // no Gemini call timing is recorded
      imagenLatencyMs: null, // no Imagen call timing is recorded
      elevenLabsLatencyMs: null, // no ElevenLabs call timing is recorded
      ffmpegRenderingSpeedFps: null, // no render timing is recorded
      workflowThroughputTps: null, // no throughput counter exists
      queueCongestionRatio: null, // no queue reader is wired in
      agentUtilizationPercent: null, // not measured
      planningEfficiencyScore: null, // no planning efficiency model exists
      executionEfficiencyScore: null, // no execution efficiency model exists
      timestamp: new Date().toISOString(),
    };

    // Store in our append-only profiles ledger
    optDb.profiles.push(profile);
    // Keep max 100 historical profiles to avoid unbounded memory growth
    if (optDb.profiles.length > 100) {
      optDb.profiles.shift();
    }

    return profile;
  }
}
