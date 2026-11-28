/**
 * @file persistent-queue.ts
 * 
 * PURPOSE:
 * Implements a crash-safe, lock-protected queue that survives process reboots and container resets.
 * Supports Priority Queue scheduling, First-In-First-Out (FIFO) processing, retry policies, and a Dead Letter Queue (DLQ).
 * 
 * RESPONSIBILITIES:
 * - Enqueue task payloads atomically with priority levels ('high', 'normal', 'low').
 * - Select next pending item according to priority weight and submission timestamp.
 * - Manage task lifecycles (pending, running, completed, failed, dlq).
 * - Implement robust automatic retry logic (maximum attempts threshold) and delegate dead tasks to DLQ.
 * 
 * LIFECYCLE:
 * Restored on kernel boot and dynamically written to disk on every single queue mutation.
 * 
 * DEPENDENCIES:
 * - PersistentState for transaction-safe storage.
 * - TaskJob structures from worker-manager.ts.
 * 
 * FUTURE EXTENSION NOTES:
 * - Transition point to Redis Lists/Sorted Sets or RabbitMQ/Google Cloud Pub/Sub.
 */

import { PersistentState } from './persistent-state';

export interface PersistentQueueItem {
  id: string;
  type: string;
  input: any;
  priority: 'low' | 'normal' | 'high';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'dlq';
  result?: any;
  error?: string;
  submittedAt: string;
  startedAt?: string;
  completedAt?: string;
  attempts: number;
  maxAttempts: number;
}

export interface QueueStateData {
  items: PersistentQueueItem[];
  lastUpdated: string;
}

export class PersistentQueue {
  private static instance: PersistentQueue;
  private persistentState = PersistentState.getInstance();
  private readonly stateKey = 'queue';
  private readonly stateVersion = '1.0.0';

  private constructor() {}

  public static getInstance(): PersistentQueue {
    if (!PersistentQueue.instance) {
      PersistentQueue.instance = new PersistentQueue();
    }
    return PersistentQueue.instance;
  }

  private async getState(): Promise<QueueStateData> {
    const data = await this.persistentState.load<QueueStateData>(this.stateKey, this.stateVersion);
    if (!data || !data.items) {
      return { items: [], lastUpdated: new Date().toISOString() };
    }
    return data;
  }

  private async saveState(items: PersistentQueueItem[]): Promise<void> {
    const payload: QueueStateData = {
      items,
      lastUpdated: new Date().toISOString()
    };
    await this.persistentState.save<QueueStateData>(this.stateKey, payload, this.stateVersion);
  }

  /**
   * Enqueues a task job with custom priority and retry limits
   */
  public async enqueue(
    type: string,
    input: any,
    options?: { priority?: 'low' | 'normal' | 'high'; maxAttempts?: number; id?: string }
  ): Promise<PersistentQueueItem> {
    const item: PersistentQueueItem = {
      id: options?.id || `job_${Math.random().toString(36).substring(2, 11)}`,
      type,
      input,
      priority: options?.priority || 'normal',
      status: 'pending',
      submittedAt: new Date().toISOString(),
      attempts: 0,
      maxAttempts: options?.maxAttempts || 3
    };

    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      state.items.push(item);
      await this.saveState(state.items);
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }

    return item;
  }

  /**
   * Selects the next appropriate task to run based on priority weight and submission order
   */
  public async dequeue(): Promise<PersistentQueueItem | null> {
    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      const pending = state.items.filter(item => item.status === 'pending');
      if (pending.length === 0) return null;

      // Sort priorities: High -> Normal -> Low. Secondary sorting: FIFO order (submission time)
      const priorityWeight = { high: 3, normal: 2, low: 1 };
      pending.sort((a, b) => {
        const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
        if (diff !== 0) return diff;
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      });

      const nextItem = pending[0];
      return nextItem;
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }

  /**
   * Marks a task as actively processing
   */
  public async markRunning(id: string): Promise<void> {
    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      const item = state.items.find(t => t.id === id);
      if (item) {
        item.status = 'running';
        item.startedAt = new Date().toISOString();
        item.attempts++;
        await this.saveState(state.items);
      }
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }

  /**
   * Marks a task as completed successfully with result payloads
   */
  public async markCompleted(id: string, result: any): Promise<void> {
    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      const item = state.items.find(t => t.id === id);
      if (item) {
        item.status = 'completed';
        item.result = result;
        item.completedAt = new Date().toISOString();
        await this.saveState(state.items);
      }
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }

  /**
   * Marks a task as failed, triggering automatic retries or delegating it to DLQ
   */
  public async markFailed(id: string, error: string): Promise<{ willRetry: boolean; item: PersistentQueueItem }> {
    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      const item = state.items.find(t => t.id === id);
      if (!item) {
        throw new Error(`[PersistentQueue] Task ID ${id} not found in queue.`);
      }

      item.error = error;
      item.completedAt = new Date().toISOString();

      let willRetry = false;
      if (item.attempts < item.maxAttempts) {
        item.status = 'pending'; // Recycle to pending queue for automatic retry!
        willRetry = true;
      } else {
        item.status = 'dlq'; // Send directly to Dead Letter Queue
      }

      await this.saveState(state.items);
      return { willRetry, item };
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }

  /**
   * Returns list of tasks matching specified status filter
   */
  public async listItemsByStatus(status: PersistentQueueItem['status']): Promise<PersistentQueueItem[]> {
    const state = await this.getState();
    return state.items.filter(t => t.status === status);
  }

  /**
   * Returns all items in the persistent queue state
   */
  public async listAll(): Promise<PersistentQueueItem[]> {
    const state = await this.getState();
    return [...state.items];
  }

  /**
   * Truncates completed or failed items older than one hour to avoid scaling footprint issues
   */
  public async purgeOldHistory(maxAgeMs = 60 * 60 * 1000): Promise<void> {
    await this.persistentState.lock(this.stateKey);
    try {
      const state = await this.getState();
      const now = Date.now();
      
      state.items = state.items.filter(item => {
        if (item.status === 'completed' || item.status === 'failed' || item.status === 'dlq') {
          const date = item.completedAt ? new Date(item.completedAt).getTime() : now;
          return now - date < maxAgeMs;
        }
        return true;
      });

      await this.saveState(state.items);
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }

  /**
   * Completely clears all queue elements
   */
  public async clear(): Promise<void> {
    await this.persistentState.lock(this.stateKey);
    try {
      await this.saveState([]);
    } finally {
      await this.persistentState.unlock(this.stateKey);
    }
  }
}
