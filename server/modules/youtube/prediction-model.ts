// T4 — Estimasi performa video dari RIWAYAT channel sendiri (statistik murni).
//
// Ini BUKAN model AI dan BUKAN "transformer regression": tidak ada rumus
// bonus kata kunci, tidak ada Math.random, tidak ada klaim akurasi 85%+.
// Angkanya adalah median (dan rentang antarkuartil) dari video-video channel
// yang sudah ada, sehingga input yang sama SELALU menghasilkan estimasi
// yang sama. Akurasi diukur secara jujur lewat backtest leave-one-out
// (prediksi tiap video lama dari video lainnya, lalu bandingkan dengan
// kenyataannya) — bukan dari angka yang dikarang.
//
// Aturan sampel:
// - Hanya video dengan views > 0 yang dipakai (video 0 views belum punya
//   performa untuk dipelajari).
// - Bila kategori yang diminta punya >= 5 video, sampel = video kategori
//   itu saja (scope "category"); bila tidak, sampel = seluruh channel
//   (scope "channel") dan itu ditulis eksplisit di hasil.
// - Bila total video yang bisa dipakai < 3, estimasi DITOLAK (insufficient
//   data) — lebih baik tidak memberi angka daripada mengarang angka.

import type { VideoData } from "../../../src/types.js";

export interface PredictionBacktest {
  /** Metode evaluasi: prediksi tiap video dari median video lainnya. */
  method: "leave-one-out-median";
  sampleSize: number;
  /** Median galat absolut (%) prediksi views vs views nyata. null = tidak terukur. */
  medianAbsPctErrorViews: number | null;
  /** Median galat absolut (%) prediksi CTR vs CTR nyata. null = tidak terukur. */
  medianAbsPctErrorCtr: number | null;
  /** Persentase video yang galat views-nya dalam ±50%. null = tidak terukur. */
  within50PctViews: number | null;
}

export interface HistoricalEstimate {
  insufficientData: false;
  /** Jumlah video riwayat yang dipakai sebagai sampel. */
  sampleSize: number;
  /** "category" = hanya video kategori yang diminta; "channel" = seluruh channel. */
  sampleScope: "category" | "channel";
  predictedCtr: number; // % (median CTR riwayat)
  predictedViews: number; // median views riwayat
  /** % penonton yang berinteraksi (likes+comments+shares)/views, median riwayat. null bila tidak ada data interaksi. */
  predictedEngagement: number | null;
  /** Detik = predictedViews x median averageViewDuration riwayat. null bila tidak ada data durasi tonton. */
  predictedWatchTime: number | null;
  /** Rentang antarkuartil (Q1–Q3) views sampel. */
  viewsRangeLow: number;
  viewsRangeHigh: number;
  /** Rentang antarkuartil (Q1–Q3) CTR sampel. */
  ctrRangeLow: number;
  ctrRangeHigh: number;
  /** Median durasi tonton rata-rata (detik) sampel. */
  medianAverageViewDuration: number | null;
  backtest: PredictionBacktest;
  /** Penjelasan rumus dalam Bahasa Indonesia, untuk ditampilkan di UI. */
  method: string;
}

export type HistoricalEstimateResult =
  | HistoricalEstimate
  | { insufficientData: true; sampleSize: number; reason: string };

