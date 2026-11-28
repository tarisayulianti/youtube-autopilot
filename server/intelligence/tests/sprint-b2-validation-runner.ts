import { FeatureExtractor } from "../feature-engineering/feature-extractor";
import { CorrelationEngine } from "../correlation-engine";
import { CausalReasoner } from "../reasoning-layer/causal-reasoner";
import { HypothesisEvaluator } from "../reasoning-layer/hypothesis-evaluator";
import { AutonomousRecommendationEngine } from "../recommendations/autonomous-recommendation-engine";
import { EnterpriseIntelligenceCore } from "../enterprise-intelligence-core";
import { EnterpriseStateManager } from "../../core/state/enterprise-state-manager";

console.log("=== SPRINT B2: ENTERPRISE INTELLIGENCE VALIDATION RUNNER ===");

// ---------------------------------------------------------
// PHASE 1: FEATURE ENGINEERING VALIDATION
// ---------------------------------------------------------
console.log("\n--- PHASE 1: FEATURE ENGINEERING VALIDATION ---");
const p1Datasets = [
  {
    name: "Linear Increasing Series",
    input: [10, 20, 30, 40, 50],
    expectedMean: 30,
    expectedStdDev: Math.sqrt(200), // ~14.1421356
    expectedZScore: (50 - 30) / Math.sqrt(200), // ~1.41421356
    expectedVolatility: Math.sqrt(200) / 30, // ~0.4714
    expectedTrend: "VOLATILE" // volatility > 0.3
  },
  {
    name: "Stable Growth Series",
    input: [100, 101, 102, 103, 104],
    expectedMean: 102,
    expectedStdDev: Math.sqrt(2), // ~1.41421356
    expectedZScore: (104 - 102) / Math.sqrt(2), // ~1.41421356
    expectedVolatility: Math.sqrt(2) / 102, // ~0.01386
    expectedTrend: "RISING"
  },
  {
    name: "Declining Series",
    input: [100, 95, 90, 85, 80],
    expectedMean: 90,
    expectedStdDev: Math.sqrt(50), // ~7.0710678
    expectedZScore: (80 - 90) / Math.sqrt(50), // ~-1.41421356
    expectedVolatility: Math.sqrt(50) / 90, // ~0.078567
    expectedTrend: "FALLING"
  },
  {
    name: "Constant Series",
    input: [50, 50, 50, 50, 50],
    expectedMean: 50,
    expectedStdDev: 0,
    expectedZScore: 0,
    expectedVolatility: 0,
    expectedTrend: "STABLE"
  }
];

const p1Results = p1Datasets.map(ds => {
  const actual = FeatureExtractor.computeStats(ds.input);
  const meanErr = Math.abs(actual.mean - ds.expectedMean);
  const stdErr = Math.abs(actual.stdDev - ds.expectedStdDev);
  const zErr = Math.abs(actual.zScore - ds.expectedZScore);
  const volErr = Math.abs(actual.volatility - ds.expectedVolatility);
  const trendMatch = actual.trend === ds.expectedTrend;
  const pass = meanErr < 1e-4 && stdErr < 1e-4 && zErr < 1e-4 && volErr < 1e-4 && trendMatch;
  return {
    name: ds.name,
    input: ds.input,
    actual,
    expected: ds,
    meanErr,
    stdErr,
    zErr,
    volErr,
    trendMatch,
    pass
  };
});

console.log("Phase 1 Feature Engineering Results:", JSON.stringify(p1Results, null, 2));

// ---------------------------------------------------------
// PHASE 2: CORRELATION VALIDATION
// ---------------------------------------------------------
console.log("\n--- PHASE 2: CORRELATION VALIDATION ---");
const p2Datasets = [
  {
    name: "Perfect Positive (+1.0)",
    x: [1, 2, 3, 4, 5],
    y: [2, 4, 6, 8, 10],
    expectedR: 1.0
  },
  {
    name: "Perfect Negative (-1.0)",
    x: [1, 2, 3, 4, 5],
    y: [10, 8, 6, 4, 2],
    expectedR: -1.0
  },
  {
    name: "Zero Correlation (0.0)",
    x: [1, 2, 3, 4, 5],
    y: [3, 1, 4, 1, 3],
    expectedR: 0.0
  },
  {
    name: "Moderate Positive (~0.85)",
    x: [10, 20, 30, 40, 50],
    y: [15, 22, 28, 45, 52],
    expectedR: 0.985
  }
];

const p2Results = p2Datasets.map(ds => {
  const actualR = CorrelationEngine.calculatePearsonCorrelation(ds.x, ds.y);
  const absError = Math.abs(actualR - ds.expectedR);
  const pass = absError <= 0.02; // tolerance
  return {
    name: ds.name,
    x: ds.x,
    y: ds.y,
    actualR,
    expectedR: ds.expectedR,
    absError,
    pass
  };
});

