import { CandidateInputPayload } from './candidate-evaluator.js';
import { DecisionStrategyResult } from './strategy-engine.js';

export interface ABTestVariant {
  variantId: string; // 'A' | 'B'
  label: string;
  value: string;
  // null = tidak ada data A/B nyata untuk memprediksi CTR/retensi varian.
  expectedCTR: number | null;
  expectedRetention: number | null;
  // 'Baseline' = varian acuan; null = tidak ada klaim lift terukur.
  expectedLift: string | null;
}

export interface ABTestRecommendation {
  candidateId: string;
  generatedAt: string;
  recommended: boolean;
  titleAB: {
    variantA: ABTestVariant;
    variantB: ABTestVariant;
    // null = tidak ada data untuk memprediksi pemenang.
    winnerPrediction: 'A' | 'B' | null;
  };
  thumbnailAB: {
    variantA: ABTestVariant;
    variantB: ABTestVariant;
    winnerPrediction: 'A' | 'B' | null;
  };
  descriptionAB: {
    variantA: ABTestVariant;
    variantB: ABTestVariant;
    winnerPrediction: 'A' | 'B' | null;
  };
  publishTimeAB: {
    variantA: ABTestVariant;
    variantB: ABTestVariant;
    winnerPrediction: 'A' | 'B' | null;
  };
  sampleSizeRequired: number;
  testDurationHours: number;
}

/**
 * A/B TEST ENGINE
 * Synthesizes multi-variant experimental candidates for Titles, Thumbnails, Descriptions, and Publishing Windows.
 */
export function generateABTestRecommendations(
  input: CandidateInputPayload,
  strategy: DecisionStrategyResult
): ABTestRecommendation {
  const winnerTitle = strategy.titleDecision.winner;
  const runnerUpTitle = strategy.titleDecision.runnerUp;

  // Tidak ada data A/B nyata: CTR/retensi per varian dan pemenang tidak bisa
  // diprediksi. Varian tetap disusun sebagai rencana eksperimen; angka
  // performa diisi null (bukan karangan) sampai tes benar-benar berjalan.
  const titleAB = {
    variantA: {
      variantId: 'A',
      label: 'Direct Value Title',
      value: winnerTitle,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: 'Baseline'
    },
    variantB: {
      variantId: 'B',
      label: 'Curiosity Hook Title',
      value: runnerUpTitle,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: null as string | null
    },
    winnerPrediction: null as 'A' | 'B' | null
  };

  const thumbnailAB = {
    variantA: {
      variantId: 'A',
      label: 'High-Contrast Typography Overlay',
      value: strategy.thumbnailDecision.winnerConcept,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: 'Baseline'
    },
    variantB: {
      variantId: 'B',
      label: 'Character Expression & Glow Graphic',
      value: `3D rendering of glowing neural network with subject reacting to ${input.topic}`,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: null as string | null
    },
    winnerPrediction: null as 'A' | 'B' | null
  };

  const descriptionAB = {
    variantA: {
      variantId: 'A',
      label: 'Timestamps & Search Tag Dense Description',
      value: input.seo?.longDescription || `Comprehensive breakdown of ${input.topic}.`,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: 'Baseline'
    },
    variantB: {
      variantId: 'B',
      label: 'Story Hook & Resource Link Centric',
      value: `Discover how ${input.topic} is transforming software engineering in 2026. Links and resources inside!`,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: null as string | null
    },
    winnerPrediction: null as 'A' | 'B' | null
  };

  const publishTimeAB = {
    variantA: {
      variantId: 'A',
      label: 'Evening Peak (18:00 UTC)',
      value: strategy.optimalPublishTime,
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: 'Baseline'
    },
    variantB: {
      variantId: 'B',
      label: 'Morning Rush (13:00 UTC)',
      value: new Date(new Date(strategy.optimalPublishTime).getTime() - 5 * 60 * 60 * 1000).toISOString(),
      expectedCTR: null as number | null,
      expectedRetention: null as number | null,
      expectedLift: null as string | null
    },
    winnerPrediction: null as 'A' | 'B' | null
  };

  return {
    candidateId: input.candidateId,
    generatedAt: new Date().toISOString(),
    recommended: true,
    titleAB,
    thumbnailAB,
    descriptionAB,
    publishTimeAB,
    sampleSizeRequired: 5000,
    testDurationHours: 24
  };
}
