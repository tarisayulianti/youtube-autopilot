export type KPIDomain =
  | 'REVENUE'
  | 'COST'
  | 'RETENTION'
  | 'SECURITY'
  | 'LATENCY'
  | 'GOVERNANCE'
  | 'PERFORMANCE';

export interface KPIDefinition {
  kpiId: string;
  name: string;
  description: string;
  domain: KPIDomain;
  unit: string;
  targetValue: number;
  currentValue: number;
  originModule: string;
  weight: number; // For scorecard calculation (0.0 - 1.0)
  staleThresholdDays: number;
  lastUpdated: string; // ISO String
}

const kpiRegistry: KPIDefinition[] = [
  {
    kpiId: 'KPI-REV-01',
    name: 'Subscription Lift',
    description: 'Incremental monthly subscription uplift driven by dynamic pricing models.',
    domain: 'REVENUE',
    unit: '%',
    targetValue: 15.0,
    currentValue: 13.8,
    originModule: 'M.25 Multi-Objective Engine',
    weight: 0.9,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-REV-02',
    name: 'LTV/CAC Ratio',
    description: 'Lifetime Value to Customer Acquisition Cost ratio computed via intelligent loops.',
    domain: 'REVENUE',
    unit: 'x',
    targetValue: 4.5,
    currentValue: 4.2,
    originModule: 'M.26 Decision Intelligence',
    weight: 0.8,
    staleThresholdDays: 2,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-CST-01',
    name: 'Analytical Server Compute Waste',
    description: 'Reduction of idle computational hours across scaling backend nodes.',
    domain: 'COST',
    unit: 'USD',
    targetValue: 8000,
    currentValue: 7200,
    originModule: 'M.25 Multi-Objective Engine',
    weight: 0.7,
    staleThresholdDays: 3,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-RET-01',
    name: 'User Churn Mitigation Rate',
    description: 'Prevented user drop-off percentage through smart alert delays.',
    domain: 'RETENTION',
    unit: '%',
    targetValue: 5.0,
    currentValue: 4.6,
    originModule: 'M.26 Decision Intelligence',
    weight: 0.8,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-SEC-01',
    name: 'Promotion Abuse Intercepts',
    description: 'Attempted coupon looping transactions blocked in checkout paths.',
    domain: 'SECURITY',
    unit: 'cases',
    targetValue: 120,
    currentValue: 114,
    originModule: 'M.19 Sandbox Security',
    weight: 0.85,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-LAT-01',
    name: 'Edge API Delivery Duration',
    description: 'Compressed static payload distribution latencies.',
    domain: 'LATENCY',
    unit: 'ms',
    targetValue: 150,
    currentValue: 165,
    originModule: 'M.15 Edge Compression',
    weight: 0.6,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-GOV-01',
    name: 'Human Verification Integrity',
    description: 'Percentage of active system initiatives certified with human supervisor signatures.',
    domain: 'GOVERNANCE',
    unit: '%',
    targetValue: 100,
    currentValue: 94.5,
    originModule: 'M.4 Core Governance',
    weight: 1.0,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-GOV-02',
    name: 'Security Sandbox Clearance Ratio',
    description: 'Uptime safety tests passed in staging environment before full deployment.',
    domain: 'GOVERNANCE',
    unit: '%',
    targetValue: 100,
    currentValue: 100,
    originModule: 'M.8 Sandbox Integration',
    weight: 0.95,
    staleThresholdDays: 1,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-PRF-01',
    name: 'Lifecycle Pipeline Transit Velocity',
    description: 'Average transition progression speed of active system proposals.',
    domain: 'PERFORMANCE',
    unit: 'x',
    targetValue: 1.5,
    currentValue: 1.25,
    originModule: 'M.28 Initiative Lifecycle',
    weight: 0.7,
    staleThresholdDays: 2,
    lastUpdated: new Date().toISOString()
  },
  {
    kpiId: 'KPI-PRF-02',
    name: 'Model Predictor Accuracy Index',
    description: 'Evaluation criteria comparing simulated forecasts against actual outcomes.',
    domain: 'PERFORMANCE',
    unit: '%',
    targetValue: 95,
    currentValue: 92.4,
    originModule: 'M.10 Strategic Simulator',
    weight: 0.75,
    staleThresholdDays: 1,
    lastUpdated: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() // Simulated stale indicator
  }
];

export function getKPIRegistry(): KPIDefinition[] {
  return kpiRegistry;
}

export function updateKPIRawValue(kpiId: string, newValue: number): boolean {
  const kpi = kpiRegistry.find(k => k.kpiId === kpiId);
  if (!kpi) return false;
  kpi.currentValue = newValue;
  kpi.lastUpdated = new Date().toISOString();
  return true;
}
