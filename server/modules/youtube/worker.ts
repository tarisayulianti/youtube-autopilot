import { getQueue, saveQueue, getTaskById, addHistoryEntry } from './queue-db.js';
import { getDB, saveDB } from '../../db.js';
import { QueueTask, QueueTaskStatus } from '../../../src/types.js';
import { publishTask } from './publisher.js';
import { startRenderJob } from '../render-engine/render-engine.js';
import { getRenderJobById } from '../render-engine/render-storage.js';

// Worker state and metrics tracked in-memory
export interface WorkerHealth {
  status: 'Running' | 'Idle' | 'Shutdown';
  running: boolean;
  idle: boolean;
  currentTask: QueueTask | null;
  tasksCompleted: number;
  tasksFailed: number;
  tasksRetried: number;
  averageExecutionTime: number;
  lastActivity: string;
  workerId: string;
}

const workerId = `worker-node-${Math.random().toString(36).substring(2, 11)}`;
let isExecuting = false;
let isShuttingDown = false;
let pollingIntervalId: NodeJS.Timeout | null = null;

// Metrics variables
let tasksCompletedCount = 0;
let tasksFailedCount = 0;
let tasksRetriedCount = 0;
let totalExecutionTimeMs = 0;
let lastActivityTime = new Date().toISOString();
let currentExecutingTask: QueueTask | null = null;

/**
 * Returns the current health metrics of the background worker.
 */
export function getWorkerHealth(): WorkerHealth {
  const isIdle = !isExecuting && !isShuttingDown;
  return {
    status: isShuttingDown ? 'Shutdown' : isExecuting ? 'Running' : 'Idle',
    running: isExecuting,
    idle: isIdle,
    currentTask: currentExecutingTask,
    tasksCompleted: tasksCompletedCount,
    tasksFailed: tasksFailedCount,
    tasksRetried: tasksRetriedCount,
    averageExecutionTime: tasksCompletedCount > 0 
      ? Math.round((totalExecutionTimeMs / tasksCompletedCount) * 10) / 10 
      : 0,
    lastActivity: lastActivityTime,
    workerId
  };
}

/**
 * Calculates backoff delay in milliseconds based on execution attempt count.
 */
function getBackoffTime(attempts: number): number {
  if (attempts === 1) return 5000;
  if (attempts === 2) return 10000;
  return 20000;
}

/**
 * Helper to pause execution asynchronously.
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Checks if a task has been cancelled during simulated execution.
 * If yes, handles cleanup and returns true.
 */
function checkCancelled(taskId: string): boolean {
  const freshTask = getTaskById(taskId);
  if (!freshTask || freshTask.status === 'CANCELLED') {
    // Log worker release and cancellation
    addHistoryEntry(
      taskId,
      'Worker Released',
      'Halted execution pipeline. Task was cancelled manually by operator.',
      'system'
    );
    
    // Clear lock fields in database gracefully
    const queue = getQueue();
    const idx = queue.findIndex(t => t.id === taskId);
    if (idx >= 0) {
      queue[idx].workerId = null;
      queue[idx].lockTimestamp = null;
      queue[idx].progress = 0;
      saveQueue(queue);
    }

    isExecuting = false;
    currentExecutingTask = null;
    return true;
  }
  return false;
}

/**
 * Executes a single task through the multi-stage pipeline.
 */
