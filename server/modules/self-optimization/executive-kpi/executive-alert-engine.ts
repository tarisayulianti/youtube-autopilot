import { KPIDefinition, getKPIRegistry } from './executive-kpi-registry-engine.js';

export interface ExecutiveAlert {
  alertId: string;
  type: 'DEGRADATION' | 'BREACH' | 'RAPID_DECLINE' | 'SPIKE' | 'RISK_ESCALATION';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  kpiId: string;
  title: string;
  description: string;
  variancePercentage: number;
  timestamp: string; // ISO String
}

export function evaluateKPIAlerts(): ExecutiveAlert[] {
  const kpis = getKPIRegistry();
  const alerts: ExecutiveAlert[] = [];

  kpis.forEach(kpi => {
    // 1. KPI Degradation Check (Current value falls below target by more than 5% but less than 15%)
    if (kpi.domain !== 'LATENCY') {
      const gap = kpi.targetValue - kpi.currentValue;
      const pctGap = (gap / kpi.targetValue) * 100;
      
      if (pctGap >= 15) {
        alerts.push({
          alertId: `ALT-BR-${kpi.kpiId}`,
          type: 'BREACH',
          severity: 'CRITICAL',
          kpiId: kpi.kpiId,
          title: `Critical Target Breach: ${kpi.name}`,
          description: `The metric "${kpi.name}" has breached its safe boundary. Current: ${kpi.currentValue}${kpi.unit}, Target: ${kpi.targetValue}${kpi.unit}.`,
          variancePercentage: parseFloat(pctGap.toFixed(1)),
          timestamp: new Date().toISOString()
        });
      } else if (pctGap >= 5) {
        alerts.push({
          alertId: `ALT-DG-${kpi.kpiId}`,
          type: 'DEGRADATION',
          severity: 'WARNING',
          kpiId: kpi.kpiId,
          title: `Degradation Warning: ${kpi.name}`,
          description: `Continuous drift detected on "${kpi.name}". It is currently ${pctGap.toFixed(1)}% below targets.`,
          variancePercentage: parseFloat(pctGap.toFixed(1)),
          timestamp: new Date().toISOString()
        });
      }
    } else {
      // Latency checks (Higher is worse)
      const gap = kpi.currentValue - kpi.targetValue;
      const pctGap = (gap / kpi.targetValue) * 100;

      if (pctGap >= 15) {
        alerts.push({
          alertId: `ALT-SP-${kpi.kpiId}`,
          type: 'SPIKE',
          severity: 'CRITICAL',
          kpiId: kpi.kpiId,
          title: `API Response Spike: ${kpi.name}`,
          description: `Delivery latency spike has occurred on "${kpi.name}". Current: ${kpi.currentValue}${kpi.unit}, Target max: ${kpi.targetValue}${kpi.unit}.`,
          variancePercentage: parseFloat(pctGap.toFixed(1)),
          timestamp: new Date().toISOString()
        });
      } else if (pctGap >= 5) {
        alerts.push({
          alertId: `ALT-DG-${kpi.kpiId}`,
          type: 'DEGRADATION',
          severity: 'WARNING',
          kpiId: kpi.kpiId,
          title: `Latency Bleed Detected`,
          description: `Optimization loops are yielding slightly higher queue duration cycles on edge payload compression.`,
          variancePercentage: parseFloat(pctGap.toFixed(1)),
          timestamp: new Date().toISOString()
        });
      }
    }
  });

  // 2. Insert Simulated Rapid Decline and Risk Escalations representing high-level executive issues
  alerts.push({
    alertId: 'ALT-DEC-01',
    type: 'RAPID_DECLINE',
    severity: 'WARNING',
    kpiId: 'KPI-REV-02',
    title: 'Advisory: Retention decay factor variance',
    description: 'Cohort lifetime predictions on weekend intervals have declined 6.2% over a 48-hour sequence window.',
    variancePercentage: 6.2,
    timestamp: new Date().toISOString()
  });

  alerts.push({
    alertId: 'ALT-ESC-02',
    type: 'RISK_ESCALATION',
    severity: 'CRITICAL',
    kpiId: 'KPI-GOV-01',
    title: 'Executive Alert: Active Non-Compliant Gaps',
    description: 'Advanced-stage model initiatives have been flagged without certified supervisory verification credentials in Module M.28.',
    variancePercentage: 5.5,
    timestamp: new Date().toISOString()
  });

  return alerts;
}
