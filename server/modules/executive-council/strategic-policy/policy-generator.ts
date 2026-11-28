import { StrategicDoctrine } from '../strategic-doctrine/strategic-types';
import { StrategicPolicy } from './policy-types';

export function compileDoctrineToPolicy(doctrine: StrategicDoctrine): StrategicPolicy {
  // Map categories to default sensible rule sets
  const cat = doctrine.category.toLowerCase();
  
  let severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
  let rules: StrategicPolicy["rules"] = [];
  let title = `Auto-Compiled Policy: ${doctrine.title}`;
  let description = `Operates as a high-fidelity executable constraint compiled from active doctrine "${doctrine.title}". Purpose: ${doctrine.description}`;

  if (cat.includes("seo") || cat.includes("search") || cat.includes("keyword")) {
    severity = "MEDIUM";
    rules = [
      {
        parameter: "longTailRatio",
        operator: "LT",
        value: 55,
        action: "WARN"
      }
    ];
  } else if (cat.includes("sandbox") || cat.includes("interaction") || cat.includes("audience")) {
    severity = "HIGH";
    rules = [
      {
        parameter: "sandboxScope",
        operator: "EQ",
        value: "none",
        action: "REJECT"
      }
    ];
  } else if (cat.includes("title") || cat.includes("sensational") || cat.includes("brand") || cat.includes("clickbait")) {
    severity = "CRITICAL";
    rules = [
      {
        parameter: "sensationalismIndex",
        operator: "GT",
        value: 75,
        action: "REJECT"
      }
    ];
  } else {
    // Default fallback rule
    severity = "LOW";
    rules = [
      {
        parameter: "governanceAuditPassed",
        operator: "EQ",
        value: "false",
        action: "REJECT"
      }
    ];
  }

  return {
    id: `pol-compiled-${doctrine.id}`,
    doctrineId: doctrine.id,
    title,
    category: doctrine.category,
    description,
    rules,
    severity,
    status: "ACTIVE",
    driftScore: 0.0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}
