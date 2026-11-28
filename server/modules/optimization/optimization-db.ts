/**
 * @file optimization-db.ts
 * @description In-memory data store for C7.9 Autonomous Optimization Intelligence Layer.
 *
 * HONESTY (K4): all measured fields are `number | null` (null = not measured).
 * The store starts EMPTY: previously it seeded two fabricated recommendations
 * (expected gains 24.5%/38%, confidence 92/88), two fabricated performance
 * profiles (Gemini 1850/1780ms, Imagen 4200/4100ms, ...), a fabricated
 * history record (actual gain 12.5%), three fabricated events, and fake
 * baseline metrics (88.5/91.2/.../90.8). Nothing is seeded anymore; the
 * profiler, analyzer and supervisor only record what was actually measured.
 */

export type OptimizationState =
  | "DISCOVER"
  | "PROFILE"
  | "ANALYZE"
  | "SIMULATE"
  | "VALIDATE"
  | "RECOMMEND"
  | "APPLY"
  | "VERIFY"
  | "MONITOR"
  | "ARCHIVE";

export interface OptimizationRecommendation {
  id: string;
  targetSubsystem: string;
  metricImpacted: string;
  problemDetected: string;
  proposedSolution: string;
  expectedGainPercent: number | null; // null = unknown until measured
  expectedLatencyReductionMs: number | null; // null = unknown until measured
  expectedRiskScore: number; // 0 to 100 (rule-based mapping from urgency, not a measurement)
  confidenceScore: number | null; // null = no validated simulation model
  status: "PENDING" | "APPROVED" | "APPLIED" | "REJECTED";
  createdAt: string;
}

export interface PerformanceProfile {
  cpuUtilizationPercent: number | null;
  ramUtilizationMb: number | null;
  diskIoKbPs: number | null;
  databaseLatencyMs: number | null;
  apiLatencyMs: number | null;
  geminiLatencyMs: number | null;
  imagenLatencyMs: number | null;
  elevenLabsLatencyMs: number | null;
  ffmpegRenderingSpeedFps: number | null;
  workflowThroughputTps: number | null;
  queueCongestionRatio: number | null;
  agentUtilizationPercent: number | null;
  planningEfficiencyScore: number | null;
  executionEfficiencyScore: number | null;
  timestamp: string;
}

export interface OptimizationSession {
  id: string;
  state: OptimizationState;
  activeProfileId: string;
  activeRecommendationIds: string[];
  durationMs: number;
  createdAt: string;
}

export interface OptimizationHistoryRecord {
  id: string;
  recommendationId: string;
  solutionApplied: string;
  actualGainPercent: number | null; // null = outcome never measured
  actualLatencyReductionMs: number | null; // null = outcome never measured
  appliedAt: string;
}

export interface OptimizationMetrics {
  efficiencyScore: number | null; // 0 to 100
  latencyScore: number | null; // 0 to 100
  resourceScore: number | null; // 0 to 100
  executionScore: number | null; // 0 to 100
  throughputScore: number | null; // 0 to 100
  stabilityScore: number | null; // 0 to 100
  recoveryScore: number | null; // 0 to 100
  optimizationScore: number | null; // 0 to 100
  globalPlatformScore: number | null; // 0 to 100
}

export interface OptimizationEvent {
  id: string;
  timestamp: string;
  state: OptimizationState;
  message: string;
}

class OptimizationDatabase {
  private static instance: OptimizationDatabase;

  public recommendations: Map<string, OptimizationRecommendation> = new Map();
  public profiles: PerformanceProfile[] = [];
  public sessions: OptimizationSession[] = [];
  public history: OptimizationHistoryRecord[] = [];
  public events: OptimizationEvent[] = [];

  public metrics: OptimizationMetrics = {
    efficiencyScore: null,
    latencyScore: null,
    resourceScore: null,
    executionScore: null,
    throughputScore: null,
    stabilityScore: null,
    recoveryScore: null,
    optimizationScore: null,
    globalPlatformScore: null,
  };

  private constructor() {
    this.seedDatabase();
  }

  public static getInstance(): OptimizationDatabase {
    if (!OptimizationDatabase.instance) {
      OptimizationDatabase.instance = new OptimizationDatabase();
    }
    return OptimizationDatabase.instance;
  }

  private seedDatabase() {
    // HONESTY (K4): no seed. Previously this seeded fabricated recommendations,
    // profiles, history and events (see file header). The store starts empty
    // and only fills with measured data from the profiler/supervisor.
  }
}

export const optDb = OptimizationDatabase.getInstance();
