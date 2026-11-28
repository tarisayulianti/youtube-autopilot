export interface WatchdogAlarmZone {
  zoneId: string;
  metricTrigger: string;
  currentValue: number;
  triggerBound: number;
  direction: 'ABOVE' | 'BELOW';
  status: 'NOMINAL' | 'WARNING' | 'BREACHED';
}

export interface WatchdogInterlockStatus {
  timestamp: string;
  alarms: WatchdogAlarmZone[];
  cooldownHoursRemaining: Record<string, number>;
  activeSafetyLock: boolean;
}

export function performOptimizationWatchdogScan(inputs: {
  currentPlannerVolatility: number; // Max volatility limit: 0.35
  currentOscillationFrequency: number; // Max oscillation rate: 5 per 24 hours
  cooldownElapsedHours: Record<string, number>;
}): WatchdogInterlockStatus {
  const alarms: WatchdogAlarmZone[] = [
    {
      zoneId: 'alarm-opt-volatility',
      metricTrigger: 'Planner Coefficient Volatility Index',
      currentValue: inputs.currentPlannerVolatility,
      triggerBound: 0.35,
      direction: 'ABOVE',
      status: inputs.currentPlannerVolatility > 0.35 ? 'BREACHED' : inputs.currentPlannerVolatility > 0.28 ? 'WARNING' : 'NOMINAL'
    },
    {
      zoneId: 'alarm-opt-oscillation',
      metricTrigger: 'Sequential Adjustments / 24h Frequency',
      currentValue: inputs.currentOscillationFrequency,
      triggerBound: 5,
      direction: 'ABOVE',
      status: inputs.currentOscillationFrequency > 5 ? 'BREACHED' : 'NOMINAL'
    }
  ];

  const cooldownHoursRemaining: Record<string, number> = {};
  for (const [id, elapsed] of Object.entries(inputs.cooldownElapsedHours)) {
    // Standard parameter cooldown is 48 hours
    const remaining = Math.max(0, 48 - elapsed);
    cooldownHoursRemaining[id] = remaining;
  }

  // Activating safety lockout if either alarm is BREACHED or if elapsed cooldowns are active
  const hasBreaches = alarms.some(a => a.status === 'BREACHED');
  const cooldownActive = Object.values(cooldownHoursRemaining).some(rem => rem > 0);
  const activeSafetyLock = hasBreaches || cooldownActive;

  return {
    timestamp: new Date().toISOString(),
    alarms,
    cooldownHoursRemaining,
    activeSafetyLock
  };
}
