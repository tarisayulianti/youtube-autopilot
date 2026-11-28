import { evaluateSystemSafety, SafetyVerdict, SafetyRegulatorSignal } from './safety-regulator-engine.js';
import { evaluateRecursionRisk, RecursionRiskReport } from './recursion-risk-detector.js';
import { evaluateOptimizationIntensity, OptimizationIntensityReport } from './optimization-intensity-throttler.js';
import { evaluateSystemStabilityBoundaries, BoundaryViolationReport } from './system-stability-boundary-engine.js';
import { runSafetyWatchdogCheck, SafetyWatchdogAlert } from './safety-watchdog.js';

export interface CompleteSafetyReport {
  timestamp: string;
  systemSafetyIndex: number;
  safetyVerdict: 'SAFE' | 'STABLE WITH THROTTLE' | 'DEGRADED' | 'CRITICAL LOCKDOWN';
  allowedActions: string[];
  blockedModules: string[];
  recommendedFreezeLevel: 'NONE' | 'LEVEL_1_SUSPEND' | 'LEVEL_2_MUTATION_LOCK' | 'LEVEL_3_FULL_FREEZE';
  signal: SafetyRegulatorSignal;
  recursion: RecursionRiskReport;
  intensity: OptimizationIntensityReport;
  boundaries: BoundaryViolationReport;
  watchdogAlerts: SafetyWatchdogAlert[];
}

export function compileSafetyRegulatorReport(): CompleteSafetyReport {
  const stabilityScore = 96; // System base stability rating
  const recursion = evaluateRecursionRisk();
  const intensity = evaluateOptimizationIntensity();
  const boundaries = evaluateSystemStabilityBoundaries();
  const watchdogAlerts = runSafetyWatchdogCheck();

  // Evaluate final status signal
  const signal = evaluateSystemSafety(
    stabilityScore,
    recursion.recursionSafetyScore,
    intensity.throttleEfficiency,
    boundaries.boundaryCompliance
  );

  // Determine final Safety Verdict matching requested strings
  let safetyVerdict: 'SAFE' | 'STABLE WITH THROTTLE' | 'DEGRADED' | 'CRITICAL LOCKDOWN' = 'SAFE';
  let recommendedFreezeLevel: 'NONE' | 'LEVEL_1_SUSPEND' | 'LEVEL_2_MUTATION_LOCK' | 'LEVEL_3_FULL_FREEZE' = 'NONE';
  const allowedActions = [
    'Execute simulated trace walks',
    'Evaluate drift models',
    'Submit risk ballots',
    'Reconcile secondary state memory trees'
  ];
  const blockedModules: string[] = [];

  if (signal.overallScore < 60) {
    safetyVerdict = 'CRITICAL LOCKDOWN';
    recommendedFreezeLevel = 'LEVEL_3_FULL_FREEZE';
    blockedModules.push('M.9 Strategy Orchestrator', 'M.12 Executive Approval Gate');
  } else if (signal.overallScore < 80) {
    safetyVerdict = 'DEGRADED';
    recommendedFreezeLevel = 'LEVEL_2_MUTATION_LOCK';
    blockedModules.push('M.9 Strategy Orchestrator');
  } else if (signal.overallScore < 92) {
    safetyVerdict = 'STABLE WITH THROTTLE';
    recommendedFreezeLevel = 'LEVEL_1_SUSPEND';
  }

  return {
    timestamp: new Date().toISOString(),
    systemSafetyIndex: signal.overallScore,
    safetyVerdict,
    allowedActions,
    blockedModules,
    recommendedFreezeLevel,
    signal,
    recursion,
    intensity,
    boundaries,
    watchdogAlerts
  };
}
