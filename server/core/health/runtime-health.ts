/**
 * T9: Health check JUJUR per subsistem runtime.
 *
 * Masalah yang diperbaiki: server menjalankan banyak runtime bersamaan
 * (EAOS kernel + 23 runtime, publishing worker, scheduler, watchdog
 * policy/portfolio tiap 5 menit, render engine, dsb.) tetapi tidak ada
 * cara jujur untuk tahu apakah tiap bagian hidup atau mati. Satu-satunya
 * endpoint health adalah GET /api/health (liveness-only: { status: "ok",
 * uptime }) dan GET /api/platform/production-health yang mengklaim
 * overall "HEALTHY" + skor 100 secara hardcode (lihat platform-health.ts).
 *
 * Prinsip modul ini (sejalan K4: angka karangan = null, status = hasil
 * pemeriksaan nyata):
 * - Setiap check MEMERIKSA kenyataan: baca file DB dari disk + parse,
 *   tanya getRenderHealth() (jujur sejak T5), tanya getSchedulerHealth(),
 *   getWorkerHealth(), getHealthStatus() kernel, dan state sesi Google.
 * - TIDAK ADA latensi/status hardcode: latencyMs = durasi pemeriksaan
 *   itu sendiri (performance.now), status = hasil pemeriksaan.
 * - Check yang gagal (throw) tidak pernah menjatuhkan endpoint: ia
 *   dilaporkan sebagai unhealthy/degraded dengan pesan error-nya.
 * - Overall: "unhealthy" bila ada check KRITIS yang unhealthy (database,
 *   server) -> HTTP 503 di /api/health/detail; "degraded" bila ada check
 *   apa pun yang tidak healthy; "healthy" bila semua healthy.
 * - Watchdog policy/portfolio dicatat lewat recordWatchdogRun() dari
 *   server.ts (awal + tiap interval 5 menit): sebelum pernah jalan,
 *   statusnya "degraded" ("belum pernah jalan sejak server start"),
 *   bukan "healthy" karangan.
 */

import fs from "fs";
import path from "path";
import { getDbFile, getDB } from "../../db";
import { getRenderHealth } from "../../modules/render-engine/render-health";
import { getSchedulerHealth } from "../../modules/youtube/scheduler";
import { getWorkerHealth } from "../../modules/youtube/worker";
import { GoogleSession } from "../../connectors/google/google-session";
import { isMockSimulationActive } from "../runtime/simulation-mode";
import { CompanyBrainKernel } from "../eaos/kernel";

export type RuntimeCheckStatus =
  | "healthy"
  | "degraded"
  | "unhealthy"
  | "not_configured";
export type RuntimeOverallStatus = "healthy" | "degraded" | "unhealthy";

export interface SubsystemCheck {
  status: RuntimeCheckStatus;
  /** true = bila check ini unhealthy, keseluruhan = unhealthy (HTTP 503). */
  critical: boolean;
  checkedAt: string;
  /** Durasi pemeriksaan ini (ms, diukur nyata) — bukan latensi API eksternal. */
  latencyMs: number;
  details: Record<string, unknown>;
}

