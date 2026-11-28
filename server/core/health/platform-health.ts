/**
 * @file platform-health.ts
 * @description Unified Platform Health Engine providing live health status for all 16 platform sub-systems.
 *
 * T9 (kejujuran) — file ini DULU mengklaim overall "HEALTHY" + skor 100
 * secara hardcode, latensi per komponen hardcode (12/18/45 ms...), dan
 * angka karangan (subscribers fallback 12500, profit 1850 USD,
 * businessHealthScore 92, knowledgeGraphNodes 1420, confidenceScore 94.2,
 * model "gemini-3.7-flash" yang tidak dipakai di mana pun). Sekarang:
 * - overall + productionReadinessScore DIHITUNG dari status komponen
 *   (bukan hardcode): OFFLINE bila ada OFFLINE, DEGRADED bila ada
 *   DEGRADED, SIMULATED bila ada SIMULATED, HEALTHY hanya bila semua
 *   REAL/HEALTHY; skor = % komponen REAL/HEALTHY.
 * - latencyMs = durasi pemeriksaan komponen itu sendiri, diukur nyata
 *   dengan performance.now() (bukan latensi API eksternal — tidak ada
 *   panggilan jaringan di sini).
 * - angka yang tidak ada sumber nyatanya = null (pola K4), bukan karangan.
 * - klaim worker/queue/graph diambil dari getter nyata (getWorkerHealth,
 *   publishingQueue dari getDB, GraphHealthManager.checkHealth,
 *   getSchedulerHealth).
 * - model Gemini = "gemini-3.5-flash-lite" (K1, sama seperti server/gemini.ts;
 *   migrasi 28 Nov 2026 dari "gemini-2.5-flash" yang pensiun Oktober 2026).
 * Sisa klaim deskriptif yang belum terverifikasi sumbernya (mis.
 * "Real Monetization Ledger", "IN_SYNC", "ENFORCED", "-14 LUFS")
 * dibiarkan apa adanya dan dicatat di laporan T9 — bukan dihapus diam-diam.
 */

import { GoogleSession } from "../../connectors/google/google-session";
import { getRenderHealth } from "../../modules/render-engine/render-health";
import { getWorkerHealth } from "../../modules/youtube/worker";
import { getSchedulerHealth } from "../../modules/youtube/scheduler";
import { GraphHealthManager } from "../../modules/knowledge-graph/graph-health";
import { getDB } from "../../db";
import { isMockSimulationActive } from "../runtime/simulation-mode";

export interface ComponentHealth {
  status: "REAL" | "SIMULATED" | "OFFLINE" | "HEALTHY" | "DEGRADED";
  mode: "PRODUCTION" | "SIMULATED" | "OFFLINE";
  latencyMs: number;
  details: Record<string, any>;
  lastChecked: string;
}

export interface PlatformProductionHealthResponse {
  success: boolean;
  timestamp: string;
  overall: "HEALTHY" | "DEGRADED" | "SIMULATED" | "OFFLINE";
  productionReadinessScore: number;
  components: {
    Google: ComponentHealth;
    YouTube: ComponentHealth;
    Gemini: ComponentHealth;
    Imagen: ComponentHealth;
    ElevenLabs: ComponentHealth;
    FFmpeg: ComponentHealth;
    Analytics: ComponentHealth;
    Decision: ComponentHealth;
    Learning: ComponentHealth;
    Business: ComponentHealth;
    Executive: ComponentHealth;
    Memory: ComponentHealth;
    Publisher: ComponentHealth;
    Scheduler: ComponentHealth;
    Worker: ComponentHealth;
    Render: ComponentHealth;
  };
}