async function executeTask(taskId: string) {
  const startTime = Date.now();
  currentExecutingTask = getTaskById(taskId) || null;
  lastActivityTime = new Date().toISOString();

  try {
    const task = currentExecutingTask;
    if (!task) throw new Error('Task not found');

    // Step 1: Trigger Real FFmpeg Render Engine before publishing (prefer Content Factory jobSourceId for real assets)
    addHistoryEntry(taskId, 'Render Engine Engaged', 'Worker initiating real video rendering via FFmpeg Render Engine.', 'system');
    const sourceJobId = task.payload?.jobSourceId || task.id;
    const renderJob = await startRenderJob({
      jobId: sourceJobId,
      thumbnailId: task.payload?.thumbnailId,
      voiceId: task.payload?.voiceId,
      subtitleId: task.payload?.subtitleId,
      resolution: task.payload?.resolution || '1280x720',
      fps: 30,
      duration: task.payload?.duration || 15
    });

    // Poll render job until completion (timeout after 120s)
    let renderWaitAttempts = 0;
    while (renderWaitAttempts < 120) {
      if (checkCancelled(taskId)) return;
      const currentRender = getRenderJobById(renderJob.id);
      if (currentRender?.status === 'READY') {
        const videoPath = currentRender.outputMetadata?.outputPath || `renders/output/${renderJob.id}.mp4`;
        addHistoryEntry(
          taskId,
          'Render Completed',
          `FFmpeg rendering finished successfully. Real MP4 output ready at: ${videoPath}`,
          'system'
        );
        // Inject real videoPath into task payload for Publisher Engine
        const q = getQueue();
        const qIdx = q.findIndex(t => t.id === taskId);
        if (qIdx >= 0) {
          q[qIdx].payload = {
            ...(q[qIdx].payload || {}),
            title: q[qIdx].payload?.title || task.payload?.title || 'Untitled Video',
            videoPath,
            renderJobId: renderJob.id,
          };
          saveQueue(q);
        }
        if (task.payload) {
          task.payload.videoPath = videoPath;
        }
        break;
      }
      if (currentRender?.status === 'FAILED' || currentRender?.status === 'CANCELLED') {
        throw new Error(`Render Engine pipeline failed: ${currentRender.error || 'Unknown rendering error'}`);
      }
      await sleep(1000);
      renderWaitAttempts++;
    }
    if (renderWaitAttempts >= 120) {
      throw new Error('Render Engine timed out after 120 seconds.');
    }

    // Step 2: Delegate the actual publishing pipeline to the Publisher Engine
    await publishTask(taskId);

    // Update worker metrics
    const executionTime = Date.now() - startTime;
    tasksCompletedCount++;
    totalExecutionTimeMs += executionTime;

    // Release worker status in db gracefully
    const queue = getQueue();
    const idx = queue.findIndex(t => t.id === taskId);
    if (idx >= 0) {
      queue[idx].workerId = workerId;
      queue[idx].lockTimestamp = null;
      saveQueue(queue);
    }

    addHistoryEntry(taskId, 'Worker Released', `Worker ${workerId} successfully completed task via Publisher Engine and released slot.`, 'system');

  } catch (err: any) {
    const errorMsg = err.message || 'Execution error during publisher pipeline.';
    
    const freshTask = getTaskById(taskId);
    if (freshTask && freshTask.status !== 'CANCELLED') {
      const attempts = freshTask.attempts;
      const willRetry = attempts < 3;

      if (willRetry) {
        tasksRetriedCount++;
      } else {
        tasksFailedCount++;
      }

      // Update worker release lock
      const queue = getQueue();
      const idx = queue.findIndex(t => t.id === taskId);
      if (idx >= 0) {
        queue[idx].workerId = workerId;
        queue[idx].lockTimestamp = null;
        saveQueue(queue);
      }

      addHistoryEntry(taskId, 'Worker Released', `Worker ${workerId} released lock after publisher pipeline failure.`, 'system');
    }
  } finally {
    isExecuting = false;
    currentExecutingTask = null;
    lastActivityTime = new Date().toISOString();
  }
}

/**
 * Updates a running task's progress percentage and logs a progressive history audit entry.
 */
function updateTaskProgress(taskId: string, progress: number, details: string) {
  const queue = getQueue();
  const idx = queue.findIndex(t => t.id === taskId);
  if (idx >= 0) {
    queue[idx].progress = progress;
    queue[idx].updatedAt = new Date().toISOString();
    saveQueue(queue);
  }
  addHistoryEntry(taskId, 'Progress Updated', `[Progress ${progress}%] ${details}`, 'system');
}

/**
 * Scans the database queue, locks the most appropriate task, and triggers execution.
 */
