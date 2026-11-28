/**
 * @file optimization-db.ts
 * @description In-memory data store for C7.9 Autonomous Optimization Intelligence Layer.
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
  expectedGainPercent: number;
  expectedLatencyReductionMs: number;
  expectedRiskScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  status: "PENDING" | "APPROVED" | "APPLIED" | "REJECTED";
  createdAt: string;
}

export interface PerformanceProfile {
  cpuUtilizationPercent: number;
  ramUtilizationMb: number;
  diskIoKbPs: number;
  databaseLatencyMs: number;
  apiLatencyMs: number;
  geminiLatencyMs: number;
  imagenLatencyMs: number;
  elevenLabsLatencyMs: number;
  ffmpegRenderingSpeedFps: number;
  workflowThroughputTps: number;
  queueCongestionRatio: number;
  agentUtilizationPercent: number;
  planningEfficiencyScore: number;
  executionEfficiencyScore: number;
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
  actualGainPercent: number;
  actualLatencyReductionMs: number;
  appliedAt: string;
}

export interface OptimizationMetrics {
  efficiencyScore: number; // 0 to 100
  latencyScore: number; // 0 to 100
  resourceScore: number; // 0 to 100
  executionScore: number; // 0 to 100
  throughputScore: number; // 0 to 100
  stabilityScore: number; // 0 to 100
  recoveryScore: number; // 0 to 100
  optimizationScore: number; // 0 to 100
  globalPlatformScore: number; // 0 to 100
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
    efficiencyScore: 88.5,
    latencyScore: 91.2,
    resourceScore: 84.0,
    executionScore: 92.4,
    throughputScore: 89.1,
    stabilityScore: 95.0,
    recoveryScore: 93.2,
    optimizationScore: 90.5,
    globalPlatformScore: 90.8,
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
    // 1. Seed Initial Recommendations
    const rec1: OptimizationRecommendation = {
      id: "opt-rec-001",
      targetSubsystem: "Gemini Orchestration Pipeline",
      metricImpacted: "Gemini API Latency",
      problemDetected: "Frequent cold-start overhead during multi-agent context assembly.",
      proposedSolution: "Cache common system-instruction prompts and implement token-based session pooling.",
      expectedGainPercent: 24.5,
      expectedLatencyReductionMs: 420,
      expectedRiskScore: 15,
      confidenceScore: 92,
      status: "PENDING",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    };

    const rec2: OptimizationRecommendation = {
      id: "opt-rec-002",
      targetSubsystem: "FFmpeg Transcoding Pipeline",
      metricImpacted: "Rendering Throughput",
      problemDetected: "Serial frame-by-frame encoding stalling core worker threads.",
      proposedSolution: "Leverage cluster-aware chunked encoding using parallel subprocess execution streams.",
      expectedGainPercent: 38.0,
      expectedLatencyReductionMs: 1800,
      expectedRiskScore: 25,
      confidenceScore: 88,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };

    this.recommendations.set(rec1.id, rec1);
    this.recommendations.set(rec2.id, rec2);

    // 2. Seed Performance Profiles
    this.profiles.push(
      {
        cpuUtilizationPercent: 42.5,
        ramUtilizationMb: 1420,
        diskIoKbPs: 1240,
        databaseLatencyMs: 4.8,
        apiLatencyMs: 125,
        geminiLatencyMs: 1850,
        imagenLatencyMs: 4200,
        elevenLabsLatencyMs: 950,
        ffmpegRenderingSpeedFps: 28.5,
        workflowThroughputTps: 8.5,
        queueCongestionRatio: 0.12,
        agentUtilizationPercent: 68.4,
        planningEfficiencyScore: 92.0,
        executionEfficiencyScore: 94.2,
        timestamp: new Date(Date.now() - 300000).toISOString(),
      },
      {
        cpuUtilizationPercent: 44.1,
        ramUtilizationMb: 1450,
        diskIoKbPs: 1180,
        databaseLatencyMs: 4.5,
        apiLatencyMs: 120,
        geminiLatencyMs: 1780,
        imagenLatencyMs: 4100,
        elevenLabsLatencyMs: 910,
        ffmpegRenderingSpeedFps: 29.1,
        workflowThroughputTps: 8.9,
        queueCongestionRatio: 0.10,
        agentUtilizationPercent: 69.1,
        planningEfficiencyScore: 92.5,
        executionEfficiencyScore: 94.6,
        timestamp: new Date().toISOString(),
      }
    );

    // 3. Seed History Record
    this.history.push({
      id: "opt-hist-001",
      recommendationId: "opt-rec-pre-seed",
      solutionApplied: "Optimize express static asset serving paths using custom buffer cache strategy",
      actualGainPercent: 12.5,
      actualLatencyReductionMs: 85,
      appliedAt: new Date(Date.now() - 7200000).toISOString(),
    });

    // 4. Seed Events
    this.events.push(
      {
        id: "opt-evt-1",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        state: "DISCOVER",
        message: "System profiler detected Gemini API latency deviation above 1800ms baseline threshold.",
      },
      {
        id: "opt-evt-2",
        timestamp: new Date(Date.now() - 3500000).toISOString(),
        state: "SIMULATE",
        message: "Ran strategic simulation comparison for cold-start token caching. Projected 24.5% efficiency gain.",
      },
      {
        id: "opt-evt-3",
        timestamp: new Date(Date.now() - 3400000).toISOString(),
        state: "RECOMMEND",
        message: "Logged optimization recommendation opt-rec-001 for cache optimizations.",
      }
    );
  }
}

export const optDb = OptimizationDatabase.getInstance();
