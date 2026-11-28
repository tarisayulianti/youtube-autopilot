import fs from 'fs';
import path from 'path';
import { 
  ChannelData, 
  VideoData, 
  CompetitorChannel, 
  TrendKeyword, 
  AiRecommendation, 
  ScriptItem, 
  PredictionResult, 
  ModelLog, 
  AlertWebhook,
  QueueTask,
  QueueHistoryEntry,
  PublishSchedule,
  SchedulerAuditLog
} from '../src/types';

// ---------------------------------------------------------------------------
// T2 — Jalur file database (lazy, bisa di-override test lewat env).
//
// Kenapa bukan migrasi SQLite/Postgres penuh (rekomendasi audit):
// - 127 call site saveDB + puluhan modul membaca/menulis 109 koleksi lewat
//   getDB()/saveDB() — migrasi ke tabel SQL berarti menulis ulang seluruh
//   lapisan akses data sekaligus, dengan risiko regresi besar.
// - Postgres/Drizzle di repo ini hanya mock (server/db/migration.ts adalah
//   MockPgClient; tidak ada server Postgres di lingkungan ini), dan
//   drizzle-orm tidak terinstal.
// - Jadi T2 ditempuh lewat penguatan maksimal penyimpanan JSON: kunci tulis
//   antar-proses, tulis atomik read-modify-write (updateDB), preservasi file
//   corrupt, validasi struktur, dan backup berkala berotasi. Migrasi SQL
//   tetap pekerjaan lanjutan yang tercatat (lihat laporan T2).
//
// Override path (untuk test): set env YT_APP_DB_PATH ke path file DB temp,
// absolut atau relatif terhadap cwd. Dievaluasi di SETIAP pemanggilan
// (bukan sekali saat module load) supaya test bisa mengesetnya di
// beforeEach/beforeAll sebelum getDB()/saveDB() pertama dipanggil.
// ---------------------------------------------------------------------------
export function getDbFile(): string {
  const override = (process.env.YT_APP_DB_PATH || "").trim();
  if (override) {
    return path.isAbsolute(override) ? override : path.join(process.cwd(), override);
  }
  return path.join(process.cwd(), "data", "app_db.json");
}

function getDataDir(): string {
  return path.dirname(getDbFile());
}

function getBackupFile(): string {
  return getDbFile() + ".bak";
}

function getTempFile(): string {
  return getDbFile() + ".tmp";
}

function getLockFile(): string {
  return getDbFile() + ".lock";
}

function getBackupsDir(): string {
  return path.join(getDataDir(), "backups");
}

// ---------------------------------------------------------------------------
// Kunci tulis antar-proses (T2).
//
// saveDB() yang lama sudah atomik DI DALAM satu proses (semua pemakaian
// fs.* di sini sinkron, jadi tidak bisa terpotong di tengah jalan), tapi
// dua proses yang menulis bersamaan (dua worker vitest, dua instance
// server) berbagi nama file .tmp/.bak yang sama dan bisa saling menimpa.
// Lock file eksklusif (open 'wx') menutup lubang itu. Lock bersifat
// re-entrant di dalam satu proses (mis. saveDB() di dalam mutator
// updateDB()) lewat counter kedalaman — bukan deadlock.
// ---------------------------------------------------------------------------
const LOCK_TIMEOUT_MS = 10_000;
const LOCK_STALE_MS = 30_000;
const LOCK_POLL_MS = 25;

let lockDepth = 0;
let lockFd: number | null = null;

function sleepSync(ms: number): void {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  } catch {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      /* spin fallback bila Atomics.wait tidak tersedia */
    }
  }
}