export interface RuntimeHealthReport {
  status: RuntimeOverallStatus;
  timestamp: string;
  uptimeSeconds: number;
  checks: Record<string, SubsystemCheck>;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function timed<T>(fn: () => T): {
  result: T | null;
  latencyMs: number;
  error: string | null;
} {
  const start = performance.now();
  try {
    return { result: fn(), latencyMs: round1(performance.now() - start), error: null };
  } catch (err) {
    return {
      result: null,
      latencyMs: round1(performance.now() - start),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function check(
  status: RuntimeCheckStatus,
  critical: boolean,
  latencyMs: number,
  details: Record<string, unknown>,
): SubsystemCheck {
  return { status, critical, checkedAt: new Date().toISOString(), latencyMs, details };
}

// ---------------------------------------------------------------------------
// Watchdog run registry (diisi server.ts — lihat recordWatchdogRun).
// ---------------------------------------------------------------------------

interface WatchdogRun {
  lastRunAt: string | null;
  lastOk: boolean;
  lastError: string | null;
  runs: number;
  failures: number;
}

const watchdogRuns = new Map<string, WatchdogRun>();

export function recordWatchdogRun(name: string, ok: boolean, error?: string): void {
  const prev = watchdogRuns.get(name) ?? {
    lastRunAt: null,
    lastOk: false,
    lastError: null,
    runs: 0,
    failures: 0,
  };
  watchdogRuns.set(name, {
    lastRunAt: new Date().toISOString(),
    lastOk: ok,
    lastError: ok ? null : error ?? "unknown error",
    runs: prev.runs + 1,
    failures: prev.failures + (ok ? 0 : 1),
  });
}

// ---------------------------------------------------------------------------
// Per-subsystem checks (semua pemeriksaan nyata, semua throw ditangkap).
// ---------------------------------------------------------------------------

function checkServer(): SubsystemCheck {
  const { result, latencyMs } = timed(() => {
    const mem = process.memoryUsage();
    return {
      uptimeSeconds: Math.floor(process.uptime()),
      rssMB: round1(mem.rss / 1024 / 1024),
      heapUsedMB: round1(mem.heapUsed / 1024 / 1024),
      heapTotalMB: round1(mem.heapTotal / 1024 / 1024),
      nodeVersion: process.version,
    };
  });
  // timed() di sini tidak pernah throw (process.* selalu tersedia); jaga-jaga:
  if (!result) return check("unhealthy", true, latencyMs, { error: "cannot read process metrics" });
  return check("healthy", true, latencyMs, result);
}

function checkDatabase(): SubsystemCheck {
  const file = getDbFile();
  const { result, latencyMs, error } = timed(() => {
    const raw = fs.readFileSync(file, "utf-8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("isi DB bukan objek JSON");
    }
    return {
      file: path.basename(file),
      sizeBytes: Buffer.byteLength(raw, "utf-8"),
      topLevelKeys: Object.keys(parsed).length,
      channelId: (parsed.channel as { id?: unknown } | undefined)?.id ?? null,
    };
  });
  if (!result) {
    return check("unhealthy", true, latencyMs, {
      file: path.basename(file),
      error: error ?? "gagal membaca/parse DB",
    });
  }
  return check("healthy", true, latencyMs, result);
}

function checkRender(): SubsystemCheck {
  const { result, latencyMs, error } = timed(() => getRenderHealth());
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca status render",
    });
  }
  // T5: getRenderHealth() sudah jujur — HEALTHY / DEGRADED / UNAVAILABLE.
  // ffmpeg tidak ada = fitur render mati, tapi aplikasi tetap jalan:
  // degraded, bukan unhealthy.
  return check(
    result.status === "HEALTHY" ? "healthy" : "degraded",
    false,
    latencyMs,
    {
      ffmpegInstalled: result.driver.ffmpegInstalled,
      ffmpegVersion: result.driver.ffmpegVersion,
      engineState: result.engineState,
      activeQueueDepth: result.metrics.activeQueueDepth,
      totalRenderedVideos: result.metrics.totalRenderedVideos,
      failedCount: result.metrics.failedCount,
    },
  );
}

function checkScheduler(): SubsystemCheck {
  const { result, latencyMs, error } = timed(() => getSchedulerHealth());
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca status scheduler",
    });
  }
  return check(
    result.running ? "healthy" : "degraded",
    false,
    latencyMs,
    {
      running: result.running,
      schedulesLoaded: result.schedulesLoaded,
      enabled: result.enabled,
      nextExecution: result.nextSchedule?.nextExecution ?? null,
      executedToday: result.executedToday,
    },
  );
}

function checkQueue(): SubsystemCheck {
  // Baca langsung dari getDB() (read-only) — getQueue() bisa menulis
  // (inisialisasi array kosong), tidak cocok untuk health check.
  const { result, latencyMs, error } = timed(() => {
    const queue = ((getDB() as any).publishingQueue ?? []) as Array<{
      status: string;
      updatedAt: string;
    }>;
    const now = Date.now();
    const byStatus = (s: string) => queue.filter((t) => t.status === s).length;
    const stuckRunning = queue.filter(
      (t) =>
        t.status === "RUNNING" &&
        t.updatedAt &&
        now - new Date(t.updatedAt).getTime() > 60 * 60 * 1000,
    ).length;
    return {
      total: queue.length,
      pending: byStatus("PENDING") + byStatus("WAITING"),
      running: byStatus("RUNNING"),
      failed: byStatus("FAILED"),
      stuckRunning,
    };
  });
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca queue",
    });
  }
  return check(
    result.stuckRunning > 0 ? "degraded" : "healthy",
    false,
    latencyMs,
    result,
  );
}

