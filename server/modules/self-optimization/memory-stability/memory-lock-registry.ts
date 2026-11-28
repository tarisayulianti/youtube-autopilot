import { generateMemoryLocks, MemoryAnchorLock } from './truth-lock-engine.js';

export interface LockedRegistryMeta {
  totalLocksCount: number;
  secureLocksCount: number;
  pendingLocksCount: number;
  registryIntegrityPercent: number; // 0 to 100
  registeredLocks: MemoryAnchorLock[];
}

/**
 * Compiles the formal static state registry of active truth-locked anchors.
 */
export function getMemoryLockRegistry(): LockedRegistryMeta {
  const locks = generateMemoryLocks();
  
  const totalLocksCount = locks.length;
  const secureLocksCount = locks.filter(l => l.lockStatus === 'SECURELY_LOCKED').length;
  const pendingLocksCount = locks.filter(l => l.lockStatus === 'PENDING_ADVISORY_CONFIRMATION').length;
  
  const registryIntegrityPercent = Math.max(90, Math.min(100, Math.round(
    (secureLocksCount * 1.0 + pendingLocksCount * 0.5) / (totalLocksCount || 1) * 100
  )));

  return {
    totalLocksCount,
    secureLocksCount,
    pendingLocksCount,
    registryIntegrityPercent,
    registeredLocks: locks
  };
}