function readLockOwner(lockFile: string): { pid: number; createdAt: number } | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(lockFile, "utf-8"));
    if (typeof parsed?.pid === "number" && typeof parsed?.createdAt === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

function isLockStale(lockFile: string): boolean {
  const owner = readLockOwner(lockFile);
  if (owner) {
    if (Date.now() - owner.createdAt > LOCK_STALE_MS) return true;
    if (owner.pid !== process.pid) {
      try {
        process.kill(owner.pid, 0);
      } catch (e: any) {
        if (e?.code === "ESRCH") return true; // pemilik lock sudah mati
      }
    }
    return false;
  }
  // Isi lock tidak bisa dibaca: anggap basi hanya bila file-nya sudah tua.
  try {
    return Date.now() - fs.statSync(lockFile).mtimeMs > LOCK_STALE_MS;
  } catch {
    return true;
  }
}

function acquireDbLock(): void {
  if (lockDepth > 0) {
    lockDepth++;
    return;
  }
  const lockFile = getLockFile();
  const dir = getDataDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const deadline = Date.now() + LOCK_TIMEOUT_MS;
  for (;;) {
    try {
      lockFd = fs.openSync(lockFile, "wx");
      fs.writeFileSync(lockFd, JSON.stringify({ pid: process.pid, createdAt: Date.now() }));
      lockDepth = 1;
      return;
    } catch (err: any) {
      if (err?.code !== "EEXIST") throw err;
      if (isLockStale(lockFile)) {
        try {
          fs.unlinkSync(lockFile);
        } catch {}
        continue;
      }
      if (Date.now() >= deadline) {
        throw new Error(
          `[Database] Tidak bisa mengunci ${getDbFile()} dalam ${LOCK_TIMEOUT_MS}ms — proses lain sedang menulis. Tulis dibatalkan agar data tidak rusak.`
        );
      }
      sleepSync(LOCK_POLL_MS);
    }
  }
}

function releaseDbLock(): void {
  if (lockDepth === 0) return;
  lockDepth--;
  if (lockDepth > 0) return;
  try {
    if (lockFd !== null) fs.closeSync(lockFd);
  } catch {}
  lockFd = null;
  try {
    fs.unlinkSync(getLockFile());
  } catch {}
}

// ---------------------------------------------------------------------------
// Backup berkala berotasi (T2): selain .bak yang ditulis di setiap save,
// simpan snapshot bertimestamp maksimal 1x per jam di data/backups/,
// simpan 24 snapshot terbaru. Best-effort: kegagalan backup tidak pernah
// menggagalkan save.
// ---------------------------------------------------------------------------
const BACKUP_ROTATION_INTERVAL_MS = 60 * 60 * 1000;
const BACKUP_MAX_KEEP = 24;

function listSnapshots(dir: string): { f: string; mtime: number }[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => f.startsWith("app_db-") && f.endsWith(".json"))
      .map((f) => ({ f, mtime: fs.statSync(path.join(dir, f)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime);
  } catch {
    return [];
  }
}

function maybeRotateBackup(): void {
  try {
    const dir = getBackupsDir();
    const dbFile = getDbFile();
    if (!fs.existsSync(dbFile)) return;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const snaps = listSnapshots(dir);
    if (snaps.length > 0 && Date.now() - snaps[0].mtime < BACKUP_ROTATION_INTERVAL_MS) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    fs.copyFileSync(dbFile, path.join(dir, `app_db-${stamp}.json`));
    for (const old of listSnapshots(dir).slice(BACKUP_MAX_KEEP)) {
      try {
        fs.unlinkSync(path.join(dir, old.f));
      } catch {}
    }
  } catch (err) {
    console.warn("[Database] Backup berkala gagal (diabaikan, save tetap jalan):", err);
  }
}

function isPlainDbObject(v: unknown): v is DatabaseStructure {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function tryParseDbFile(file: string): DatabaseStructure | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
    return isPlainDbObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// Interface for the DB structure
export interface DatabaseStructure {
  channel: ChannelData;
  videos: VideoData[];
  competitors: CompetitorChannel[];
  trends: TrendKeyword[];
  recommendations: AiRecommendation[];
  scripts: ScriptItem[];
  predictions: PredictionResult[];
  monitoringLogs: ModelLog[];
  alerts: AlertWebhook[];
  publishingQueue?: QueueTask[];
  publishingQueueHistory?: QueueHistoryEntry[];
  schedules?: PublishSchedule[];
  schedulerAuditLogs?: SchedulerAuditLog[];
  marketplaceCatalog?: any[];
  marketplaceCatalogAuditLogs?: any[];
  publisherTrustRecords?: any[];
  marketplaceSigningAuditLogs?: any[];
  marketplaceInstallations?: any[];
  marketplaceInstallationHistory?: any[];
  multiChannelChannels?: any[];
  multiChannelProfiles?: any[];
  multiChannelAnalyticsProfiles?: any[];
  multiChannelPublishingProfiles?: any[];
  multiChannelProviderBindings?: any[];
  multiChannelPublishingJobs?: any[];
  multiChannelPublishingAuditLogs?: any[];
  multiChannelAnalyticsSnapshots?: any[];
  identityUsers?: any[];
  identityGroups?: any[];
  identityProviders?: any[];
  identitySessions?: any[];
  identityAuditLogs?: any[];
  webauthnCredentials?: any[];
  webauthnChallenges?: any[];
}


// S6 — DATA CONTOH (seed), BUKAN channel nyata.
// Identitas channel seed adalah fiktif ("Channel Contoh") agar tidak
// meniru channel YouTube yang benar-benar ada — sebelumnya seed ini
// memakai @techcraft_vanguard di kode dan ngulikpedia (channel nyata,
// lengkap dengan ID + avatar aslinya) di data/app_db.json, dua cerita
// yang berbeda. Angka-angka di bawah DITURUNKAN dari 4 video contoh
// (vid-001..004): views = jumlah views keempat video (414.800),
// watchTime = jumlah views x durasi tonton rata-rata (59.847 jam),
// impression = views / (median CTR 7,8%). isConnected: false karena
// tidak ada sesi/token Google yang aktif (K6 mengosongkan token);
// tampilan "BELUM LOGIN" di preview berasal dari sesi, bukan flag ini.
// Dipakai getDB()/updateDB() bila file DB belum ada atau rusak total (T2).
const defaultDB: DatabaseStructure = {
  channel: {
    id: "channel-001",
    name: "Channel Contoh",
    handle: "@channel_contoh",
    avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60",
    subscribers: 201,
    subscribersDiff: 12,
    views: 414800,
    viewsDiff: 15400,
    watchTime: 59847, // hours (diturunkan dari 4 video contoh)
    watchTimeDiff: 1200,
    ctr: 7.8, // percentage (median CTR 4 video contoh)
    ctrDiff: 0.3,
    impression: 5317949, // views / (median CTR 7,8%)
    returningViewers: 70,
    niche: "Tech & AI Software Development",
    isConnected: false,
    isSampleData: true
  },
  videos: [
    {
      id: "vid-001",
      title: "Building a Full-Stack AI App in 10 Minutes with Gemini 3.5!",
      description: "Learn how to build complete AI web applications leveraging Google's new Gemini 3.5 capabilities...",
      publishedAt: "2026-06-01T12:00:00Z",
      views: 124500,
      ctr: 8.4,
      averageViewDuration: 412, // 6m 52s
      averagePercentageViewed: 63.5,
      likes: 9800,
      comments: 742,
      shares: 1120,
      category: "Tech",
      tags: ["gemini", "ai development", "web development", "full stack", "vite"],
      hookPattern: "Starts with the physical final product running, then states: 'You are losing 90% of your development speed by not doing this.'",
      titleBlueprint: "[Action Verb] a [Desirable Product] in [Short Time] with [Trendy Tool]!"
    },
    {
      id: "vid-002",
      title: "Why I'm Moving All My Databases to Scale-to-Zero Cloud Providers",
      description: "As an independent developer, server costs add up. Today we analyze some amazing zero-cost database tiers...",
      publishedAt: "2026-05-20T14:30:00Z",
      views: 89300,
      ctr: 7.2,
      averageViewDuration: 520,
      averagePercentageViewed: 58.2,
      likes: 6400,
      comments: 489,
      shares: 612,
      category: "Tech",
      tags: ["databases", "cloud computing", "postgresql", "serverless", "devops"],
      hookPattern: "Displays a cloud billing invoice of $0.00: 'This is my exact hosting bill for 5 parallel production apps.'",
      titleBlueprint: "Why I'm Moving [Assets] to [Modern Alternative]"
    },
    {
      id: "vid-003",
      title: "The Cold Truth About Developer Burnout in 2026",
      description: "Let's sit down and talk about the current high-pressure developer landscape and AI's realistic role...",
      publishedAt: "2026-05-10T16:00:00Z",
      views: 156000,
      ctr: 9.1,
      averageViewDuration: 645,
      averagePercentageViewed: 68.7,
      likes: 18200,
      comments: 2450,
      shares: 3490,
      category: "Education",
      tags: ["burnout", "career advice", "mental health", "software engineer", "work life"],
      hookPattern: "Silent cinematic shot of code being closed, then voiceover: 'At 3:00 AM, it hit me that I was simulating a life instead of living it.'",
      titleBlueprint: "The Cold Truth About [Vulnerability] in [Current Year]"
    },
    {
      id: "vid-004",
      title: "How to Build an LLM Router from Scratch (No Heavy Libraries)",
      description: "Libraries like LangChain are cool, but building raw TypeScript routers yourself teaches you everything...",
      publishedAt: "2026-04-28T11:00:00Z",
      views: 45000,
      ctr: 5.1,
      averageViewDuration: 380,
      averagePercentageViewed: 42.1,
      likes: 2100,
      comments: 135,
      shares: 110,
      category: "Tech",
      tags: ["large language models", "llm router", "ai engineering", "typescript", "clean code"],
      hookPattern: "Shows terminal speed and size diagnostics with a single line: 'We're stripping 42 megabytes of library bloating today.'",
      titleBlueprint: "How to Build a [Complex AI Module] from Scratch"
    }
  ],
  competitors: [
    {
      id: "comp-001",
      name: "ByteSize Architect",
      handle: "@bytesize_architect",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60",
      subscribers: 382000,
      views: 7420000,
      topTopics: ["Next.js 16", "Supabase", "Cursor IDE Hacks", "Rust for Web"],
      gapScore: 78,
      opportunityGap: "We lack high-performing content regarding Next.js frameworks. Huge viewer search volume identified."
    },
    {
      id: "comp-002",
      name: "Code Whisperer Pro",
      handle: "@code_whisperer",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=60",
      subscribers: 195000,
      views: 3120000,
      topTopics: ["Python Automation", "LLM APIs", "Ollama Local Setup", "Docker"],
      gapScore: 62,
      opportunityGap: "Their local Ollama videos are average quality, but attract massive organic views. Outstanding opportunity for a polished TypeScript Ollama system tutorial."
    }
  ],
  trends: [
    {
      keyword: "Gemini 3.5 Live API",
      category: "Tech",
      trendScore: 94,
      momentum: "up",
      searchVolume: "240k searches",
      trendingVideos: ["Live API Voice Tutorial", "Building Real-Time Translators"]
    },
    {
      keyword: "Scale-to-Zero PostgreSQL",
      category: "Finance",
      trendScore: 82,
      momentum: "up",
      searchVolume: "85k searches",
      trendingVideos: ["DB Hosting Hacks", "Zero Cost FullStack Guide"]
    },
    {
      keyword: "Multi-Agent System Frameworks",
      category: "Tech",
      trendScore: 89,
      momentum: "up",
      searchVolume: "160k searches",
      trendingVideos: ["Autonomous Developer Agent Setup", "Multi-Agent VS Chain of Thought"]
    },
    {
      keyword: "AI Coding Assistant Fatigue",
      category: "Lifestyle",
      trendScore: 75,
      momentum: "stable",
      searchVolume: "62k searches",
      trendingVideos: ["Why I stopped using AI Copilot", "Can AI actually write a library?"]
    }
  ],
  recommendations: [
    {
      id: "rec-001",
      title: "Building an Autonomous Agent that Writes App Store Code on Autopilot",
      reason: "Combines high Trend Score of Multi-Agent Systems (89) with your audience's clear preference for actual step-by-step building blueprint videos.",
      targetDuration: "14:20",
      predictedCtr: 8.9,
      predictedViews: 145000,
      predictedEngagement: 92,
      score: 96,
      category: "Tech"
    },
    {
      id: "rec-002",
      title: "The $0.00 Modern SaaS Stack for Indie Hackers in 2026",
      reason: "Direct response to 'scale-to-zero database' trend. Taps your second-best video hook (0-cost database) for maximum ctr prediction.",
      targetDuration: "17:10",
      predictedCtr: 8.1,
      predictedViews: 110000,
      predictedEngagement: 88,
      score: 91,
      category: "Finance"
    },
    {
      id: "rec-003",
      title: "I Replaced My Python Dev Agent with an Ultra-Fast TypeScript Service",
      reason: "High viewer interest in Ollama and server-side TS. Taps current AI developer assistant performance concerns.",
      targetDuration: "11:45",
      predictedCtr: 7.6,
      predictedViews: 85000,
      predictedEngagement: 84,
      score: 86,
      category: "Tech"
    }
  ],
  scripts: [],
  // S6: prediksi seed dihitung ULANG dengan model T4 ASLI
  // (buildHistoricalEstimate, median riwayat 4 video contoh) — bukan
  // angka skala lama (95.000/180.000 views, engagement 82/92). Tidak ada
  // hasil aktual: video ini belum pernah diunggah/dipublikasikan, jadi
  // actual* DIHAPUS dan status "pending" (K4: jangan mengarang outcome).
  predictions: [
    {
      id: "pred-001",
      title: "Build your own Claude Desktop App in 5 Minutes!",
      category: "Tech",
      duration: 300,
      predictedCtr: 7.8,
      predictedViews: 106900,
      predictedEngagement: 8.9,
      predictedWatchTime: 49815400,
      sampleSize: 4,
      sampleScope: "channel",
      viewsRangeLow: 78225,
      viewsRangeHigh: 132375,
      ctrRangeLow: 6.7,
      ctrRangeHigh: 8.6,
      method:
        "Estimasi statistik (median) dari 4 video seluruh channel (kategori \"Tech\" hanya punya 3 video, kurang dari 5 untuk sampel kategori) dengan views > 0. CTR = median CTR riwayat (7.8%, rentang antarkuartil 6.7–8.6%). Views = median views riwayat (106.900, rentang antarkuartil 78.225–132.375). Judul video TIDAK mengubah angka — tidak ada bonus kata kunci. Akurasi diukur lewat backtest leave-one-out: galat median views 41.1%.",
      backtest: {
        method: "leave-one-out-median",
        sampleSize: 4,
        medianAbsPctErrorViews: 41.1,
        medianAbsPctErrorCtr: 18.8,
        within50PctViews: 75,
      },
      status: "pending",
      createdAt: "2026-06-05T12:00:00Z"
    },
    {
      id: "pred-002",
      title: "Is Next.js 16 actually faster, or is it just hype?",
      category: "Education",
      duration: 720,
      predictedCtr: 7.8,
      predictedViews: 106900,
      predictedEngagement: 8.9,
      predictedWatchTime: 49815400,
      sampleSize: 4,
      sampleScope: "channel",
      viewsRangeLow: 78225,
      viewsRangeHigh: 132375,
      ctrRangeLow: 6.7,
      ctrRangeHigh: 8.6,
      method:
        "Estimasi statistik (median) dari 4 video seluruh channel (kategori \"Education\" hanya punya 1 video, kurang dari 5 untuk sampel kategori) dengan views > 0. CTR = median CTR riwayat (7.8%, rentang antarkuartil 6.7–8.6%). Views = median views riwayat (106.900, rentang antarkuartil 78.225–132.375). Judul video TIDAK mengubah angka — tidak ada bonus kata kunci. Akurasi diukur lewat backtest leave-one-out: galat median views 41.1%.",
      backtest: {
        method: "leave-one-out-median",
        sampleSize: 4,
        medianAbsPctErrorViews: 41.1,
        medianAbsPctErrorCtr: 18.8,
        within50PctViews: 75,
      },
      status: "pending",
      createdAt: "2026-06-10T10:00:00Z"
    }
  ],
  // S6: SATU entri jujur dari backtest leave-one-out model T4 pada 4 video
  // contoh (bukan klaim akurasi 86,4% / "highly calibrated" dan bukan
  // puluhan log drift yang mengutip outcome karangan pred-002 lama).
  // accuracy = 100 - galat median views backtest (58.9 = 100 - 41.1).
  monitoringLogs: [
    {
      id: "log-001",
      timestamp: "2026-06-12T00:00:00Z",
      accuracy: 58.9,
      predictionError: 41.1,
      status: "warning",
      details: "S6: akurasi terukur dari backtest leave-one-out model T4 pada 4 video contoh (galat median views 41.1%). Bukan klaim akurasi; ukur ulang setelah sinkronisasi data nyata."
    }
  ],
  alerts: [
    {
      id: "alert-001",
      platform: "discord",
      endpoint: "https://discord.com/api/webhooks/dummy-id-12345",
      enabled: true,
      events: {
        ctrDrop: true,
        retentionDrop: true,
        accuracyDrop: true,
        newTrend: true
      }
    }
  ],
  publishingQueue: [],
  publishingQueueHistory: [],
  schedules: [],
  schedulerAuditLogs: [],
  identityUsers: [],
  identityGroups: [],
  identityProviders: [],
  identitySessions: [],
  identityAuditLogs: [],
  webauthnCredentials: [],
  webauthnChallenges: []
};

// Helper inside our Express server to read and write database state with atomic transaction safety
export function getDB(): DatabaseStructure {
  const dir = getDataDir();
  const dbFile = getDbFile();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(dbFile)) {
    saveDB(defaultDB);
    return defaultDB;
  }

  const parsed = tryParseDbFile(dbFile);
  if (parsed) return parsed;

  console.warn("[Database] Failed to parse app_db.json. Attempting disaster recovery from backup...");
  const backupFile = getBackupFile();
  if (fs.existsSync(backupFile)) {
    const recovered = tryParseDbFile(backupFile);
    if (recovered) {
      try {
        fs.copyFileSync(backupFile, dbFile);
        console.log("[Database] Disaster recovery successful. State restored from backup.");
        return recovered;
      } catch (e) {
        console.error("[Database] Could not restore backup over main file:", e);
      }
    } else {
      console.error("[Database] Backup is also corrupted/unreadable.");
    }
  }

  // T2: file utama DAN backup rusak — JANGAN diam-diam menimpa data user
  // dengan seed (perilaku lama = data hilang tanpa jejak). Amankan file
  // corrupt apa adanya agar bisa diperiksa/diperbaiki manual, baru seed ulang.
  const corruptName = `${dbFile}.corrupt-${new Date().toISOString().replace(/[:.]/g, "-")}`;
  try {
    fs.renameSync(dbFile, corruptName);
    console.error(
      `[Database] KRITIS: app_db.json DAN backup-nya rusak/tidak bisa dibaca. ` +
        `File corrupt diamankan ke ${corruptName} (TIDAK dihapus). ` +
        `Database di-seed ulang dari default — periksa file corrupt tersebut sebelum menganggap data hilang.`
    );
  } catch (e) {
    console.error("[Database] KRITIS: gagal mengamankan file corrupt, tetap seed ulang:", e);
  }

  saveDB(defaultDB);
  return defaultDB;
}

/**
 * T2 — tulis file DB dengan asumsi lock SUDAH dipegang pemanggil.
 * Isinya sama dengan saveDB() lama: backup .bak → tulis .tmp → verifikasi
 * parse → rename atomik → rollback ke .bak bila gagal. Plus rotasi backup
 * berkala (best-effort, tidak pernah menggagalkan save).
 */
function writeDbFile(data: DatabaseStructure): void {
  const dir = getDataDir();
  const dbFile = getDbFile();
  const tempFile = getTempFile();
  const backupFile = getBackupFile();

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  try {
    // 1. Write current state to backup if it exists
    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, backupFile);
    }

    // 2. Perform Dual-Write to temporary file
    const serialized = JSON.stringify(data, null, 2);
    fs.writeFileSync(tempFile, serialized, "utf-8");

    // 3. Verify written temporary file is parse-safe
    const tempRaw = fs.readFileSync(tempFile, "utf-8");
    JSON.parse(tempRaw);

    // 4. Atomically replace main file with verified temp file
    fs.renameSync(tempFile, dbFile);

    // 5. Backup berkala berotasi (best-effort)
    maybeRotateBackup();
  } catch (err) {
    console.error("[Database] Critical write failure. Rolling back database to previous backup state...", err);
    if (fs.existsSync(backupFile)) {
      try {
        fs.copyFileSync(backupFile, dbFile);
        console.log("[Database] Rollback completed successfully.");
      } catch (rollbackErr) {
        console.error("[Database] Critical rollback failure:", rollbackErr);
      }
    }
    throw err;
  }
}

