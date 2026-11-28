export interface AuthorityNode {
  moduleCode: string;
  name: string;
  level: string;
  authorityType: "PRIMARY_AUTHORITY" | "SECONDARY_AUTHORITY" | "HISTORICAL_AUTHORITY";
  readinessCheck: boolean;
}

export interface MemoryReadiness {
  safeToConsumeHistoricalData: "YES" | "NO";
  explanation: string;
  limitations: string[];
}

export interface AuthorityMapReport {
  nodes: AuthorityNode[];
  memoryReadiness: MemoryReadiness;
}

export function getAuthorityMapping(): AuthorityMapReport {
  return {
    nodes: [
      {
        moduleCode: "M22-E",
        name: "Legacy CEO Readiness Indicator",
        level: "LEVEL 2 - 3 Transition",
        authorityType: "HISTORICAL_AUTHORITY",
        readinessCheck: false
      },
      {
        moduleCode: "M23-F",
        name: "CEO Certification Engine Watchdog",
        level: "LEVEL 3",
        authorityType: "PRIMARY_AUTHORITY",
        readinessCheck: true
      },
      {
        moduleCode: "M26",
        name: "Executive Council Voting Consensus",
        level: "LEVEL 3.5",
        authorityType: "PRIMARY_AUTHORITY",
        readinessCheck: true
      },
      {
        moduleCode: "M26-B",
        name: "Strategic Doctrine Engine",
        level: "LEVEL 4 Alpha",
        authorityType: "SECONDARY_AUTHORITY",
        readinessCheck: true
      },
      {
        moduleCode: "M26-C",
        name: "Strategic Policy Firewall",
        level: "LEVEL 4 Beta",
        authorityType: "SECONDARY_AUTHORITY",
        readinessCheck: true
      },
      {
        moduleCode: "M26-D",
        name: "Strategic Portfolio Governance",
        level: "LEVEL 4 Guarded",
        authorityType: "PRIMARY_AUTHORITY",
        readinessCheck: true
      }
    ],
    memoryReadiness: {
      safeToConsumeHistoricalData: "YES",
      explanation: "Module 27 can safely read historical data from the databases, provided it filters out M22-E sandbox logs and handles the 3% budget drift anomaly in Category M mathematically.",
      limitations: [
        "Historical data from Phase L (M23-F) does not contain Category M, N, O coordinates.",
        "Module 22-E contains simulated test scores rather than real audit history.",
        "Categorical Weight scores for Phase M (Module 26B) must be normalized on-the-fly to prevent a total sum mismatch in temporal charts."
      ]
    }
  };
}
