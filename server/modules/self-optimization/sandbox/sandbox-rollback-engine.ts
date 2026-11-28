import { SandboxClonedState } from './sandbox-state-cloner.js';

export interface SandboxSnapshot {
  snapshotId: string;
  timestamp: string;
  description: string;
  state: SandboxClonedState;
}

// In-Memory storage for created sandbox snapshots
const snapshotsRegistry: Map<string, SandboxSnapshot> = new Map();

/**
 * Creates a complete snapshot of the cloned sandbox state and saves it into the registry.
 */
export function createSandboxSnapshot(state: SandboxClonedState, description: string): string {
  const snapshotId = `SS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const snapshotState = JSON.parse(JSON.stringify(state)) as SandboxClonedState;
  
  snapshotsRegistry.set(snapshotId, {
    snapshotId,
    timestamp: new Date().toISOString(),
    description,
    state: snapshotState
  });

  return snapshotId;
}

/**
 * Performs a Full Rollback / Restore by fetching the snapshot state from register.
 */
export function restoreFullSnapshot(snapshotId: string): SandboxClonedState {
  const record = snapshotsRegistry.get(snapshotId);
  if (!record) {
    throw new Error(`Rollback execution failed: Snapshot ID ${snapshotId} not found in the registry.`);
  }
  // Deep clone to return a fresh pointer
  return JSON.parse(JSON.stringify(record.state)) as SandboxClonedState;
}

/**
 * Performs a Partial Rollback, selectively restoring parameters of ONLY specified modules
 * back to their snapshot baselines, while leaving other modules un-reverted.
 */
export function performPartialRollback(
  currentState: SandboxClonedState,
  snapshotId: string,
  modules: Array<'planner' | 'council' | 'portfolio' | 'revenue' | 'experiment' | 'memory'>
): { revertedState: SandboxClonedState; notes: string } {
  const record = snapshotsRegistry.get(snapshotId);
  if (!record) {
    throw new Error(`Partial Rollback execution failed: Snapshot ID ${snapshotId} not found.`);
  }

  const baseState = record.state;
  const revertedState = JSON.parse(JSON.stringify(currentState)) as SandboxClonedState;
  const modifications: string[] = [];

  modules.forEach(mod => {
    switch (mod) {
      case 'planner':
        revertedState.planner = JSON.parse(JSON.stringify(baseState.planner));
        modifications.push('Planner State');
        break;
      case 'council':
        revertedState.council = JSON.parse(JSON.stringify(baseState.council));
        modifications.push('Council State');
        break;
      case 'portfolio':
        revertedState.portfolio = JSON.parse(JSON.stringify(baseState.portfolio));
        modifications.push('Portfolio State');
        break;
      case 'revenue':
        revertedState.revenue = JSON.parse(JSON.stringify(baseState.revenue));
        modifications.push('Revenue State');
        break;
      case 'experiment':
        revertedState.experiment = JSON.parse(JSON.stringify(baseState.experiment));
        modifications.push('Experiment State');
        break;
      case 'memory':
        revertedState.memory = JSON.parse(JSON.stringify(baseState.memory));
        modifications.push('Memory State');
        break;
    }
  });

  return {
    revertedState,
    notes: `Partial rollback succeeded. Reverted ${modifications.join(', ')} back to baselines from snapshot ${snapshotId}.`
  };
}

/**
 * Retrieves all stored snapshots.
 */
export function getAllSnapshots(): SandboxSnapshot[] {
  return Array.from(snapshotsRegistry.values());
}

/**
 * Clears registry (e.g. for re-seeding)
 */
export function clearSnapshotsRegistry(): void {
  snapshotsRegistry.clear();
}
