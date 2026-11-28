import { compileCompressedMemory } from '../memory-compression/memory-compression-orchestrator.js';

export interface MemoryAnchorLock {
  anchorId: string;
  lockedMemoryId: string;
  lockStrength: number; // 0 to 100
  lockStatus: 'SECURELY_LOCKED' | 'PENDING_ADVISORY_CONFIRMATION' | 'UNLOCKED';
  lockedAt: string;
  expirationTime: string;
  rationale: string;
}

/**
 * Generates immutable truth locks on critical memory units to safeguard them from any future compression cycles.
 */
export function generateMemoryLocks(): MemoryAnchorLock[] {
  const compressedMemory = compileCompressedMemory();
  const units = compressedMemory.retainedMemoryUnits;
  
  const locks: MemoryAnchorLock[] = [];
  
  units.forEach((unit, idx) => {
    // Generate locks based on node criticality or confidence
    const isCritical = unit.type === 'DECISION' || unit.type === 'WARNING' || unit.weight > 75;
    const lockStrength = isCritical ? 98 : 92;
    const lockStatus = isCritical ? 'SECURELY_LOCKED' : 'PENDING_ADVISORY_CONFIRMATION';
    
    // Set 30 days lock duration
    const lockedDate = new Date();
    const expirationDate = new Date();
    expirationDate.setDate(lockedDate.getDate() + 30);
    
    locks.push({
      anchorId: `LOCK-${unit.id}-${idx}`,
      lockedMemoryId: unit.id,
      lockStrength,
      lockStatus,
      lockedAt: lockedDate.toISOString(),
      expirationTime: expirationDate.toISOString(),
      rationale: `Truth Lock applied to guard M.14 ${unit.type} node against subsequent compaction entropy decay.`
    });
  });

  // Fallback anchor if empty
  if (locks.length === 0) {
    locks.push({
      anchorId: 'LOCK-STATIC-HIST-COUNCIL',
      lockedMemoryId: 'MEM-STATIC-SEED-HIST',
      lockStrength: 99,
      lockStatus: 'SECURELY_LOCKED',
      lockedAt: new Date().toISOString(),
      expirationTime: new Date(Date.now() + 86400000 * 30).toISOString(),
      rationale: 'Canonical historical baseline lock to preserve original regulatory framework parameters.'
    });
  }

  return locks;
}