console.log("Phase 2 Correlation Results:", JSON.stringify(p2Results, null, 2));

// ---------------------------------------------------------
// PHASE 3: CAUSAL REASONING VALIDATION
// ---------------------------------------------------------
console.log("\n--- PHASE 3: CAUSAL REASONING VALIDATION ---");
const causalTrees = CausalReasoner.analyzeCausalInferences();
console.log("Phase 3 Causal Trees Count:", causalTrees.length);
console.log("Phase 3 Sample Causal Tree:", JSON.stringify(causalTrees, null, 2));

// ---------------------------------------------------------
// PHASE 4: HYPOTHESIS ENGINE VALIDATION
// ---------------------------------------------------------
console.log("\n--- PHASE 4: HYPOTHESIS ENGINE VALIDATION ---");
const hypotheses = HypothesisEvaluator.evaluateHypotheses();
console.log("Phase 4 Hypotheses:", JSON.stringify(hypotheses, null, 2));

// ---------------------------------------------------------
// PHASE 5: RECOMMENDATION ENGINE VALIDATION
// ---------------------------------------------------------
console.log("\n--- PHASE 5: RECOMMENDATION ENGINE VALIDATION ---");
const recReport = AutonomousRecommendationEngine.generateAutonomousRecommendations();
const p5Validation = recReport.recommendations.map(r => ({
  id: r.id,
  title: r.title,
  hasEvidence: Array.isArray(r.evidenceChainIds),
  hasROI: typeof r.expectedROI === "string" && r.expectedROI.length > 0,
  hasConfidence: typeof r.confidenceScorePct === "number" && r.confidenceScorePct >= 0,
  hasActionableStep: typeof r.actionableStep === "string" && r.actionableStep.length > 0,
  pass: typeof r.confidenceScorePct === "number" && typeof r.expectedROI === "string" && typeof r.actionableStep === "string"
}));
console.log("Phase 5 Recommendation Report:", JSON.stringify({ impactMatrix: recReport.impactMatrix, validation: p5Validation }, null, 2));

// ---------------------------------------------------------
// PHASE 6: DETERMINISM TEST (100 CONSECUTIVE EXECUTIONS)
// ---------------------------------------------------------
console.log("\n--- PHASE 6: DETERMINISM TEST (100 ITERATIONS) ---");
const core = EnterpriseIntelligenceCore.getInstance();
let initialHash = "";
let failures = 0;

for (let i = 1; i <= 100; i++) {
  const report = core.runFullIntelligencePipeline();
  // Strip non-deterministic fields like timestamp
  const normalized = {
    features: report.features.featureHealthScore,
    descriptorsCount: report.features.snapshot.features.length,
    scores: report.scores,
    reasoningConfidence: report.reasoning.overallReasoningConfidence,
    recommendationsCount: report.recommendations.recommendations.length,
    impactMatrix: report.recommendations.impactMatrix,
    risksCount: report.risks.length,
    opportunitiesCount: report.opportunities.length
  };
  const hash = JSON.stringify(normalized);
  if (i === 1) {
    initialHash = hash;
  } else if (hash !== initialHash) {
    failures++;
  }
}

console.log(`Phase 6 Determinism Results: Total Iterations=100, Mismatches=${failures}, Deterministic=${failures === 0}`);

// ---------------------------------------------------------
// PHASE 7: PERFORMANCE BENCHMARK
// ---------------------------------------------------------
console.log("\n--- PHASE 7: PERFORMANCE BENCHMARK ---");
const rowSizes = [100, 1000, 10000, 100000];
const p7Results = rowSizes.map(size => {
  const dataset = Array.from({ length: size }, (_, i) => Math.sin(i * 0.1) * 100 + 500);
  const memBefore = process.memoryUsage().heapUsed;
  const start = performance.now();
  
  // Benchmark stats computation + correlation computation
  const stats = FeatureExtractor.computeStats(dataset);
  const dataset2 = dataset.map(v => v * 1.05 + 10);
  const corr = CorrelationEngine.calculatePearsonCorrelation(dataset, dataset2);

  const durationMs = performance.now() - start;
  const memAfter = process.memoryUsage().heapUsed;
  const memDeltaMB = Math.max(0, (memAfter - memBefore) / (1024 * 1024));
  const rowsPerSec = Math.round(size / (durationMs / 1000 || 0.001));

  return {
    rows: size,
    durationMs: parseFloat(durationMs.toFixed(3)),
    memDeltaMB: parseFloat(memDeltaMB.toFixed(3)),
    rowsPerSec,
    sampleMean: parseFloat(stats.mean.toFixed(2)),
    sampleCorr: corr
  };
});

console.log("Phase 7 Performance Benchmark Results:", JSON.stringify(p7Results, null, 2));

console.log("\n=== VALIDATION RUNNER EXECUTION COMPLETE ===");