function checkPublishingWorker(): SubsystemCheck {
  const { result, latencyMs, error } = timed(() => getWorkerHealth());
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca status worker",
    });
  }
  return check(
    result.status === "Shutdown" ? "degraded" : "healthy",
    false,
    latencyMs,
    {
      status: result.status,
      tasksCompleted: result.tasksCompleted,
      tasksFailed: result.tasksFailed,
      tasksRetried: result.tasksRetried,
      lastActivity: result.lastActivity,
      workerId: result.workerId,
    },
  );
}

function checkYoutube(): SubsystemCheck {
  const { result, latencyMs, error } = timed(() => {
    const mockActive = isMockSimulationActive();
    const session = GoogleSession.getInstance().getSession();
    const connected =
      !mockActive && session.isConnected && !!session.encryptedTokens?.accessToken;
    const credentialsConfigured = !!(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    );
    return {
      connected,
      mode: mockActive ? "simulation" : connected ? "live" : "not_connected",
      credentialsConfigured,
    };
  });
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca status sesi Google",
    });
  }
  // Belum terhubung = fitur YouTube tidak aktif, bukan aplikasi mati:
  // "not_configured", bukan klaim "healthy" dan bukan "unhealthy".
  return check(
    result.connected ? "healthy" : "not_configured",
    false,
    latencyMs,
    result,
  );
}

function checkEaosKernel(): SubsystemCheck {
  const { result, latencyMs, error } = timed(() =>
    CompanyBrainKernel.getInstance().getHealthStatus(),
  );
  if (!result) {
    return check("degraded", false, latencyMs, {
      error: error ?? "gagal membaca status kernel",
    });
  }
  const activeRuntimes = Array.isArray(result.activeRuntimes)
    ? result.activeRuntimes.length
    : null;
  return check(
    result.kernelBooted ? "healthy" : "degraded",
    false,
    latencyMs,
    {
      booted: !!result.kernelBooted,
      activeRuntimes,
      workerPoolQueueLength: result.workerPool?.taskQueueLength ?? null,
    },
  );
}

function checkWatchdog(name: string, label: string): SubsystemCheck {
  const started = performance.now();
  const run = watchdogRuns.get(name);
  const latencyMs = round1(performance.now() - started);
  if (!run || !run.lastRunAt) {
    return check("degraded", false, latencyMs, {
      label,
      lastRunAt: null,
      lastOk: false,
      runs: 0,
      failures: 0,
      note: "belum pernah jalan sejak server start",
    });
  }
  const ageMs = Date.now() - new Date(run.lastRunAt).getTime();
  const details: Record<string, unknown> = {
    label,
    lastRunAt: run.lastRunAt,
    lastOk: run.lastOk,
    runs: run.runs,
    failures: run.failures,
    lastError: run.lastError,
    ageSeconds: Math.floor(ageMs / 1000),
  };
  if (!run.lastOk) {
    return check("degraded", false, latencyMs, {
      ...details,
      note: "run terakhir gagal",
    });
  }
  // Jadwal watchdog = tiap 5 menit; toleransi 2x jadwal + 60 detik boot.
  if (ageMs > 11 * 60 * 1000) {
    return check("degraded", false, latencyMs, {
      ...details,
      note: "run terakhir sudah lebih dari 11 menit (jadwal 5 menit)",
    });
  }
  return check("healthy", false, latencyMs, details);
}

// ---------------------------------------------------------------------------
// Laporan gabungan.
// ---------------------------------------------------------------------------

export function getRuntimeHealth(): RuntimeHealthReport {
  const checks: Record<string, SubsystemCheck> = {
    server: checkServer(),
    database: checkDatabase(),
    render: checkRender(),
    scheduler: checkScheduler(),
    queue: checkQueue(),
    publishingWorker: checkPublishingWorker(),
    youtube: checkYoutube(),
    eaosKernel: checkEaosKernel(),
    watchdogPolicy: checkWatchdog("policy", "Strategic Policy watchdog (5 menit)"),
    watchdogPortfolio: checkWatchdog(
      "portfolio",
      "Strategic Portfolio watchdog (5 menit)",
    ),
  };

  const values = Object.values(checks);
  let status: RuntimeOverallStatus = "healthy";
  if (values.some((c) => c.critical && c.status === "unhealthy")) {
    status = "unhealthy";
  } else if (values.some((c) => c.status !== "healthy")) {
    status = "degraded";
  }

  return {
    status,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    checks,
  };
}
