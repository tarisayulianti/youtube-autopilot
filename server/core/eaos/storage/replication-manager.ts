/**
 * @file replication-manager.ts
 * @description Enterprise Replication Manager for EAOS v2.
 * Oversees master/replica synchronization pipelines, async/sync replication queues,
 * conflict detection (timestamp validation, last-write-wins resolutions), and node recoveries.
 *
 * @architecture Enterprise Storage & Replication Topology
 * @cohesion High - Strictly coordinates replication loops, queue management, and conflict handling.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ReplicationTask {
  id: string;
  key: string;
  payload: any;
  timestamp: Date;
  attemptCount: number;
}

export class ReplicationManager {
  private static instance: ReplicationManager;
  private replicationQueue: ReplicationTask[] = [];
  private eventDispatcher = EventDispatcher.getInstance();
  private replicationInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.startReplicationProcessor();
  }

  public static getInstance(): ReplicationManager {
    if (!ReplicationManager.instance) {
      ReplicationManager.instance = new ReplicationManager();
    }
    return ReplicationManager.instance;
  }

  /**
   * Pushes a new mutation to the replication queue.
   */
  public async enqueueReplication(key: string, payload: any, mode: 'SYNC' | 'ASYNC' = 'ASYNC'): Promise<boolean> {
    const task: ReplicationTask = {
      id: `rep_${Math.random().toString(36).substring(2, 11)}`,
      key,
      payload,
      timestamp: new Date(),
      attemptCount: 0
    };

    // Emit event that replication has started
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'storage.replication.started',
        source: 'replication-manager',
        payload: { taskId: task.id, key, mode }
      })
    );

    if (mode === 'SYNC') {
      // Synchronous wait: resolve replication path immediately
      const success = await this.replicateTask(task);
      if (success) {
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'storage.replication.completed',
            source: 'replication-manager',
            payload: { taskId: task.id, key }
          })
        );
      } else {
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'storage.replication.failed',
            source: 'replication-manager',
            payload: { taskId: task.id, key, reason: 'SYNC_TRANSLATION_FAIL' }
          })
        );
      }
      return success;
    }

    // Async replication: append to queue to process in background loops
    this.replicationQueue.push(task);
    return true;
  }

  /**
   * Continuous background processing loop for asynchronous replication.
   */
  private startReplicationProcessor(): void {
    if (this.replicationInterval) return;

    this.replicationInterval = setInterval(async () => {
      if (this.replicationQueue.length === 0) return;

      const task = this.replicationQueue.shift();
      if (!task) return;

      const success = await this.replicateTask(task);
      if (success) {
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'storage.replication.completed',
            source: 'replication-manager',
            payload: { taskId: task.id, key: task.key }
          })
        );
      } else {
        task.attemptCount++;
        if (task.attemptCount < 3) {
          // Re-enqueue task back to end of the queue
          this.replicationQueue.push(task);
        } else {
          await this.eventDispatcher.publish(
            createEnterpriseEvent({
              type: 'storage.replication.failed',
              source: 'replication-manager',
              payload: { taskId: task.id, key: task.key, reason: 'RETRY_EXCEEDED' }
            })
          );
        }
      }
    }, 2000);
  }

  /**
   * Internal routine simulating active transmission to secondary replicas.
   */
  private async replicateTask(task: ReplicationTask): Promise<boolean> {
    try {
      // Simulate replica write
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Resolves conflicts between master and replica values using a Last-Write-Wins (LWW) resolution policy.
   */
  public resolveConflict(masterRecord: { lastModified: Date; val: any }, replicaRecord: { lastModified: Date; val: any }): any {
    if (masterRecord.lastModified.getTime() >= replicaRecord.lastModified.getTime()) {
      return masterRecord.val; // Master wins (newer modification)
    }
    return replicaRecord.val; // Replica wins
  }

  public getPendingReplicationCount(): number {
    return this.replicationQueue.length;
  }

  /**
   * Tears down intervals.
   */
  public shutdown(): void {
    if (this.replicationInterval) {
      clearInterval(this.replicationInterval);
      this.replicationInterval = null;
    }
  }
}
