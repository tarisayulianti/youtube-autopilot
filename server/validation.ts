/**
 * T7: Validasi input API dengan zod.
 *
 * Masalah yang diperbaiki: endpoint API menerima body/param/query apa pun
 * tanpa validasi skema — field salah tipe lolos, string raksasa bisa masuk
 * ke DB, dan field arbitrer bisa menimpa data (mis. POST /api/channel
 * me-spread seluruh req.body ke objek channel). Middleware sanitizeInputs
 * (server/security.ts) hanya membersihkan prototype pollution & karakter
 * berbahaya — itu BUKAN validasi skema.
 *
 * Pendekatan: zod (satu pendekatan, dipakai konsisten di semua endpoint
 * utama). Alasan memilih zod dibanding validasi manual:
 * - satu sumber kebenaran per endpoint (skema = dokumentasi aturan),
 * - pesan error per-field otomatis (field mana + kenapa),
 * - unknown keys ditolak (strictObject) atau diizinkan eksplisit
 *   (looseObject) — tidak ada lagi field liar yang diam-diam masuk DB.
 *
 * Perilaku: input tidak valid -> 400 { error, code: "VALIDATION_ERROR",
 * details: [{ field, message }] }. Input valid -> req.body/req.params
 * diganti hasil parse (sudah di-trim, hanya field yang diizinkan).
 * Batas JSON 1 MB dari express.json tetap berlaku (audit: sudah bagus).
 */
import { z } from "zod";
import type { NextFunction, Request, Response } from "express";

export interface ValidationIssue {
  field: string;
  message: string;
}

function formatIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "(body)",
    message: issue.message,
  }));
}

export function validationErrorResponse(res: Response, error: z.ZodError) {
  const details = formatIssues(error);
  return res.status(400).json({
    error: `Input tidak valid: ${details
      .map((d) => `${d.field} — ${d.message}`)
      .join("; ")}`,
    code: "VALIDATION_ERROR",
    details,
  });
}

/** Middleware: validasi req.body terhadap skema zod. */
export function validateBody(schema: z.ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      validationErrorResponse(res, result.error);
      return;
    }
    req.body = result.data;
    next();
  };
}

/** Middleware: validasi req.params terhadap skema zod. */
export function validateParams(schema: z.ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      validationErrorResponse(res, result.error);
      return;
    }
    req.params = result.data as typeof req.params;
    next();
  };
}

// ---------------------------------------------------------------------------
// Primitif bersama
// ---------------------------------------------------------------------------

