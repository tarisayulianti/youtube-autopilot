import { getRevenueDB } from './revenue-db.js';
import { RevenueRisk } from './revenue-types.js';

export interface RiskEngineReport {
  risksList: RevenueRisk[];
  highestActiveRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskGovernanceScore: number; // 0 - 100
  hasCriticalActiveRisk: boolean;
}

export function compileRevenueRisks(): RiskEngineReport {
  const db = getRevenueDB();
  
  // Risk governance starts at 100 and drops for unmitigated active hazards
  let riskGovernanceScore = 100;
  let hasCriticalActiveRisk = false;
  let highestActiveRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

  db.risks.forEach(r => {
    if (!r.isMitigated) {
      if (r.riskLevel === 'CRITICAL') {
        hasCriticalActiveRisk = true;
        riskGovernanceScore -= 30;
        highestActiveRiskLevel = 'CRITICAL';
      } else if (r.riskLevel === 'HIGH') {
        riskGovernanceScore -= 15;
        if (highestActiveRiskLevel !== 'CRITICAL') {
          highestActiveRiskLevel = 'HIGH';
        }
      } else if (r.riskLevel === 'MEDIUM') {
        riskGovernanceScore -= 5;
        if (highestActiveRiskLevel !== 'CRITICAL' && highestActiveRiskLevel !== 'HIGH') {
          highestActiveRiskLevel = 'MEDIUM';
        }
      }
    }
  });

  // Bound score
  riskGovernanceScore = Math.max(50, riskGovernanceScore);

  return {
    risksList: db.risks,
    highestActiveRiskLevel,
    riskGovernanceScore,
    hasCriticalActiveRisk
  };
}

export function mitigateRiskById(id: string): boolean {
  const db = getRevenueDB();
  const target = db.risks.find(r => r.id === id);
  if (target) {
    target.isMitigated = true;
    return true;
  }
  return false;
}
