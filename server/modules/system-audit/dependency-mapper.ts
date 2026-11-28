export interface ModuleNode {
  id: string;
  name: string;
  category: string;
  upstream: string[];
  downstream: string[];
  moduleCode: string;
  status: 'ACTIVE' | 'ORPHAN_WARNING' | 'STANDALONE';
}

export function getDependencyGraph(): ModuleNode[] {
  return [
    {
      id: "youtube-connector",
      name: "YouTube API Connector",
      category: "Data Ingestion",
      moduleCode: "M18-M20",
      upstream: [],
      downstream: ["reality-validation"],
      status: "ACTIVE"
    },
    {
      id: "reality-validation",
      name: "Closed-Loop Reality Validation",
      category: "Reality Validation",
      moduleCode: "M23-G",
      upstream: ["youtube-connector"],
      downstream: ["causal-intelligence"],
      status: "ACTIVE"
    },
    {
      id: "causal-intelligence",
      name: "Causal Intelligence Reasoning",
      category: "Causal Intelligence",
      moduleCode: "M24",
      upstream: ["reality-validation"],
      downstream: ["channel-twin"],
      status: "ACTIVE"
    },
    {
      id: "channel-twin",
      name: "Digital Creator Twin Simulator",
      category: "Simulations",
      moduleCode: "M22",
      upstream: ["causal-intelligence"],
      downstream: ["counterfactual-simulation"],
      status: "ACTIVE"
    },
    {
      id: "counterfactual-simulation",
      name: "Counterfactual Simulation Engine",
      category: "Simulations",
      moduleCode: "M22-D",
      upstream: ["channel-twin"],
      downstream: ["autonomous-planner"],
      status: "ACTIVE"
    },
    {
      id: "autonomous-planner",
      name: "Autonomous Strategy Planner",
      category: "Planning",
      moduleCode: "M25",
      upstream: ["counterfactual-simulation"],
      downstream: ["execution-engine"],
      status: "ACTIVE"
    },
    {
      id: "execution-engine",
      name: "Autonomous Execution Engine",
      category: "Execution",
      moduleCode: "M23",
      upstream: ["autonomous-planner"],
      downstream: ["executive-council"],
      status: "ACTIVE"
    },
    {
      id: "executive-council",
      name: "Executive Consensus Council",
      category: "Governance & CEO",
      moduleCode: "M26",
      upstream: ["execution-engine"],
      downstream: ["strategic-doctrine"],
      status: "ACTIVE"
    },
    {
      id: "strategic-doctrine",
      name: "Strategic Doctrine Engine",
      category: "Governance & CEO",
      moduleCode: "M26-B",
      upstream: ["executive-council"],
      downstream: ["strategic-policy"],
      status: "ACTIVE"
    },
    {
      id: "strategic-policy",
      name: "Strategic Policy Firewall",
      category: "Governance & CEO",
      moduleCode: "M26-C",
      upstream: ["strategic-doctrine"],
      downstream: ["strategic-portfolio"],
      status: "ACTIVE"
    },
    {
      id: "strategic-portfolio",
      name: "Strategic Portfolio Governance",
      category: "Governance & CEO",
      moduleCode: "M26-D",
      upstream: ["strategic-policy"],
      downstream: ["ceo-certification"],
      status: "ACTIVE"
    },
    {
      id: "ceo-certification",
      name: "CEO Certification Watchdog",
      category: "Governance & CEO",
      moduleCode: "M23-F",
      upstream: ["strategic-portfolio"],
      downstream: [],
      status: "ACTIVE"
    },
    {
      id: "ceo-readiness-audit",
      name: "Legacy CEO Readiness Indicator",
      category: "Readiness Check",
      moduleCode: "M22-E",
      upstream: [],
      downstream: [],
      status: "ORPHAN_WARNING"
    }
  ];
}
