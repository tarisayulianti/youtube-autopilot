export interface LegacyAuditRecord {
  moduleCode: string;
  name: string;
  definedRole: "HISTORICAL_REFERENCE" | "ACTIVE_GOVERNANCE" | "DEPRECATED_MOCK";
  sandboxImpact: "NONE" | "READ_ONLY_UI" | "BLOCKING_DECISION_MAKER";
  gapsRiskScore: "LOW" | "MEDIUM" | "HIGH";
  notes: string;
}

export function validateLegacyAuthorities(): LegacyAuditRecord[] {
  return [
    {
      moduleCode: "M22-E",
      name: "Legacy CEO Readiness Indicator",
      definedRole: "HISTORICAL_REFERENCE",
      sandboxImpact: "READ_ONLY_UI",
      gapsRiskScore: "LOW",
      notes: "Do NOT use as an active evaluation checkpoint. It serves solely to provide a human reference of old pre-autonomous metric scores."
    },
    {
      moduleCode: "M23-F",
      name: "CEO Certification Engine Watchdog",
      definedRole: "ACTIVE_GOVERNANCE",
      sandboxImpact: "BLOCKING_DECISION_MAKER",
      gapsRiskScore: "HIGH",
      notes: "Enforces autonomic lockout statuses when A-O key objectives decay."
    },
    {
      moduleCode: "M26-D",
      name: "Strategic Portfolio Governance & Capital Allocator",
      definedRole: "ACTIVE_GOVERNANCE",
      sandboxImpact: "BLOCKING_DECISION_MAKER",
      gapsRiskScore: "MEDIUM",
      notes: "Provides dynamic priority modifiers, mapping raw lift performance to risk indexes."
    }
  ];
}
