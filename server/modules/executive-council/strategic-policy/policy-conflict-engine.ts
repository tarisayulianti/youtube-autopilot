import { StrategicPolicy, PolicyConflict } from './policy-types';

export function detectPolicyConflicts(policies: StrategicPolicy[]): PolicyConflict[] {
  const conflicts: PolicyConflict[] = [];

  for (let i = 0; i < policies.length; i++) {
    for (let j = i + 1; j < policies.length; j++) {
      const polA = policies[i];
      const polB = policies[j];

      const combinedTitle = (polA.title + " " + polB.title).toLowerCase();
      
      let conflicted = false;
      let description = "";
      let severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
      let resolutionRecommendation = "";

      // Look for specific rules targets
      polA.rules.forEach(ruleA => {
        polB.rules.forEach(ruleB => {
          // Check if operating on the same telemetry key
          if (ruleA.parameter === ruleB.parameter) {
            // Check if polarities conflict (e.g. dailyDeploys > 3 warning vs dailyDeploys < 2 reject)
            if (ruleA.operator === "GT" && ruleB.operator === "LT") {
              const valA = Number(ruleA.value);
              const valB = Number(ruleB.value);
              if (valA > valB) {
                conflicted = true;
                severity = "HIGH";
                description = `Direct range contradiction discovered on parameter '${ruleA.parameter}': "${polA.title}" flags actions with ${ruleA.parameter} > ${valA}, while "${polB.title}" flags ${ruleA.parameter} < ${valB}.`;
                resolutionRecommendation = `Consolidate rules: bound target values between ${valB} and ${valA} to secure valid execution parameters.`;
              }
            } else if (ruleA.operator === "EQ" && ruleB.operator === "NEQ" && ruleA.value === ruleB.value) {
              conflicted = true;
              severity = "CRITICAL";
              description = `Opposing boolean constraint filters discovered on parameter '${ruleA.parameter}': "${polA.title}" mandates exact match value '${ruleA.value}', while "${polB.title}" strictly rejects the same identifier.`;
              resolutionRecommendation = `Systemic override required: Prioritize the higher severity policy (${polA.severity} over ${polB.severity}) and disable contradictory flags.`;
            }
          }
        });
      });

      // Look for design tradeoffs if not rule-triggered
      if (!conflicted) {
        if (combinedTitle.includes("sandbox") && combinedTitle.includes("release")) {
          conflicted = true;
          severity = "LOW";
          description = `Operational build-pacing overhead friction discovered between sandbox deployment rules and rapid release interval limits.`;
          resolutionRecommendation = `Defer complex sandbox compilations during rapid testing pipelines.`;
        }
      }

      if (conflicted) {
        conflicts.push({
          id: `pol-conflict-${polA.id}-${polB.id}`,
          policyAId: polA.id,
          policyBId: polB.id,
          description,
          severity,
          resolved: false,
          resolutionRecommendation,
          timestamp: Date.now()
        });
      }
    }
  }

  return conflicts;
}
