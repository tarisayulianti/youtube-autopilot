/**
 * @file replication-coordinator.ts
 * @description Enterprise Replication Coordinator for EAOS v2.
 * Coordinates multi-region data replication pipelines across synchronous, asynchronous, queue, event stream, and snapshot modes.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on data replication execution, pipe coordination, replication state tracking, and failure recovery.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ReplicationMode = 'SYNCHRONOUS' | 'ASYNCHRONOUS' | 'DELAYED' | 'QUEUE' | 'EVENT' | 'SNAPSHOT';
export type ReplicationStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface ReplicationJob {
  id: string;
  sourceRegion: string;
  targetRegion: string;
  mode: ReplicationMode;
  payloadSizeKb: number;
  status: ReplicationStatus;
  startedAt: Date;
  completedAt?: Date;
}

export class ReplicationCoordinator {
  private static instance: ReplicationCoordinator;
  private eventDispatcher = EventDispatcher.getInstance();
  private jobs: Map<string, ReplicationJob> = new Map();

  private constructor() {}

  public static getInstance(): ReplicationCoordinator {
    if (!ReplicationCoordinator.instance) {
      ReplicationCoordinator.instance = new ReplicationCoordinator();
    }
    return ReplicationCoordinator.instance;
  }

  /**
   * Initiates a multi-region data replication pipeline job.
   */
  public async startReplication(
    sourceRegion: string,
    targetRegion: string,
    mode: ReplicationMode = 'ASYNCHRONOUS',
    payloadSizeKb = 64
  ): Promise<ReplicationJob> {
    const job: ReplicationJob = {
      id: `repl-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      sourceRegion,
      targetRegion,
      mode,
      payloadSizeKb,
      status: 'IN_PROGRESS',
      startedAt: new Date()
    };

    this.jobs.set(job.id, job);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'replication.started',
        source: 'replication-coordinator',
        payload: { jobId: job.id, sourceRegion, targetRegion, mode, payloadSizeKb }
      })
    );

    // Simulate completion
    job.status = 'COMPLETED';
    job.completedAt = new Date();
    this.jobs.set(job.id, job);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'replication.completed',
        source: 'replication-coordinator',
        payload: { jobId: job.id, sourceRegion, targetRegion, mode }
      })
    );

    return job;
  }

  public getJob(id: string): ReplicationJob | null {
    return this.jobs.get(id) || null;
  }

  public listJobs(): ReplicationJob[] {
    return Array.from(this.jobs.values());
  }
}