export function saveDB(data: DatabaseStructure): void {
  acquireDbLock();
  try {
    writeDbFile(data);
  } finally {
    releaseDbLock();
  }
}

/**
 * T2 — read-modify-write ATOMIK untuk writer bersamaan (watchdog 5 menit,
 * publishing worker, scheduler, request handler).
 *
 * Masalah yang diperbaiki: pola lama `const db = getDB(); ...await...;
 * db.x.push(...); saveDB(db)` membaca snapshot, lalu menimpa seluruh file
 * dengan snapshot lama — perubahan writer lain di antaranya HILANG
 * (lost update). updateDB() memegang kunci tulis selama baca → mutasi
 * sinkron → tulis, jadi tidak ada celah antar baca dan tulis.
 *
 * Mutator WAJIB sinkron dan tidak boleh memanggil getDB()/saveDB() di
 * dalamnya (gunakan objek `db` yang diberikan; saveDB() di dalam mutator
 * tetap aman karena lock re-entrant, tapi tidak diperlukan).
 * Bila file DB rusak saat updateDB dipanggil, lempar error — pemanggil
 * harus menjalankan getDB() dulu agar jalur recovery backup berjalan.
 */
export function updateDB(mutator: (db: DatabaseStructure) => void): DatabaseStructure {
  acquireDbLock();
  try {
    const dbFile = getDbFile();
    let db: DatabaseStructure;
    if (!fs.existsSync(dbFile)) {
      // Belum ada file: mulai dari salinan seed (bukan referensi defaultDB
      // agar mutator tidak memutasi seed di memori).
      db = JSON.parse(JSON.stringify(defaultDB)) as DatabaseStructure;
    } else {
      const parsed = tryParseDbFile(dbFile);
      if (!parsed) {
        throw new Error(
          `[Database] ${dbFile} rusak/tidak bisa di-parse saat updateDB — jalankan getDB() dulu untuk recovery dari backup, atau perbaiki file secara manual.`
        );
      }
      db = parsed;
    }
    mutator(db);
    writeDbFile(db);
    return db;
  } finally {
    releaseDbLock();
  }
}