/** Jumlah minimal video riwayat agar estimasi boleh dibuat. */
export const MIN_SAMPLE_SIZE = 3;
/** Jumlah minimal video satu kategori agar sampel dibatasi ke kategori itu. */
export const MIN_CATEGORY_SAMPLE_SIZE = 5;

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/** Median dari sekumpulan angka. Mengembalikan null bila kosong. */
export function median(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Kuantil q (0..1) dengan interpolasi linear. null bila kosong. */
export function quantile(values: number[], q: number): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/** Video yang performanya sudah bisa dipelajari: views berupa angka > 0. */
function usableVideos(videos: VideoData[]): VideoData[] {
  return (videos || []).filter((v) => isFiniteNumber(v.views) && (v.views as number) > 0);
}

/** Pilih sampel: video kategori bila cukup banyak, bila tidak seluruh channel. */
function pickSample(
  videos: VideoData[],
  category: string
): { sample: VideoData[]; scope: "category" | "channel"; usable: VideoData[] } {
  const usable = usableVideos(videos);
  const categorySample = usable.filter((v) => v.category === category);
  if (categorySample.length >= MIN_CATEGORY_SAMPLE_SIZE) {
    return { sample: categorySample, scope: "category", usable };
  }
  return { sample: usable, scope: "channel", usable };
}

/**
 * Backtest leave-one-out: untuk tiap video di sampel, prediksi views-nya
 * dari median views video LAINNYA, lalu bandingkan dengan views nyata.
 * Murni deterministik — tidak ada random.
 */
export function backtestEstimate(
  videos: VideoData[],
  category: string
): PredictionBacktest | null {
  const { sample } = pickSample(videos, category);
  if (sample.length < MIN_SAMPLE_SIZE) return null;

  const viewErrors: number[] = [];
  const ctrErrors: number[] = [];
  let within50 = 0;

  for (let i = 0; i < sample.length; i++) {
    const others = sample.filter((_, idx) => idx !== i);
    const predictedViews = median(others.map((v) => v.views as number));
    const actualViews = sample[i].views as number;
    if (predictedViews !== null && actualViews > 0) {
      const ape = (Math.abs(predictedViews - actualViews) / actualViews) * 100;
      viewErrors.push(ape);
      if (ape <= 50) within50++;
    }
    const predictedCtr = median(
      others.map((v) => v.ctr).filter((c): c is number => isFiniteNumber(c))
    );
    const actualCtr = sample[i].ctr;
    if (predictedCtr !== null && isFiniteNumber(actualCtr) && actualCtr > 0) {
      ctrErrors.push((Math.abs(predictedCtr - actualCtr) / actualCtr) * 100);
    }
  }

  const medianApeViews = median(viewErrors);
  const medianApeCtr = median(ctrErrors);
  return {
    method: "leave-one-out-median",
    sampleSize: sample.length,
    medianAbsPctErrorViews: medianApeViews === null ? null : round1(medianApeViews),
    medianAbsPctErrorCtr: medianApeCtr === null ? null : round1(medianApeCtr),
    within50PctViews:
      viewErrors.length === 0 ? null : round1((within50 / viewErrors.length) * 100),
  };
}

/**
 * Hitung estimasi performa dari riwayat video channel.
 * Deterministik: input yang sama selalu menghasilkan output yang sama.
 */
export function buildHistoricalEstimate(
  videos: VideoData[],
  category: string
): HistoricalEstimateResult {
  const { sample, scope, usable } = pickSample(videos, category);

  if (usable.length < MIN_SAMPLE_SIZE) {
    return {
      insufficientData: true,
      sampleSize: usable.length,
      reason: `Data riwayat belum cukup untuk estimasi: hanya ${usable.length} video dengan views > 0 (butuh minimal ${MIN_SAMPLE_SIZE}). Unggah dan sinkronkan lebih banyak video dulu, atau hubungkan channel YouTube agar riwayatnya tersinkron.`,
    };
  }

  const views = sample.map((v) => v.views as number);
  const ctrs = sample.map((v) => v.ctr).filter((c): c is number => isFiniteNumber(c));
  // Bila sampel kategori tidak punya data CTR, pakai CTR seluruh channel.
  const ctrSource =
    ctrs.length > 0
      ? ctrs
      : usable.map((v) => v.ctr).filter((c): c is number => isFiniteNumber(c));
  if (ctrSource.length === 0) {
    return {
      insufficientData: true,
      sampleSize: usable.length,
      reason:
        "Data riwayat belum cukup untuk estimasi: tidak ada satu pun video dengan data CTR. Sinkronkan channel YouTube agar data CTR masuk.",
    };
  }

  const predictedCtr = median(ctrSource) as number;
  const predictedViews = Math.round(median(views) as number);
  const q1Views = quantile(views, 0.25) as number;
  const q3Views = quantile(views, 0.75) as number;
  const q1Ctr = quantile(ctrSource, 0.25) as number;
  const q3Ctr = quantile(ctrSource, 0.75) as number;

  // Engagement rate nyata: (likes + comments + shares) / views.
  const engagementRates = sample
    .filter(
      (v) =>
        isFiniteNumber(v.likes) &&
        isFiniteNumber(v.comments) &&
        isFiniteNumber(v.shares) &&
        isFiniteNumber(v.views) &&
        (v.views as number) > 0
    )
    .map(
      (v) =>
        (((v.likes as number) + (v.comments as number) + (v.shares as number)) /
          (v.views as number)) *
        100
    );
  const engagementMedian = median(engagementRates);
  const predictedEngagement = engagementMedian === null ? null : round1(engagementMedian);

  const avgDurations = sample
    .map((v) => v.averageViewDuration)
    .filter((d): d is number => isFiniteNumber(d));
  const medianAvgDuration = median(avgDurations);
  const predictedWatchTime =
    medianAvgDuration === null ? null : Math.round(predictedViews * medianAvgDuration);

  const backtest = backtestEstimate(videos, category) as PredictionBacktest;

  const scopeText =
    scope === "category"
      ? `${sample.length} video kategori "${category}"`
      : `${sample.length} video seluruh channel (kategori "${category}" hanya punya ${usable.filter((v) => v.category === category).length} video, kurang dari ${MIN_CATEGORY_SAMPLE_SIZE} untuk sampel kategori)`;
  const method =
    `Estimasi statistik (median) dari ${scopeText} dengan views > 0. ` +
    `CTR = median CTR riwayat (${round1(predictedCtr)}%, rentang antarkuartil ${round1(q1Ctr)}–${round1(q3Ctr)}%). ` +
    `Views = median views riwayat (${predictedViews.toLocaleString("id-ID")}, rentang antarkuartil ${Math.round(q1Views).toLocaleString("id-ID")}–${Math.round(q3Views).toLocaleString("id-ID")}). ` +
    `Judul video TIDAK mengubah angka — tidak ada bonus kata kunci. ` +
    `Akurasi diukur lewat backtest leave-one-out: galat median views ${backtest.medianAbsPctErrorViews ?? "—"}%.`;

  return {
    insufficientData: false,
    sampleSize: sample.length,
    sampleScope: scope,
    predictedCtr: round1(predictedCtr),
    predictedViews,
    predictedEngagement,
    predictedWatchTime,
    viewsRangeLow: Math.round(q1Views),
    viewsRangeHigh: Math.round(q3Views),
    ctrRangeLow: round1(q1Ctr),
    ctrRangeHigh: round1(q3Ctr),
    medianAverageViewDuration: medianAvgDuration === null ? null : round1(medianAvgDuration),
    backtest,
    method,
  };
}
