import fs from 'fs';
import path from 'path';
import { CausalIntelligenceDB } from './causal-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const CAUSAL_DB_FILE = path.join(DATA_DIR, 'causal_db.json');

const defaultCausalDB: CausalIntelligenceDB = {
  causal_hypotheses: [
    {
      id: "hyp-001",
      causeFactor: "Title contains Specific Quantification Alert (e.g., '10 Minutes', '$0.00')",
      targetEffect: "CTR Increase & High Click Propensity",
      confidence: 94.2,
      supportEvidenceCount: 12,
      opposingEvidenceCount: 1,
      status: "validated",
      notes: "Causal proof found. Auditing past video metrics demonstrates a highly reproducible CTR bump.",
      createdAt: "2026-06-10T08:00:00Z",
      updatedAt: "2026-06-18T00:00:00Z"
    },
    {
      id: "hyp-002",
      causeFactor: "Extreme thumbnail color saturation and luminance discrepancy",
      targetEffect: "High Mobile CTR performance",
      confidence: 91.5,
      supportEvidenceCount: 8,
      opposingEvidenceCount: 0,
      status: "validated",
      notes: "Closed-loop feedback shows high contrast thumbnails directly lead to +1.8% CTR uplift in modern dev communities.",
      createdAt: "2026-06-12T09:00:00Z",
      updatedAt: "2026-06-18T00:00:00Z"
    },
    {
      id: "hyp-003",
      causeFactor: "Complex programmatic syntax display in the first 10 seconds of video",
      targetEffect: "Casual audience dropoff (CTR / Retention Decay)",
      confidence: 88.4,
      supportEvidenceCount: 9,
      opposingEvidenceCount: 2,
      status: "validated",
      notes: "Syntax overhead functions as cognitive friction, triggering dropoff. Recommended action is delaying syntactical complexity until minute 2.",
      createdAt: "2026-06-14T11:00:00Z",
      updatedAt: "2026-06-18T00:00:00Z"
    },
    {
      id: "hyp-004",
      causeFactor: "Spontaneous publish scheduling on Friday afternoons (UTC)",
      targetEffect: "Decreased engagement momentum",
      confidence: 93.1,
      supportEvidenceCount: 5,
      opposingEvidenceCount: 0,
      status: "validated",
      notes: "Validated via multi-cohort historic simulations. Friday publish shifts attention away during weekend dropoffs.",
      createdAt: "2026-06-15T14:00:00Z",
      updatedAt: "2026-06-18T03:00:00Z"
    },
    {
      id: "hyp-005",
      causeFactor: "Direct citation of trending LLM releases in the first line of description",
      targetEffect: "Increased search impression indexing",
      confidence: 76.5,
      supportEvidenceCount: 3,
      opposingEvidenceCount: 1,
      status: "checking",
      notes: "Currently testing. Early indications suggest strong search loop boost, but sample is still statistically low.",
      createdAt: "2026-06-16T15:30:00Z",
      updatedAt: "2026-06-17T18:00:00Z"
    }
  ],
  causal_relationships: [
    {
      id: "rel-001",
      causeNode: "Quantification Bias title configuration",
      effectNode: "CTR increase",
      outcomeNode: "Elevated Daily Views",
      coefficient: 0.184, // +18.4% CTR multiplier
      pathStrength: 94,
      isProven: true,
      evidenceSources: ["vid-001", "vid-002", "rec-001"]
    },
    {
      id: "rel-002",
      causeNode: "Syntax cognitive saturation",
      effectNode: "30-second audience retention drop",
      outcomeNode: "Systemic WatchTime reduction",
      coefficient: -0.125, // -12.5% retention impact
      pathStrength: 89,
      isProven: true,
      evidenceSources: ["vid-004", "pred-002"]
    },
    {
      id: "rel-003",
      causeNode: "Scale-to-Zero Niche positioning",
      effectNode: "Favorable recommendation click-throughs",
      outcomeNode: "High return-visitor metrics",
      coefficient: 0.221, // +22.1% performance push
      pathStrength: 92,
      isProven: true,
      evidenceSources: ["vid-002", "rec-002"]
    }
  ],
  causal_validations: [
    {
      id: "val-001",
      hypothesisId: "hyp-001",
      simulationOutcome: "support",
      realOutcome: "support",
      realityValidationOutcome: "support",
      validatedAt: "2026-06-18T00:00:00Z",
      successRate: 98.2,
      remarks: "Closed-loop validator confirmed perfect alignment between alternative simulation paths and actual channel results."
    },
    {
      id: "val-002",
      hypothesisId: "hyp-002",
      simulationOutcome: "support",
      realOutcome: "support",
      realityValidationOutcome: "support",
      validatedAt: "2026-06-18T01:30:00Z",
      successRate: 95.8,
      remarks: "High luminance levels consistently increase click probability across all audience cohort simulations."
    },
    {
      id: "val-003",
      hypothesisId: "hyp-003",
      simulationOutcome: "support",
      realOutcome: "support",
      realityValidationOutcome: "support",
      validatedAt: "2026-06-18T02:00:00Z",
      successRate: 92.4,
      remarks: "Syntactical friction remains a high causal agent of early retention attrition."
    }
  ],
  causal_scores: [
    {
      id: "sc-001",
      overallCausalConfidence: 94.1,
      overallValidationSuccessRate: 95.5,
      driftSeverity: "None",
      evidenceCount: 42,
      temporalStability: 96.8,
      timestamp: "2026-06-18T04:00:00Z"
    }
  ],
  causal_experiments: [
    {
      id: "exp-001",
      title: "Interleaving interactive syntax with active visual analogies first",
      description: "Moving full file creation blocks into the second half of the video script to combat early viewer dropoff.",
      independentVariable: "Syntax Timing Placement (Minute 0 vs Minute 2)",
      dependentVariable: "30-second retention audience rate",
      status: "completed",
      testGroupResults: "68.4% 30s retention rate (Syntax delayed to minute 2)",
      controlGroupResults: "42.1% 30s retention rate (Immediate terminal output)",
      pvalue: 0.0042, // extremely significant
      causalLinkEstablished: true,
      createdAt: "2026-06-14T09:00:00Z"
    },
    {
      id: "exp-002",
      title: "Dual Luminosity contrast on mobile thumbnails",
      description: "Contrasting neon green foreground layers against charcoal-black canvas backgrounds to isolate color CTR effects.",
      independentVariable: "Luminosity satire variance (Neon active vs Standard pastel)",
      dependentVariable: "Impression click-through rate (CTR)",
      status: "completed",
      testGroupResults: "8.9% Average CTR (Active High Contrast)",
      controlGroupResults: "6.2% Average CTR (Standard Pastel Workspace)",
      pvalue: 0.0084,
      causalLinkEstablished: true,
      createdAt: "2026-06-15T11:00:00Z"
    },
    {
      id: "exp-003",
      title: "Weekly Release Anchor Timing",
      description: "Isolating publish schedules targeting Tuesday morning audience spikes vs Friday afternoon dropoffs.",
      independentVariable: "Tuesday 13:00 UTC vs Friday 17:00 UTC Publish",
      dependentVariable: "72h organic subscriber views volume",
      status: "pending",
      testGroupResults: "Pending evaluation run...",
      controlGroupResults: "Pending control parameters...",
      pvalue: 1.0,
      causalLinkEstablished: false,
      createdAt: "2026-06-17T12:00:00Z"
    }
  ],
  lastWatchdogRun: "2026-06-18T04:00:00Z"
};

export function getCausalDB(): CausalIntelligenceDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(CAUSAL_DB_FILE)) {
    saveCausalDB(defaultCausalDB);
    return defaultCausalDB;
  }

  try {
    const raw = fs.readFileSync(CAUSAL_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse causal_db.json. Resetting with default values.", e);
    saveCausalDB(defaultCausalDB);
    return defaultCausalDB;
  }
}

export function saveCausalDB(data: CausalIntelligenceDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(CAUSAL_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
