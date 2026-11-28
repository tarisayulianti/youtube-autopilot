import os from 'node:os';
import fs from 'node:fs';
import { SystemResourceSnapshot } from './executive-db.js';

// Baseline modul-level untuk delta process.cpuUsage() — pola yang sama
// seperti server/core/eaos/observability/metrics-collector.ts: butuh dua
// sampel, jadi panggilan pertama menghasilkan cpuUsagePct null.
let lastCpuUsage: NodeJS.CpuUsage | null = null;
let lastSampleAtMs: number | null = null;

function measureCpuUsagePct(): number | null {
  const nowMs = Date.now();
  const cpuUsage = process.cpuUsage();
  let pct: number | null = null;
  if (lastCpuUsage !== null && lastSampleAtMs !== null && nowMs > lastSampleAtMs) {
    const cpuDeltaMs =
      (cpuUsage.user - lastCpuUsage.user + (cpuUsage.system - lastCpuUsage.system)) / 1000;
    const elapsedMs = nowMs - lastSampleAtMs;
    pct = Math.round((cpuDeltaMs / elapsedMs) * 1000) / 10;
  }
  lastCpuUsage = cpuUsage;
  lastSampleAtMs = nowMs;
  return pct;
}

function measureDiskUsagePct(): number | null {
  try {
    const s = fs.statfsSync('/');
    if (!s.blocks) return null;
    return Math.round(((s.blocks - s.bfree) / s.blocks) * 1000) / 10;
  } catch {
    return null;
  }
}

export function evaluateSystemResources(): SystemResourceSnapshot {
  // HONESTY (29 Nov 2026): fungsi ini dulu mengembalikan snapshot
  // hardcode pada setiap panggilan (CPU 34.2%, GPU 78.4%, antrean render
  // 82.0%, token AI 412500, dst.) yang tampil sebagai angka nyata di
  // dashboard. Sekarang hanya CPU (delta process.cpuUsage), RAM (RSS /
  // total RAM) dan disk (fs.statfsSync) yang diukur nyata. GPU, storage
  // cloud, token AI dan kapasitas antrean tidak punya sumber pengukuran
  // di lingkungan ini, jadi null. Rekomendasi 'INCREASE GPU' dulu
  // didasarkan pada beban GPU karangan — tanpa sinyal kapasitas, null.
  const cpuUsagePct = measureCpuUsagePct();
  const ramUsagePct = Math.round((process.memoryUsage().rss / os.totalmem()) * 1000) / 10;
  const diskUsagePct = measureDiskUsagePct();

  return {
    cpuUsagePct,
    ramUsagePct,
    gpuLoadPct: null,
    diskUsagePct,
    cloudStoragePct: null,
    aiTokensUsedToday: null,
    renderQueueCapacityPct: null,
    uploadQueueCapacityPct: null,
    recommendation: null,
    notes: 'Belum ada data: tidak ada sumber pengukuran GPU, antrean render/upload, token AI, atau penyimpanan cloud di lingkungan ini.'
  };
}
