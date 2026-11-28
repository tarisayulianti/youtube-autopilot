/**
 * @file execution-checkpoint-manager.ts
 * @description Execution Checkpoint Manager for EAOS v2.
 * Captures, manages, and stores intermediate state checkpoints during autonomous executions to ensure deterministic recoverability.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on state snapshot creation, checkpoint indexing, and stage recovery points.
 */

export interface ExecutionCheckpoint {
  checkpointId: string;
  executionId: string;
  stageName: string;
  stateData: Record<string, unknown>;
  createdAt: Date;
}

export class ExecutionCheckpointManager {
  private static instance: ExecutionCheckpointManager;
  private checkpoints: Map<string, ExecutionCheckpoint[]> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionCheckpointManager {
    if (!ExecutionCheckpointManager.instance) {
      ExecutionCheckpointManager.instance = new ExecutionCheckpointManager();
    }
    return ExecutionCheckpointManager.instance;
  }

  /**
   * Creates an execution recovery checkpoint.
   */
  public createCheckpoint(
    executionId: string,
    stageName: string,
    stateData: Record<string, unknown>
  ): ExecutionCheckpoint {
    const cp: ExecutionCheckpoint = {
      checkpointId: `chk-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      executionId,
      stageName,
      stateData,
      createdAt: new Date()
    };

    const existing = this.checkpoints.get(executionId) || [];
    existing.push(cp);
    this.checkpoints.set(executionId, existing);

    return cp;
  }

  public getLatestCheckpoint(executionId: string): ExecutionCheckpoint | null {
    const list = this.checkpoints.get(executionId) || [];
    return list.length > 0 ? list[list.length - 1] : null;
  }

  public listCheckpoints(executionId: string): ExecutionCheckpoint[] {
    return this.checkpoints.get(executionId) || [];
  }
}
