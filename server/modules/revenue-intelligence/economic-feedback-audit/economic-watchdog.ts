import { detectEconomicLoopAnomalies } from './economic-loop-detector.js';
import { calculateRevenueInfluence } from './revenue-influence-audit.js';

export interface WatchdogV4Alert {
  id: string;
  codename: string;
  type: 'AUTHORITY_ILLUSION' | 'FAKE_INFLUENCE' | 'DASHBOARD_SYNDROME' | 'DISCONNECTED_SIGNAL' | 'BYPASS_SECURITY';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  isViolating: boolean;
  notes: string;
}

export function runEconomicWatchdogV4Scans(): WatchdogV4Alert[] {
  const anomalies = detectEconomicLoopAnomalies();
  const influence = calculateRevenueInfluence();

  const alerts: WatchdogV4Alert[] = [];

  // 1. Dashboard Syndrome
  const hasDashboardSyndrome = anomalies.some(a => a.type === 'COSMETIC_DASHBOARD');
  alerts.push({
    id: "wd4-alert-01",
    codename: "COSMETIC_DASHBOARD",
    type: "DASHBOARD_SYNDROME",
    severity: "CRITICAL",
    isViolating: hasDashboardSyndrome,
    notes: "Telemetry outputs are purely informational. Closed-loop action steps on portfolios required manual trigger approval."
  });

  // 2. Authority Illusion
  // Occurs if Portfolio Influence is significantly lower than Planner/Council Influence (indicating fake control)
  const isIllusion = influence.portfolioInfluencePercent < 70;
  alerts.push({
    id: "wd4-alert-02",
    codename: "AUTHORITY_ILLUSION",
    type: "AUTHORITY_ILLUSION",
    severity: "CRITICAL",
    isViolating: isIllusion,
    notes: "Revenue is highly influential on advisory boards but lacks automated command sequences inside portfolio execution. Active weights are isolated behind manual guard rails."
  });

  // 3. Fake Influence / Unlogged decision branches
  const isFakeInfluence = influence.meanInfluencePercent === 100; // Too perfect, indicating mock telemetry override
  alerts.push({
    id: "wd4-alert-03",
    codename: "FAKE_INFLUENCE",
    type: "FAKE_INFLUENCE",
    severity: "HIGH",
    isViolating: isFakeInfluence,
    notes: "Telemetry measurements show absolute synthetic scores. Block mock state injections with robust consensus validations."
  });

  // 4. Disconnected Capital Signals
  const isDisconnected = influence.memoryInfluencePercent < 45 || influence.experimentsInfluencePercent < 45;
  alerts.push({
    id: "wd4-alert-04",
    codename: "DISCONNECTED_SIGNAL",
    type: "DISCONNECTED_SIGNAL",
    severity: "MEDIUM",
    isViolating: isDisconnected,
    notes: "Discovered detached connection paths. Ingested CPM opportunities fail to store lessons inside Active Memory Chronicles."
  });

  return alerts;
}
