/**
 * S4: Tes untuk lapisan validasi input (T7, server/validation.ts).
 *
 * Alasan file ini ada: T7 memasang zod di SEMUA endpoint tulis utama,
 * tetapi tidak ada satu pun tes yang mengunci perilaku skemanya — regresi
 * (mis. skema yang dilonggarkan diam-diam, atau strictObject yang berubah
 * jadi object biasa sehingga field liar lolos lagi) tidak akan ketahuan
 * sampai ada yang menyalahgunakan endpoint. Tes di sini murni dan cepat:
 * tidak butuh server, tidak menyentuh database, hanya safeParse +
 * middleware dengan req/res tiruan.
 */
import { describe, it, expect } from "vitest";
import {
  validateBody,
  validateParams,
  channelUpdateSchema,
  createVideoSchema,
  createCompetitorSchema,
  analyzeSchema,
  predictSchema,
  alertSchema,
  enqueueTaskSchema,
  startRenderSchema,
  idParamSchema,
} from "./validation";

// ---------------------------------------------------------------------------
// Util tiruan req/res/next untuk middleware Express
// ---------------------------------------------------------------------------

function mockReq(body: unknown, params: Record<string, string> = {}) {
  return { body, params } as never;
}

function mockRes() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(body: unknown) {
      this.body = body;
      return this;
    },
  };
  return res;
}

function mockNext() {
  let called = false;
  return {
    fn: () => {
      called = true;
    },
    get called() {
      return called;
    },
  };
}

// ---------------------------------------------------------------------------
// Skema: createVideoSchema (POST /api/videos)
// ---------------------------------------------------------------------------

