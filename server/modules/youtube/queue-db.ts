import { getDB, updateDB } from '../../db.js';
import { QueueTask, QueueHistoryEntry, QueueTaskStatus, QueueTaskPriority } from '../../../src/types.js';

/**
 * Safely fetches the active publishing queue from the JSON database.
 * If the table does not exist, it initializes it as a clean empty array.
 */
export function getQueue(): QueueTask[] {
  const db = getDB() as any;
  if (!db.publishingQueue) {
    // T2: inisialisasi lewat updateDB (atomik) lalu baca ulang.
    updateDB((d: any) => {
      if (!d.publishingQueue) d.publishingQueue = [];
    });
    return (getDB() as any).publishingQueue ?? [];
  }
  return db.publishingQueue;
}

/**
 * Safely saves the active publishing queue back to the JSON database.
 */
export function saveQueue(queue: QueueTask[]): void {
  // T2: tulis atomik — kunci lain di DB (videos, schedules, dsb.) dibaca
  // segar di dalam lock, jadi tidak tertimpa oleh snapshot lama.
  updateDB((db: any) => {
    db.publishingQueue = queue;
  });
}

/**
 * Safely fetches the immutable queue audit logs.
 * If the table does not exist, it initializes it as a clean empty array.
 */
export function getQueueHistory(): QueueHistoryEntry[] {
  const db = getDB() as any;
  if (!db.publishingQueueHistory) {
    updateDB((d: any) => {
      if (!d.publishingQueueHistory) d.publishingQueueHistory = [];
    });
    return (getDB() as any).publishingQueueHistory ?? [];
  }
  return db.publishingQueueHistory;
}

/**
 * Appends an immutable audit log entry into the queue history.
 */
export function addHistoryEntry(
  taskId: string,
  action: 'Queue Created' | 'Queue Started' | 'Queue Cancelled' | 'Queue Failed' | 'Queue Retried' | 'Queue Completed' | string,
  details: string,
  operator: string = 'system'
): void {
  const newEntry: QueueHistoryEntry = {
    id: `qhist-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    taskId,
    timestamp: new Date().toISOString(),
    action,
    operator,
    details
  };

  // T2: append atomik terhadap state segar — dua worker yang menulis
  // history bersamaan tidak saling menghilangkan entri.
  updateDB((db: any) => {
    if (!db.publishingQueueHistory) {
      db.publishingQueueHistory = [];
    }
    db.publishingQueueHistory.push(newEntry);
  });
}

/**
 * Enqueues a fresh task with proper schema validation and history tracking.
 */
export function enqueueTask(params: {
  channelId: string;
  taskType: string;
  priority?: QueueTaskPriority;
  createdBy?: string;
  payload: any;
}): QueueTask {
  const now = new Date().toISOString();

  const newTask: QueueTask = {
    id: `qtask-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    createdAt: now,
    updatedAt: now,
    status: 'PENDING',
    priority: params.priority || 'medium',
    channelId: params.channelId,
    videoId: null,
    taskType: params.taskType || 'publish_video',
    createdBy: params.createdBy || 'operator',
    attempts: 0,
    lastError: null,
    payload: params.payload
  };

  // Validation checks to prevent duplicates or broken data
  if (!newTask.channelId) {
    throw new Error('Validation Error: channelId is required');
  }
  if (!newTask.payload || !newTask.payload.title) {
    throw new Error('Validation Error: payload with title is required');
  }

  // T2: push atomik terhadap state segar — dua enqueue bersamaan tidak
  // saling menimpa (pola lama: getQueue() lalu saveQueue() bisa
  // menghilangkan task yang di-enqueue di antaranya).
  updateDB((db: any) => {
    if (!db.publishingQueue) db.publishingQueue = [];
    db.publishingQueue.push(newTask);
  });

  addHistoryEntry(
    newTask.id,
    'Queue Created',
    `Task enqueued for title: "${newTask.payload.title}" (Priority: ${newTask.priority})`,
    newTask.createdBy
  );

  return newTask;
}

/**
 * Retrieves a single queue task by its ID.
 */
export function getTaskById(id: string): QueueTask | undefined {
  return getQueue().find((t) => t.id === id);
}

/**
 * Updates a task status and writes an immutable audit log details entry.
 */
export function updateTaskStatus(
  id: string,
  status: QueueTaskStatus,
  details: string,
  error: string | null = null,
  operator: string = 'system'
): QueueTask | undefined {
  // T2: cari + mutasi dilakukan terhadap state segar di dalam lock.
  let updated: QueueTask | undefined;
  updateDB((db: any) => {
    const queue: QueueTask[] = db.publishingQueue ?? [];
    const index = queue.findIndex((t) => t.id === id);
    if (index < 0) return;

    const task = queue[index];
    task.status = status;
    task.updatedAt = new Date().toISOString();
    if (error !== null) {
      task.lastError = error;
    }
    if (status === 'RUNNING') {
      task.attempts += 1;
    }

    queue[index] = task;
    db.publishingQueue = queue;
    updated = { ...task };
  });

  if (!updated) return undefined;

  // Map state to history action string
  let action: string = 'Queue Updated';
  if (status === 'RUNNING') action = 'Queue Started';
  else if (status === 'CANCELLED') action = 'Queue Cancelled';
  else if (status === 'FAILED') action = 'Queue Failed';
  else if (status === 'RETRYING') action = 'Queue Retried';
  else if (status === 'SUCCESS') action = 'Queue Completed';

  addHistoryEntry(id, action, details, operator);
  return updated;
}

/**
 * Resets a task status to RETRYING or PENDING to allow worker re-evaluation.
 */
export function retryTask(id: string, operator: string = 'operator'): QueueTask | undefined {
  const task = getTaskById(id);
  if (!task) return undefined;

  return updateTaskStatus(
    id,
    'RETRYING',
    `Task reset to retry state manually by operator. (Previous attempts: ${task.attempts})`,
    null,
    operator
  );
}

/**
 * Marks a task as CANCELLED to prevent execution.
 */
export function cancelTask(id: string, operator: string = 'operator'): QueueTask | undefined {
  const task = getTaskById(id);
  if (!task) return undefined;

  return updateTaskStatus(
    id,
    'CANCELLED',
    `Task cancelled manually by operator.`,
    operator
  );
}

/**
 * Deletes a task from the active queue. Also generates a trace.
 */
export function deleteTask(id: string): boolean {
  // T2: filter atomik terhadap state segar.
  let deleted = false;
  updateDB((db: any) => {
    const queue: QueueTask[] = db.publishingQueue ?? [];
    const filtered = queue.filter((t) => t.id !== id);
    if (filtered.length !== queue.length) {
      db.publishingQueue = filtered;
      deleted = true;
    }
  });

  if (!deleted) {
    return false;
  }

  addHistoryEntry(id, 'Queue Deleted', 'Task removed from active database queue.', 'operator');
  return true;
}