async function pollAndProcessTask(): Promise<void> {
  if (isExecuting || isShuttingDown) return;

  try {
    const queue = getQueue();
    const now = Date.now();

    // Filter tasks eligible for execution
    const eligibleTasks = queue.filter((t) => {
      if (t.status === 'PENDING' || t.status === 'WAITING') {
        return true;
      }
      if (t.status === 'RETRYING') {
        const lastUpdate = new Date(t.updatedAt).getTime();
        const backoff = getBackoffTime(t.attempts);
        return now - lastUpdate >= backoff;
      }
      return false;
    });

    if (eligibleTasks.length === 0) {
      lastActivityTime = new Date().toISOString();
      return;
    }

    // Sort tasks: high priority > medium > low, then oldest first
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    eligibleTasks.sort((a, b) => {
      const pA = priorityWeight[a.priority] || 2;
      const pB = priorityWeight[b.priority] || 2;
      if (pA !== pB) return pB - pA;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    // Select the winner task
    const taskToExecute = eligibleTasks[0];

    // Lock the task
    isExecuting = true;
    lastActivityTime = new Date().toISOString();

    // Re-verify and update status in single atomic block
    const freshQueue = getQueue();
    const idx = freshQueue.findIndex((t) => t.id === taskToExecute.id);
    if (idx < 0) {
      isExecuting = false;
      return;
    }

    const currentStatus = freshQueue[idx].status;
    if (currentStatus !== 'PENDING' && currentStatus !== 'WAITING' && currentStatus !== 'RETRYING') {
      isExecuting = false;
      return;
    }

    // Apply DB Task lock
    freshQueue[idx].status = 'RUNNING';
    freshQueue[idx].workerId = workerId;
    freshQueue[idx].startedAt = new Date().toISOString();
    freshQueue[idx].lockTimestamp = new Date().toISOString();
    freshQueue[idx].attempts = (freshQueue[idx].attempts || 0) + 1;
    freshQueue[idx].progress = 5;
    saveQueue(freshQueue);

    // Logging state transition
    addHistoryEntry(taskToExecute.id, 'Task Locked', `Worker ${workerId} acquired lock.`, 'system');
    addHistoryEntry(
      taskToExecute.id,
      'Execution Started',
      `Locked and started execution thread. Attempt #${freshQueue[idx].attempts}.`,
      'system'
    );

    // Fire asynchronous processing thread
    executeTask(taskToExecute.id);

  } catch (err) {
    console.error('Background worker polling exception:', err);
    isExecuting = false;
  }
}

/**
 * Automatically starts the background publishing worker.
 */
export function startPublishingWorker(): void {
  if (pollingIntervalId) {
    console.warn('Publishing worker is already running.');
    return;
  }

  isShuttingDown = false;
  console.log(`[WORKER STARTUP] Initializing background publishing worker (ID: ${workerId})`);

  // Recover any stale RUNNING tasks left orphaned from a previous server restart
  try {
    const queue = getQueue();
    let changed = false;
    for (const task of queue) {
      if (task.status === 'RUNNING' && task.workerId !== workerId) {
        const exhausted = (task.attempts || 0) >= 3;
        task.status = exhausted ? 'FAILED' : 'PENDING';
        task.workerId = null;
        task.lockTimestamp = null;
        if (exhausted) {
          task.lastError = 'Task interrupted by server restart after maximum attempts.';
        }
        changed = true;
        addHistoryEntry(
          task.id,
          'Startup Recovery',
          exhausted
            ? 'Orphaned RUNNING task marked FAILED after restart.'
            : 'Orphaned RUNNING task reset to PENDING for safe re-execution.',
          'system'
        );
      }
    }
    if (changed) saveQueue(queue);
  } catch (err) {
    console.warn('[WORKER STARTUP] Stale task recovery failed:', err);
  }
  
  // Set up polling interval at exactly 1 second
  pollingIntervalId = setInterval(() => {
    pollAndProcessTask().catch(err => {
      console.error('Fatal: Worker poll tick failure:', err);
    });
  }, 1000);
}

/**
 * Gracefully shuts down the worker and releases active locks.
 */
export async function stopPublishingWorker(): Promise<void> {
  console.log('[WORKER SHUTDOWN] Stopping background publishing worker...');
  isShuttingDown = true;
  
  if (pollingIntervalId) {
    clearInterval(pollingIntervalId);
    pollingIntervalId = null;
  }

  // Release lock on currently running task
  if (isExecuting && currentExecutingTask) {
    const taskId = currentExecutingTask.id;
    console.log(`[WORKER SHUTDOWN] Releasing locked task ${taskId}`);
    
    try {
      const queue = getQueue();
      const idx = queue.findIndex(t => t.id === taskId);
      if (idx >= 0 && queue[idx].status === 'RUNNING') {
        queue[idx].status = 'PENDING'; // reset back so other workers can process it later
        queue[idx].workerId = null;
        queue[idx].lockTimestamp = null;
        queue[idx].progress = 0;
        saveQueue(queue);
        
        addHistoryEntry(
          taskId,
          'Worker Released',
          `Worker ${workerId} shut down. Lock released. Status reset to PENDING.`,
          'system'
        );
      }
    } catch (err) {
      console.error('Failed to gracefully release task during shutdown:', err);
    }
  }

  isExecuting = false;
  currentExecutingTask = null;
  console.log('[WORKER SHUTDOWN] Background worker terminated successfully.');
}
