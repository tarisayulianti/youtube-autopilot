import { getExecutionDB, saveExecutionDB } from './execution-db.js';
import { ExecutionAction, ExecutionStatus } from './execution-types.js';

// Global execution runtime lock to simulate serial processing stability of database actions
let executionLock = false;

/**
 * Queue Engine
 */
export const QueueEngine = {
  /**
   * isLocked
   */
  isLocked(): boolean {
    return executionLock;
  },

  /**
   * setLock
   */
  setLock(value: boolean): void {
    executionLock = value;
  },

  /**
   * enqueue
   * Adds approved actions to the execution queue
   */
  enqueue(actionId: string): boolean {
    const db = getExecutionDB();
    
    // Duplicate prevention
    if (db.execution_queue.includes(actionId)) {
      console.log(`Action ${actionId} is already in the execution queue.`);
      return false;
    }

    const action = db.execution_actions.find(a => a.id === actionId);
    if (!action) {
      console.log(`Action ${actionId} not found.`);
      return false;
    }

    if (action.status !== 'approved' && action.status !== 'pending') {
      console.log(`Action ${actionId} has status ${action.status}, cannot enqueue.`);
      return false;
    }

    db.execution_queue.push(actionId);
    
    // Sorting by priority ranking (high expectedLift, lower risk, higher confidence)
    this.reorderQueueByPriority(db);
    
    saveExecutionDB(db);
    return true;
  },

  /**
   * dequeue
   * Pulls the next action from the queue for execution
   */
  dequeue(): string | null {
    const db = getExecutionDB();
    if (db.execution_queue.length === 0) {
      return null;
    }

    const nextId = db.execution_queue.shift();
    saveExecutionDB(db);
    return nextId || null;
  },

  /**
   * cancel
   * Removes from queue and reverts status
   */
  cancel(actionId: string): boolean {
    const db = getExecutionDB();
    const idx = db.execution_queue.indexOf(actionId);
    if (idx === -1) {
      return false;
    }

    db.execution_queue.splice(idx, 1);
    
    const action = db.execution_actions.find(a => a.id === actionId);
    if (action && action.status === 'approved') {
      action.status = 'pending';
    }

    saveExecutionDB(db);
    return true;
  },

  /**
   * retry
   * Retries executing a failed action by resetting state and queuing it
   */
  retry(actionId: string): boolean {
    const db = getExecutionDB();
    const action = db.execution_actions.find(a => a.id === actionId);
    if (!action || (action.status !== 'failed' && action.status !== 'rejected')) {
      return false;
    }

    action.status = 'approved';
    action.errorMessage = undefined;

    // Put at head of queue for fast manual retry priority
    const queueSet = new Set(db.execution_queue);
    queueSet.add(actionId);
    db.execution_queue = Array.from(queueSet);

    saveExecutionDB(db);
    return true;
  },

  /**
   * reorderQueueByPriority
   * Implements custom Priority Ranking calculations based on lift, confidence, and risk coefficients
   */
  reorderQueueByPriority(db: ReturnType<typeof getExecutionDB>): void {
    const actionMap = new Map<string, ExecutionAction>();
    db.execution_actions.forEach(a => actionMap.set(a.id, a));

    db.execution_queue.sort((aId, bId) => {
      const actA = actionMap.get(aId);
      const actB = actionMap.get(bId);
      if (!actA || !actB) return 0;

      // Priority metric calculation: (Expected Lift * Confidence) / Risk coefficient (with safe clamp)
      const riskCoeffA = Math.max(1, actA.risk);
      const riskCoeffB = Math.max(1, actB.risk);
      const scoreA = (actA.expectedLift * actA.confidence) / riskCoeffA;
      const scoreB = (actB.expectedLift * actB.confidence) / riskCoeffB;

      return scoreB - scoreA; // descending order
    });
  },

  /**
   * staleCleanup
   * Cleans up orphaned parameters or stuck executing states older than 5 minutes
   */
  staleCleanup(): number {
    const db = getExecutionDB();
    let cleaned = 0;
    const fiveMinutesAgo = Date.now() - (1000 * 60 * 5);

    db.execution_actions.forEach(act => {
      if (act.status === 'executing' && act.executedAt) {
        const execTime = new Date(act.executedAt).getTime();
        if (execTime < fiveMinutesAgo) {
          act.status = 'failed';
          act.errorMessage = 'Execution timed out (Stale transaction worker cleanup).';
          cleaned++;
        }
      }
    });

    if (cleaned > 0) {
      saveExecutionDB(db);
    }
    return cleaned;
  },

  /**
   * crashRecovery
   * Recovers system stability if processes crashed mid-flight
   */
  crashRecovery(): number {
    const db = getExecutionDB();
    let recovered = 0;

    // Reset executing items to approved if execution lock was stuck or crashed
    db.execution_actions.forEach(act => {
      if (act.status === 'executing') {
        act.status = 'approved';
        act.resultNotes = 'Recovered from system interrupt cycle.';
        
        // Re-inject back to top of queue
        if (!db.execution_queue.includes(act.id)) {
          db.execution_queue.unshift(act.id);
        }
        recovered++;
      }
    });

    if (executionLock) {
      executionLock = false;
      console.log("Stuck execution lock cleared successfully.");
    }

    if (recovered > 0) {
      saveExecutionDB(db);
    }
    return recovered;
  }
};