describe("createVideoSchema", () => {
  it("menerima video minimal yang valid (hanya judul)", () => {
    const r = createVideoSchema.safeParse({ title: "5 Fakta Unik AI" });
    expect(r.success).toBe(true);
  });

  it("menolak judul kosong dan judul >200 karakter", () => {
    expect(createVideoSchema.safeParse({ title: "" }).success).toBe(false);
    expect(createVideoSchema.safeParse({ title: "x".repeat(201) }).success).toBe(false);
    expect(createVideoSchema.safeParse({}).success).toBe(false);
  });

  it("menolak field yang tidak dikenal (strictObject)", () => {
    const r = createVideoSchema.safeParse({ title: "OK", injected: true });
    expect(r.success).toBe(false);
  });

  it("menolak metrik di luar rentang, tetapi menerima null (K4: belum ada data)", () => {
    expect(createVideoSchema.safeParse({ title: "OK", views: -1 }).success).toBe(false);
    expect(createVideoSchema.safeParse({ title: "OK", ctr: 101 }).success).toBe(false);
    expect(createVideoSchema.safeParse({ title: "OK", views: null, ctr: null }).success).toBe(true);
  });

  it("menolak tags >30 item dan deskripsi >5000 karakter", () => {
    expect(
      createVideoSchema.safeParse({ title: "OK", tags: Array.from({ length: 31 }, (_, i) => `t${i}`) }).success,
    ).toBe(false);
    expect(createVideoSchema.safeParse({ title: "OK", description: "x".repeat(5001) }).success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Skema: channelUpdateSchema (POST /api/channel) — whitelist ketat T7
// ---------------------------------------------------------------------------

describe("channelUpdateSchema", () => {
  it("menerima update parsial yang valid", () => {
    expect(channelUpdateSchema.safeParse({ name: "Ngulikpedia" }).success).toBe(true);
    expect(channelUpdateSchema.safeParse({ ctr: 7.5, subscribersDiff: -100 }).success).toBe(true);
  });

  it("menolak body kosong (minimal satu field harus diisi)", () => {
    expect(channelUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("menolak `id` — id channel tidak boleh ditimpa dari luar", () => {
    const r = channelUpdateSchema.safeParse({ id: "channel-palsu" });
    expect(r.success).toBe(false);
  });

  it("menolak CTR di luar 0–100 dan subscribers negatif", () => {
    expect(channelUpdateSchema.safeParse({ ctr: 101 }).success).toBe(false);
    expect(channelUpdateSchema.safeParse({ subscribers: -1 }).success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Skema lain: kompetitor, analyze, predict, alert, queue, render
// ---------------------------------------------------------------------------

describe("skema endpoint lain", () => {
  it("createCompetitorSchema: nama wajib, opportunityGap maks 2000", () => {
    expect(createCompetitorSchema.safeParse({ name: "Kompetitor A" }).success).toBe(true);
    expect(createCompetitorSchema.safeParse({}).success).toBe(false);
    expect(
      createCompetitorSchema.safeParse({ name: "A", opportunityGap: "x".repeat(2001) }).success,
    ).toBe(false);
  });

  it("analyzeSchema: niche >100 karakter ditolak", () => {
    expect(analyzeSchema.safeParse({ niche: "x".repeat(101) }).success).toBe(false);
    expect(analyzeSchema.safeParse({}).success).toBe(true);
  });

  it("predictSchema: durasi 0/negatif ditolak (dulu diam-diam jadi 600)", () => {
    expect(predictSchema.safeParse({ title: "T", duration: 0 }).success).toBe(false);
    expect(predictSchema.safeParse({ title: "T", duration: -5 }).success).toBe(false);
    expect(predictSchema.safeParse({ title: "T", duration: 600 }).success).toBe(true);
    expect(predictSchema.safeParse({ title: "" }).success).toBe(false);
  });

  it("alertSchema: platform harus enum yang dikenal", () => {
    const valid = {
      platform: "discord",
      endpoint: "https://discord.com/api/webhooks/x",
      enabled: true,
      events: { ctrDrop: true, retentionDrop: false, accuracyDrop: false, newTrend: true },
    };
    expect(alertSchema.safeParse(valid).success).toBe(true);
    expect(alertSchema.safeParse({ ...valid, platform: "sms" }).success).toBe(false);
  });

  it("enqueueTaskSchema: payload wajib punya title; field ekstra payload diizinkan", () => {
    const base = { channelId: "UCxxx", payload: { title: "Video 1" } };
    expect(enqueueTaskSchema.safeParse(base).success).toBe(true);
    expect(enqueueTaskSchema.safeParse({ channelId: "UCxxx", payload: {} }).success).toBe(false);
    expect(
      enqueueTaskSchema.safeParse({
        channelId: "UCxxx",
        priority: "urgent",
        payload: { title: "Video 1" },
      }).success,
    ).toBe(false);
    // looseObject: strategy/visibility/jobSourceId dari frontend tetap lolos
    expect(
      enqueueTaskSchema.safeParse({
        ...base,
        payload: { title: "Video 1", strategy: "viral", visibility: "public" },
      }).success,
    ).toBe(true);
  });

  it("startRenderSchema: resolusi/fps/durasi dalam rentang yang diizinkan", () => {
    expect(startRenderSchema.safeParse({ resolution: "1280x720" }).success).toBe(true);
    expect(startRenderSchema.safeParse({ resolution: "720p" }).success).toBe(true);
    expect(startRenderSchema.safeParse({ resolution: "4k" }).success).toBe(true);
    expect(startRenderSchema.safeParse({ resolution: "banana" }).success).toBe(false);
    expect(startRenderSchema.safeParse({ fps: 0 }).success).toBe(false);
    expect(startRenderSchema.safeParse({ fps: 121 }).success).toBe(false);
    expect(startRenderSchema.safeParse({ duration: 36001 }).success).toBe(false);
    expect(startRenderSchema.safeParse({ fps: 30, duration: 60 }).success).toBe(true);
  });

  it("idParamSchema: id kosong dan id >128 karakter ditolak", () => {
    expect(idParamSchema.safeParse({ id: "abc-123" }).success).toBe(true);
    expect(idParamSchema.safeParse({ id: "" }).success).toBe(false);
    expect(idParamSchema.safeParse({ id: "x".repeat(129) }).success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Middleware: validateBody / validateParams
// ---------------------------------------------------------------------------

describe("validateBody", () => {
  it("input valid -> next() dipanggil dan body diganti hasil parse (ter-trim)", () => {
    const req = mockReq({ title: "  Halo Dunia  " });
    const res = mockRes();
    const next = mockNext();
    validateBody(createVideoSchema)(req as never, res as never, next.fn);
    expect(next.called).toBe(true);
    expect(res.statusCode).toBe(0);
    expect((req as { body: { title: string } }).body.title).toBe("Halo Dunia");
  });

  it("input tidak valid -> 400 + code VALIDATION_ERROR + details, next() TIDAK dipanggil", () => {
    const req = mockReq({ title: "" });
    const res = mockRes();
    const next = mockNext();
    validateBody(createVideoSchema)(req as never, res as never, next.fn);
    expect(next.called).toBe(false);
    expect(res.statusCode).toBe(400);
    const body = res.body as { code: string; details: { field: string; message: string }[]; error: string };
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(body.details.length).toBeGreaterThan(0);
    expect(body.details[0].field).toBe("title");
    expect(body.error).toContain("title");
  });

  it("body array (bukan objek) -> 400, bukan 500", () => {
    const req = mockReq(["bukan", "objek"]);
    const res = mockRes();
    const next = mockNext();
    validateBody(createVideoSchema)(req as never, res as never, next.fn);
    expect(next.called).toBe(false);
    expect(res.statusCode).toBe(400);
  });
});

describe("validateParams", () => {
  it("param valid -> next() dipanggil", () => {
    const req = mockReq(undefined, { id: "job-123" });
    const res = mockRes();
    const next = mockNext();
    validateParams(idParamSchema)(req as never, res as never, next.fn);
    expect(next.called).toBe(true);
  });

  it("param tidak valid -> 400 + details menyebut field-nya", () => {
    const req = mockReq(undefined, { id: "" });
    const res = mockRes();
    const next = mockNext();
    validateParams(idParamSchema)(req as never, res as never, next.fn);
    expect(next.called).toBe(false);
    expect(res.statusCode).toBe(400);
    const body = res.body as { code: string; details: { field: string }[] };
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(body.details[0].field).toBe("id");
  });
});
