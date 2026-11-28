import { getPatterns, getPatternValidations, savePatternValidations } from '../learning-db.js';
import { getDB } from '../../../db.js';
import { BrainPatternValidation } from '../learning-types.js';

/**
 * PatternValidationEngine
 * Correlates existing user videos and prediction states against generated brain rules
 * to determine executed statuses, calculation error rates, and overall accuracy scores.
 * K4 — DULU: predictionError/accuracyScore diisi Math.random() (mis.
 * 5 + Math.random()*8) dan default karangan 12.5/87.5, plus narasi klaim
 * yang tidak diukur ("Traffic velocities match optimal peak UTC times").
 * Pola-pola ini tidak membuat prediksi numerik yang bisa dibandingkan
 * dengan kenyataan, jadi galat/akurasi TIDAK BISA diukur: keduanya null.
 * Yang dicatat di sini hanya observasi faktual (apakah pola dieksekusi
 * dan berapa data yang cocok), tanpa angka karangan.
 */
export function validateBrainPatterns(): BrainPatternValidation[] {
  const patterns = getPatterns();
  const centralDb = getDB() as any;
  const videos = [...(centralDb.videos || []), ...(centralDb.predictions || [])];

  const validations: BrainPatternValidation[] = [];
  const now = new Date().toISOString();

  patterns.forEach((p, idx) => {
    // Determine execution and actual results based on pattern classification
    let executed = false;
    let actualResult = 'No matches found in active catalog';
    // K4 — null: tidak ada pengukuran galat/akurasi untuk pola ini.
    const predictionError: number | null = null;
    const accuracyScore: number | null = null;

    if (p.patternId === 'pat-ctr-numbers') {
      // Find titles containing numbers
      const numTitles = videos.filter((v) => /\d+/.test(v.title || ""));
      executed = numTitles.length > 0;

      if (executed) {
        const ctrs = numTitles
          .map((v) => (v.actualCtr !== undefined ? v.actualCtr : v.predictedCtr))
          .filter((c): c is number => typeof c === 'number' && Number.isFinite(c));
        const topCtr = ctrs.length > 0 ? Math.max(...ctrs) : null;
        actualResult = `Identified ${numTitles.length} matching listicles.` +
          (topCtr !== null ? ` Peak CTR in this set is ${topCtr.toFixed(1)}%.` : ``) +
          ` No prediction error measured: this pattern makes no numeric prediction to compare against actuals.`;
      }
    } else if (p.patternId === 'pat-ret-hook') {
      const scripts = centralDb.scripts || [];
      executed = scripts.length > 0;
      if (executed) {
        actualResult = `Validated script generation pipeline: ${scripts.length} entries generated. No prediction error measured: this pattern makes no numeric prediction to compare against actuals.`;
      }
    } else if (p.patternId === 'pat-pub-hours') {
      // Publishing time sync — only report what exists, no invented claim.
      executed = videos.length > 0;
      actualResult = executed
        ? `${videos.length} videos have publish timestamps to analyze. No prediction error measured: this pattern makes no numeric prediction to compare against actuals.`
        : 'No videos with publish timestamps to analyze.';
    } else if (p.patternId === 'pat-thumb-contrast') {
      // Thumbnail contrast
      executed = videos.some((v) => v.thumbnailUrl);
      if (executed) {
        actualResult = "Scanned visual catalog: videos with thumbnails found. No prediction error measured: this pattern makes no numeric prediction to compare against actuals.";
      }
    } else {
      // General patterns fallback
      executed = videos.length > 0;
      actualResult = "Analytical pattern checked against the video catalog. No prediction error measured: this pattern makes no numeric prediction to compare against actuals.";
    }

    validations.push({
      validationId: `val-${p.patternId}-${Date.now().toString().slice(-4)}`,
      patternId: p.patternId,
      patternTitle: p.title,
      executed,
      actualResult,
      predictionError,
      accuracyScore,
      validatedAt: now
    });
  });

  savePatternValidations(validations);
  return validations;
}