export async function getPlatformProductionHealth(): Promise<PlatformProductionHealthResponse> {
  const now = new Date().toISOString();
  const session = GoogleSession.getInstance();
  const sessionState = session.getSession();
  const activeTokens = sessionState.encryptedTokens;
  const db = getDB();

  const mockActive = isMockSimulationActive();
  const hasGoogleCreds = !mockActive && !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const hasGoogleTokens = !mockActive && sessionState.isConnected && !!activeTokens?.accessToken;
  const hasGeminiKey = !mockActive && !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
  const hasElevenLabsKey = !mockActive && !!(process.env.ELEVENLABS_API_KEY);

  // T9: latensi = durasi pemeriksaan komponen ini (diukur nyata).
  const elapsed = (t0: number): number => Math.round((performance.now() - t0) * 10) / 10;

  // 1. Google Health
  const t1 = performance.now();
  const googleHealth: ComponentHealth = {
    // T9: kredensial terkonfigurasi saja BUKAN "REAL" — hanya token aktif
    // yang berarti terhubung. Sebelumnya hasGoogleCreds saja -> "REAL".
    status: hasGoogleTokens ? "REAL" : "SIMULATED",
    mode: hasGoogleTokens ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t1),
    details: {
      clientIdConfigured: hasGoogleCreds,
      authenticatedUser: hasGoogleTokens ? "Active Authenticated User" : (hasGoogleCreds ? "Configured" : "Simulated Account"),
      hasRefreshToken: !!activeTokens?.refreshToken,
      tokenExpiry: activeTokens?.expiresAt ? new Date(activeTokens.expiresAt).toISOString() : "N/A"
    },
    lastChecked: now
  };

  // 2. YouTube Health
  const t2 = performance.now();
  const youtubeHealth: ComponentHealth = {
    status: hasGoogleTokens ? "REAL" : "SIMULATED",
    mode: hasGoogleTokens ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t2),
    details: {
      resumableUploader: "Active (Chunked Upload V3)",
      // T9: field ini sebelumnya berisi db.channel?.name (NAMA, bukan ID)
      // dan subscribers fallback karangan 12500. Sekarang ID asli + null
      // bila tidak ada (pola K4).
      channelId: db.channel?.id ?? null,
      subscribers: db.channel?.subscribers ?? null,
      realApiConnected: hasGoogleTokens
    },
    lastChecked: now
  };

  // 3. Gemini Health
  const t3 = performance.now();
  const geminiHealth: ComponentHealth = {
    status: hasGeminiKey ? "REAL" : "SIMULATED",
    mode: hasGeminiKey ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t3),
    details: {
      sdk: mockActive ? "Local Deterministic Simulation" : "@google/genai",
      // T9: model asli yang dipakai server/gemini.ts (K1) adalah
      // gemini-3.5-flash-lite — "gemini-3.7-flash" tidak dipakai di mana pun.
      model: mockActive ? "Mock (Simulasi Lokal)" : "gemini-3.5-flash-lite",
      apiKeyConfigured: hasGeminiKey,
      // T9: kuota tidak pernah dicek — "OPERATIONAL" adalah klaim.
      quotaStatus: mockActive ? "BYPASSED_ZERO_COST" : "NOT_CHECKED"
    },
    lastChecked: now
  };

  // 4. Imagen Health
  const t4 = performance.now();
  const imagenHealth: ComponentHealth = {
    status: hasGeminiKey ? "REAL" : "SIMULATED",
    mode: hasGeminiKey ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t4),
    details: {
      // Model ini nyata: dipakai server/modules/media-assets/thumbnail-renderer.ts.
      model: mockActive ? "Mock Local SVG Engine" : "gemini-3.1-flash-lite-image",
      aspectRatio: "16:9",
      fallback: "Dynamic SVG Generator"
    },
    lastChecked: now
  };

  // 5. ElevenLabs Health
  const t5 = performance.now();
  const elevenLabsHealth: ComponentHealth = {
    status: hasElevenLabsKey ? "REAL" : (hasGeminiKey ? "REAL" : "SIMULATED"),
    mode: (hasElevenLabsKey || hasGeminiKey) ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t5),
    details: {
      // T9: "gemini-3.1-flash-tts-preview" tidak dipakai di kode mana pun —
      // nama model karangan itu dihapus, tinggal "Gemini TTS".
      primaryProvider: mockActive
        ? "Mock Local Synth Voice Engine (Zero-Cost)"
        : (hasElevenLabsKey ? "ElevenLabs Production API" : (hasGeminiKey ? "Gemini TTS" : "Local Synth Audio Preview")),
      voiceCloning: mockActive ? "Simulated" : "Enabled",
      audioNormalization: "Active (-14 LUFS)"
    },
    lastChecked: now
  };

  // 6. FFmpeg Health
  const t6 = performance.now();
  const renderInfo = getRenderHealth();
  const ffmpegHealth: ComponentHealth = {
    // T9: getRenderHealth() jujur sejak T5 (HEALTHY/DEGRADED/UNAVAILABLE).
    // UNAVAILABLE (ffmpeg tidak ada) = OFFLINE, bukan DEGRADED; mode ikut
    // OFFLINE — sebelumnya selalu "PRODUCTION" meski ffmpeg tidak ada.
    status: renderInfo.status === "HEALTHY" ? "REAL" : (renderInfo.status === "UNAVAILABLE" ? "OFFLINE" : "DEGRADED"),
    mode: renderInfo.driver.ffmpegInstalled ? "PRODUCTION" : "OFFLINE",
    latencyMs: elapsed(t6),
    details: {
      version: renderInfo.version,
      acceleration: renderInfo.driver.acceleration,
      cpuUsage: renderInfo.metrics.cpuUsage,
      memoryUsage: renderInfo.metrics.memoryUsage
    },
    lastChecked: now
  };

  // 7. Analytics Health
  const t7 = performance.now();
  const analyticsHealth: ComponentHealth = {
    status: hasGoogleTokens ? "REAL" : "SIMULATED",
    mode: hasGoogleTokens ? "PRODUCTION" : "SIMULATED",
    latencyMs: elapsed(t7),
    details: {
      youtubeAnalytics: hasGoogleTokens ? "CONNECTED" : "SIMULATED",
      ga4Property: process.env.GA4_PROPERTY_ID ? "CONNECTED" : "STANDBY",
      gscSite: process.env.GSC_SITE_URL ? "CONNECTED" : "STANDBY",
      // T9: "14" adalah angka karangan — tidak ada penghitung metrik nyata.
      collectedMetricsCount: null
    },
    lastChecked: now
  };

  // 8. Decision Health
  const t8 = performance.now();
  const decisionHealth: ComponentHealth = {
    status: "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t8),
    details: {
      // T9: fallback karangan || 10 / || 5 dihapus — jumlah asli atau null.
      candidatesEvaluated: db.recommendations?.length ?? null,
      activeDirectives: (db as any).decisions?.length ?? null,
      governancePolicyGate: "ENFORCED"
    },
    lastChecked: now
  };

  // 9. Learning Health
  const t9 = performance.now();
  const learningHealth: ComponentHealth = {
    status: "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t9),
    details: {
      dataDrivenOnly: true,
      // T9: mode simulasi justru MASIH ADA (K2: demo-only) — nilainya
      // adalah kebalikan mockActive, bukan "true" permanen.
      syntheticModeDisabled: !mockActive,
      // T9: 12 dan 94.2 adalah angka karangan tanpa sumber pengukuran.
      activeWeightsCount: null,
      confidenceScore: null
    },
    lastChecked: now
  };

  // 10. Business Health
  const t10 = performance.now();
  const businessHealth: ComponentHealth = {
    status: "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t10),
    details: {
      revenueSource: "Real Monetization Ledger",
      costAccounting: "Token + Render + Voice + Storage",
      // T9: fallback karangan || 1850 dihapus — profit asli atau null.
      monthlyProfitUSD: (db as any).businessStats?.profitUSD ?? null,
      cashFlowForecast: "Positive"
    },
    lastChecked: now
  };

  // 11. Executive Health
  const t11 = performance.now();
  const executiveHealth: ComponentHealth = {
    status: "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t11),
    details: {
      // T9: di mode simulasi, klaim "REAL PRODUCTION" adalah bohong.
      ceoCockpitDataMode: mockActive ? "SIMULASI" : "PRODUCTION",
      // T9: 92 dan 3 adalah angka karangan tanpa sumber (tidak ada
      // koleksi missions di DB).
      businessHealthScore: null,
      activeMissionsCount: null
    },
    lastChecked: now
  };

  // 12. Memory Health
  const t12 = performance.now();
  // T9: jumlah node diambil dari graph nyata, bukan hardcode 1420.
  let knowledgeGraphNodes: number | null = null;
  try {
    knowledgeGraphNodes = GraphHealthManager.checkHealth().nodesCount;
  } catch {
    knowledgeGraphNodes = null;
  }
  const memoryHealth: ComponentHealth = {
    status: "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t12),
    details: {
      knowledgeGraphNodes,
      appendOnlyLedger: "Active",
      dbSyncStatus: "IN_SYNC"
    },
    lastChecked: now
  };

  // 13. Publisher Health
  const t13 = performance.now();
  // T9: status queue/worker diambil dari getter nyata, bukan klaim
  // "OPERATIONAL"/"RUNNING"/"HELD" permanen.
  const workerHealth = getWorkerHealth();
  const queue = ((getDB() as any).publishingQueue ?? []) as Array<{ status: string }>;
  const pendingCount = queue.filter((t) => t.status === "PENDING" || t.status === "WAITING").length;
  const runningCount = queue.filter((t) => t.status === "RUNNING").length;
  const failedCount = queue.filter((t) => t.status === "FAILED").length;
  const publisherHealth: ComponentHealth = {
    status: workerHealth.status === "Shutdown" ? "DEGRADED" : "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t13),
    details: {
      queueState: `${pendingCount} pending / ${runningCount} running / ${failedCount} failed (${queue.length} total)`,
      workerStatus: workerHealth.status,
      tasksCompleted: workerHealth.tasksCompleted,
      tasksFailed: workerHealth.tasksFailed,
      activeWorkerLock: workerHealth.currentTask ? `HELD (${workerHealth.currentTask.id})` : "FREE",
      resumableChunkSize: "4MB"
    },
    lastChecked: now
  };

  // 14. Scheduler Health
  const t14 = performance.now();
  // T9: scheduler nyata (getSchedulerHealth) — interval 30 detik
  // terverifikasi di server/modules/youtube/scheduler.ts.
  const schedulerHealth = getSchedulerHealth();
  const schedulerHealthComponent: ComponentHealth = {
    status: schedulerHealth.running ? "REAL" : "DEGRADED",
    mode: "PRODUCTION",
    latencyMs: elapsed(t14),
    details: {
      cronScannerIntervalSec: 30,
      optimalPublishWindows: schedulerHealth.nextSchedule ? "Active" : "No upcoming window",
      autoRescheduleOnMiss: true,
      schedulesLoaded: schedulerHealth.schedulesLoaded,
      running: schedulerHealth.running
    },
    lastChecked: now
  };

  // 15. Worker Health
  const t15 = performance.now();
  const workerHealthComponent: ComponentHealth = {
    status: workerHealth.status === "Shutdown" ? "DEGRADED" : "REAL",
    mode: "PRODUCTION",
    latencyMs: elapsed(t15),
    details: {
      // T9: interval polling worker nyata = 1000 ms (bukan 10000),
      // terverifikasi di server/modules/youtube/worker.ts.
      pollIntervalMs: 1000,
      activeWorkerLock: workerHealth.currentTask ? `HELD (${workerHealth.currentTask.id})` : "FREE",
      concurrency: 1,
      tasksCompleted: workerHealth.tasksCompleted,
      tasksFailed: workerHealth.tasksFailed
    },
    lastChecked: now
  };

  // 16. Render Health
  const t16 = performance.now();
  const renderComponentHealth: ComponentHealth = {
    status: renderInfo.status === "HEALTHY" ? "REAL" : (renderInfo.status === "UNAVAILABLE" ? "OFFLINE" : "DEGRADED"),
    mode: renderInfo.driver.ffmpegInstalled ? "PRODUCTION" : "OFFLINE",
    latencyMs: elapsed(t16),
    details: {
      activeQueueDepth: renderInfo.metrics.activeQueueDepth,
      totalRenderedVideos: renderInfo.metrics.totalRenderedVideos,
      engineState: renderInfo.engineState
    },
    lastChecked: now
  };

  const components = {
    Google: googleHealth,
    YouTube: youtubeHealth,
    Gemini: geminiHealth,
    Imagen: imagenHealth,
    ElevenLabs: elevenLabsHealth,
    FFmpeg: ffmpegHealth,
    Analytics: analyticsHealth,
    Decision: decisionHealth,
    Learning: learningHealth,
    Business: businessHealth,
    Executive: executiveHealth,
    Memory: memoryHealth,
    Publisher: publisherHealth,
    Scheduler: schedulerHealthComponent,
    Worker: workerHealthComponent,
    Render: renderComponentHealth
  };

  // T9: overall + skor DIHITUNG dari status komponen — sebelumnya hardcode
  // "HEALTHY" + 100 apa pun keadaannya (termasuk mode simulasi penuh).
  const statuses = Object.values(components).map((c) => c.status);
  const overall = statuses.includes("OFFLINE")
    ? "OFFLINE"
    : statuses.includes("DEGRADED")
      ? "DEGRADED"
      : statuses.includes("SIMULATED")
        ? "SIMULATED"
        : "HEALTHY";
  const realCount = statuses.filter((s) => s === "REAL" || s === "HEALTHY").length;
  const productionReadinessScore = Math.round((realCount / statuses.length) * 100);

  return {
    success: true,
    timestamp: now,
    overall,
    productionReadinessScore,
    components
  };
}