/** String wajib, di-trim, tidak boleh kosong, dibatasi panjangnya. */
const reqStr = (label: string, max = 200) =>
  z
    .string({ error: `${label} wajib berupa teks.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

/** String opsional, di-trim, dibatasi panjangnya. */
const optStr = (label: string, max = 200) =>
  z
    .string({ error: `${label} wajib berupa teks.` })
    .trim()
    .max(max, `${label} maksimal ${max} karakter.`)
    .optional();

/** ID (param/body): string tidak kosong, maksimal 128 karakter. */
const idStr = (label = "ID") =>
  z
    .string({ error: `${label} wajib berupa teks.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(128, `${label} maksimal 128 karakter.`);

/** ID opsional. */
const optId = (label = "ID") => idStr(label).optional();

/** Metrik numerik: angka dalam rentang, boleh null (K4: "belum ada data"), boleh absen. */
const metric = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label} wajib berupa angka.` })
    .min(min, `${label} minimal ${min}.`)
    .max(max, `${label} maksimal ${max}.`)
    .nullable()
    .optional();

/** Array string, dibatasi jumlah item dan panjang tiap item. */
const strArray = (label: string, maxItems: number, maxLen = 100) =>
  z
    .array(
      z
        .string({ error: `${label} wajib berupa daftar teks.` })
        .trim()
        .min(1, `${label} tidak boleh berisi teks kosong.`)
        .max(maxLen, `Tiap ${label} maksimal ${maxLen} karakter.`),
      { error: `${label} wajib berupa daftar.` },
    )
    .max(maxItems, `${label} maksimal ${maxItems} item.`)
    .optional();

/** URL http(s) opsional, dibatasi panjangnya. */
const optHttpUrl = (label: string, max = 500) =>
  z
    .string({ error: `${label} wajib berupa teks.` })
    .trim()
    .max(max, `${label} maksimal ${max} karakter.`)
    .regex(/^https?:\/\/\S+$/, `${label} harus URL http(s) yang valid.`)
    .optional();

// ---------------------------------------------------------------------------
// Skema endpoint (server.ts)
// ---------------------------------------------------------------------------

/**
 * POST /api/channel — update parsial channel. Whitelist ketat: field yang
 * tidak dikenal DITOLAK (sebelumnya seluruh req.body di-spread ke channel,
 * termasuk `id` sehingga id channel bisa ditimpa dari luar).
 */
export const channelUpdateSchema = z
  .strictObject({
    name: optStr("Nama channel", 200),
    handle: optStr("Handle channel", 100),
    avatar: optHttpUrl("Avatar", 500),
    subscribers: metric("Subscribers", 0, 1e12),
    subscribersDiff: metric("SubscribersDiff", -1e12, 1e12),
    views: metric("Views", 0, 1e12),
    viewsDiff: metric("ViewsDiff", -1e12, 1e12),
    watchTime: metric("WatchTime", 0, 1e12),
    watchTimeDiff: metric("WatchTimeDiff", -1e12, 1e12),
    ctr: metric("CTR", 0, 100),
    ctrDiff: metric("CtrDiff", -100, 100),
    impression: metric("Impression", 0, 1e12),
    returningViewers: metric("ReturningViewers", 0, 1e12),
    niche: optStr("Niche", 100),
    isConnected: z.boolean({ error: "isConnected wajib berupa boolean." }).optional(),
    // S6: penanda data contoh (seed) — boleh ikut terkirim bila klien
    // mengembalikan objek channel apa adanya; tidak mengubah perilaku.
    isSampleData: z.boolean({ error: "isSampleData wajib berupa boolean." }).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Minimal satu field channel harus diisi.",
  });

/** POST /api/videos — tambah video (data dari form pengguna / simulator). */
export const createVideoSchema = z.strictObject({
  title: reqStr("Judul video", 200),
  description: z
    .string({ error: "Deskripsi wajib berupa teks." })
    .max(5000, "Deskripsi maksimal 5000 karakter.")
    .optional(),
  category: optStr("Kategori", 100),
  tags: strArray("Tags", 30, 100),
  views: metric("Views", 0, 1e12),
  ctr: metric("CTR", 0, 100),
  averageViewDuration: metric("Durasi tonton rata-rata", 0, 86400),
  averagePercentageViewed: metric("Persentase ditonton rata-rata", 0, 100),
  likes: metric("Likes", 0, 1e12),
  comments: metric("Comments", 0, 1e12),
  shares: metric("Shares", 0, 1e12),
});

/** POST /api/competitors — tambah kompetitor (temuan audit T7). */
export const createCompetitorSchema = z.strictObject({
  name: reqStr("Nama kompetitor", 200),
  handle: optStr("Handle", 100),
  avatar: optHttpUrl("Avatar", 500),
  subscribers: metric("Subscribers", 0, 1e12),
  views: metric("Views", 0, 1e12),
  topTopics: strArray("Topik", 50, 100),
  opportunityGap: z
    .string({ error: "OpportunityGap wajib berupa teks." })
    .max(2000, "OpportunityGap maksimal 2000 karakter.")
    .optional(),
});

/** POST /api/analyze — niche opsional (temuan audit T7: niche apa pun lolos). */
export const analyzeSchema = z.strictObject({
  niche: z
    .string({ error: "Niche wajib berupa teks." })
    .trim()
    .max(100, "Niche maksimal 100 karakter.")
    .optional(),
});

/** POST /api/scripts/generate */
export const generateScriptSchema = z.strictObject({
  recommendationId: idStr("RecommendationId"),
  title: reqStr("Judul video", 200),
  category: optStr("Kategori", 100),
});

/** POST /api/predictions/predict (menggantikan cek judul ad-hoc T4). */
export const predictSchema = z.strictObject({
  title: reqStr("Judul video", 200),
  category: optStr("Kategori", 100),
  duration: z
    .number({ error: "Durasi wajib berupa angka (detik)." })
    .min(1, "Durasi minimal 1 detik.")
    .max(86400, "Durasi maksimal 86400 detik (24 jam).")
    .optional(),
});

/** POST /api/predictions/simulate-reality */
export const simulateRealitySchema = z.strictObject({
  predictionId: idStr("PredictionId"),
});

/** POST /api/state/execute */
export const executeDirectiveSchema = z.strictObject({
  title: optStr("Judul", 200),
  recommendationId: optId("RecommendationId"),
});

/** POST /api/alerts — objek AlertWebhook utuh (ganti / tambah). */
export const alertSchema = z.strictObject({
  id: optId("ID alert"),
  platform: z.enum(["email", "discord", "slack", "telegram"], {
    error: "Platform harus salah satu: email, discord, slack, telegram.",
  }),
  endpoint: z
    .string({ error: "Endpoint wajib berupa teks." })
    .trim()
    .min(1, "Endpoint wajib diisi.")
    .max(500, "Endpoint maksimal 500 karakter."),
  enabled: z.boolean({ error: "Enabled wajib berupa boolean." }),
  events: z.strictObject({
    ctrDrop: z.boolean({ error: "events.ctrDrop wajib berupa boolean." }),
    retentionDrop: z.boolean({ error: "events.retentionDrop wajib berupa boolean." }),
    accuracyDrop: z.boolean({ error: "events.accuracyDrop wajib berupa boolean." }),
    newTrend: z.boolean({ error: "events.newTrend wajib berupa boolean." }),
  }),
});

// ---------------------------------------------------------------------------
// Skema endpoint (router: publishing queue, render, youtube)
// ---------------------------------------------------------------------------

/**
 * Payload queue: field yang dikenal divalidasi, field lain (strategy,
 * visibility, jobSourceId, renderJobId, dst. yang dikirim frontend)
 * diizinkan apa adanya — payload bersifat spesifik per task.
 */
const queuePayloadSchema = z.looseObject({
  title: reqStr("Judul", 200),
  description: z
    .string({ error: "Deskripsi wajib berupa teks." })
    .max(5000, "Deskripsi maksimal 5000 karakter.")
    .optional(),
  category: optStr("Kategori", 100),
  views: metric("Views", 0, 1e12),
  ctr: metric("CTR", 0, 100),
});

/** POST /api/publishing/queue — enqueue task (menggantikan cek manual). */
export const enqueueTaskSchema = z.strictObject({
  channelId: idStr("ChannelId"),
  taskType: optStr("TaskType", 100),
  priority: z
    .enum(["low", "medium", "high"], {
      error: "Priority harus salah satu: low, medium, high.",
    })
    .optional(),
  createdBy: optStr("CreatedBy", 100),
  payload: queuePayloadSchema,
});

/** PUT /api/publishing/queue/:id — update task (menggantikan cek manual). */
export const updateQueueTaskSchema = z.strictObject({
  status: z
    .enum(["PENDING", "WAITING", "RUNNING", "SUCCESS", "FAILED", "CANCELLED", "RETRYING"], {
      error: "Status harus salah satu: PENDING, WAITING, RUNNING, SUCCESS, FAILED, CANCELLED, RETRYING.",
    })
    .optional(),
  priority: z
    .enum(["low", "medium", "high"], {
      error: "Priority harus salah satu: low, medium, high.",
    })
    .optional(),
  payload: z.looseObject({}).optional(),
  lastError: z
    .string({ error: "LastError wajib berupa teks." })
    .max(2000, "LastError maksimal 2000 karakter.")
    .nullable()
    .optional(),
});

/** POST /api/render (/render, /start, /jobs, /) — mulai render (T5). */
export const startRenderSchema = z.strictObject({
  jobId: optId("JobId"),
  contentFactoryJobId: optId("ContentFactoryJobId"),
  thumbnailId: optId("ThumbnailId"),
  voiceId: optId("VoiceId"),
  subtitleId: optId("SubtitleId"),
  resolution: z
    .string({ error: "Resolution wajib berupa teks." })
    .trim()
    .max(20, "Resolution maksimal 20 karakter.")
    .regex(
      /^(\d+x\d+|[0-9]{3,4}p|4k|8k)$/i,
      "Resolution harus format LEBARxTINGGI (mis. 1280x720) atau 720p/1080p/4k.",
    )
    .optional(),
  fps: z
    .number({ error: "FPS wajib berupa angka." })
    .min(1, "FPS minimal 1.")
    .max(120, "FPS maksimal 120.")
    .optional(),
  duration: z
    .number({ error: "Durasi wajib berupa angka (detik)." })
    .min(1, "Durasi minimal 1 detik.")
    .max(36000, "Durasi maksimal 36000 detik (10 jam).")
    .optional(),
});

/** POST /api/render/retry dan /api/render/cancel */
export const renderJobSchema = z.strictObject({
  jobId: idStr("JobId"),
});

// ---------------------------------------------------------------------------
// Skema param
// ---------------------------------------------------------------------------

/** :channelId (YouTube sync / snapshots). */
export const channelIdParamSchema = z.strictObject({
  channelId: idStr("ChannelId"),
});

/** :id generik (queue, render jobs). */
export const idParamSchema = z.strictObject({
  id: idStr("ID"),
});

/** :recommendationId (GET /api/scripts/:recommendationId). */
export const recommendationIdParamSchema = z.strictObject({
  recommendationId: idStr("RecommendationId"),
});

/** :jobId (GET /api/render/video/:jobId — melengkapi regex yang sudah ada). */
export const jobIdParamSchema = z.strictObject({
  jobId: idStr("JobId"),
});
