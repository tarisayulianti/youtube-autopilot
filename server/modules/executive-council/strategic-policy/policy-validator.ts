import { StrategicPolicy } from './policy-types';

export interface PolicyValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateStrategicPolicy(policy: StrategicPolicy): PolicyValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!policy.id) {
    errors.push("Missing required policy ID identifier boundary.");
  }
  if (!policy.title || policy.title.trim().length < 5) {
    errors.push("Policy title is required, and must be at least 5 characters long.");
  }
  if (!policy.doctrineId) {
    errors.push("A valid Policy must contain a reference to its parent source Strategic Doctrine ID.");
  }
  if (!policy.rules || policy.rules.length === 0) {
    errors.push("Operational rule sets must configure at least 1 constraint rule.");
  } else {
    policy.rules.forEach((rule, idx) => {
      if (!rule.parameter) {
        errors.push(`Rule #${idx + 1}: Parameter name is required.`);
      }
      if (!rule.operator) {
        errors.push(`Rule #${idx + 1}: Operator (GT/LT/EQ/NEQ/CONTAINS) must be specified.`);
      }
      if (rule.value === undefined || rule.value === null) {
        errors.push(`Rule #${idx + 1}: Target comparison check value is empty.`);
      }
      if (!["REJECT", "WARN", "ALLOW"].includes(rule.action)) {
        errors.push(`Rule #${idx + 1}: Action must be REJECT, WARN, or ALLOW.`);
      }
    });
  }

  if (policy.driftScore > 50) {
    warnings.push(`Policy drifts is currently high (${policy.driftScore.toFixed(1)}%). Re-compilation trigger is recommended.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
