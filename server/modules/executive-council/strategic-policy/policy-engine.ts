import { getPolicyDB } from './policy-db';
import { StrategicPolicy } from './policy-types';

export interface PolicyEvaluationReport {
  alignmentScore: number; // 0-100
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  violationCount: number;
  violations: {
    policyId: string;
    policyTitle: string;
    description: string;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    action: "REJECT" | "WARN";
  }[];
  justification: string;
}

export function evaluateProposalAgainstPolicies(
  title: string,
  description: string,
  attributes?: Record<string, any>
): PolicyEvaluationReport {
  const db = getPolicyDB();
  const activePolicies = db.strategic_policies.filter(p => p.status === 'ACTIVE' || p.status === 'WARNING');
  const violations: PolicyEvaluationReport["violations"] = [];

  const lowerTitle = title.toLowerCase();
  const lowerDesc = description.toLowerCase();

  // Establish default evaluation variables derived from freeform string
  const testVars: Record<string, any> = {
    longTailRatio: 65,
    sandboxScope: "interactive",
    sensationalismIndex: 25,
    dailyDeploys: 1,
    ...attributes
  };

  // Extract simulated telemetry signals if keywords correspond
  if (lowerTitle.includes("clickbait") || lowerTitle.includes("growth hack") || lowerTitle.includes("overload") || lowerTitle.includes("sensational")) {
    testVars.sensationalismIndex = 88;
  }
  if (lowerTitle.includes("minimal") || lowerDesc.includes("no sandbox") || lowerDesc.includes("standard text only")) {
    testVars.sandboxScope = "none";
  }
  if (lowerTitle.includes("rapid spatter") || lowerDesc.includes("daily interval")) {
    testVars.dailyDeploys = 5;
  }
  if (lowerDesc.includes("opinion") || lowerDesc.includes("competitive seasonal")) {
    testVars.longTailRatio = 35;
  }

  // Iterate rules of active policies
  activePolicies.forEach(pol => {
    pol.rules.forEach(rule => {
      const val = testVars[rule.parameter];
      if (val === undefined) return;

      let triggered = false;
      if (rule.operator === "LT") {
        triggered = Number(val) < Number(rule.value);
      } else if (rule.operator === "GT") {
        triggered = Number(val) > Number(rule.value);
      } else if (rule.operator === "EQ") {
        triggered = String(val).toLowerCase() === String(rule.value).toLowerCase();
      } else if (rule.operator === "NEQ") {
        triggered = String(val).toLowerCase() !== String(rule.value).toLowerCase();
      } else if (rule.operator === "CONTAINS") {
        triggered = String(val).toLowerCase().includes(String(rule.value).toLowerCase());
      }

      if (triggered) {
        violations.push({
          policyId: pol.id,
          policyTitle: pol.title,
          description: `Telemetry parameter '${rule.parameter}' registered as '${val}', violating standard rule restriction (${rule.operator} ${rule.value}).`,
          severity: pol.severity,
          action: rule.action === "REJECT" ? "REJECT" : "WARN"
        });
      }
    });
  });

  // Calculate policy alignment score
  const totalPolicies = activePolicies.length || 1;
  const rejectViolationsCount = violations.filter(v => v.action === "REJECT").length;
  const warningViolationsCount = violations.filter(v => v.action === "WARN").length;

  let scoreLoss = (rejectViolationsCount * 30) + (warningViolationsCount * 12);
  let alignmentScore = Math.max(10, 100 - scoreLoss);

  // Assign global risk levels
  let riskLevel: PolicyEvaluationReport["riskLevel"] = "LOW";
  if (rejectViolationsCount > 0) {
    riskLevel = "CRITICAL";
  } else if (warningViolationsCount >= 2) {
    riskLevel = "HIGH";
  } else if (warningViolationsCount === 1) {
    riskLevel = "MEDIUM";
  }

  const violationCount = violations.length;

  let justification = "All operations comply fully with active policy gates.";
  if (rejectViolationsCount > 0) {
    justification = `CRITICAL POLICY BREACH: Blocked due to ${rejectViolationsCount} high-priority strategic policy violations.`;
  } else if (warningViolationsCount > 0) {
    justification = `Compliance Caution: ${warningViolationsCount} active policy warnings encountered. Remediation parameters recommended.`;
  }

  return {
    alignmentScore,
    riskLevel,
    violationCount,
    violations,
    justification
  };
}
