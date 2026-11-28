import { getDB, saveDB } from '../../db.js';

export interface CEOMission {
  id: string;
  name: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED' | 'SCHEDULED';
  confidence: number; // 0-100
  owner: string;
  startDate: string;
  targetDate: string;
  expectedImpact: string;
}

export interface CEOGoal {
  id: string;
  missionId?: string;
  name: string;
  target: string; // e.g. "500,000 Subscribers" or "$10,000 Revenue"
  current: string;
  gap: string;
  eta: string;
  confidence: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  progressPercentage: number; // 0-100
}

export interface CEOObjective {
  id: string;
  missionId: string;
  title: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'AT_RISK';
  completionPercentage: number; // 0-100
}

export interface KeyResult {
  title: string;
  target: string;
  current: string;
  completionPercentage: number;
}

export interface CEOOKR {
  id: string;
  quarter: string; // e.g. "Q3 2026"
  objectiveTitle: string;
  keyResults: KeyResult[];
  overallProgressPercentage: number;
  status: 'ON_TRACK' | 'BEHIND' | 'AT_RISK' | 'ACHIEVED';
}

export interface SystemResourceSnapshot {
  // HONESTY (29 Nov 2026): dulu semua field ini konstanta hardcode
  // (CPU 34.2%, GPU 78.4%, antrean render 82.0%, token AI 412500, dst.)
  // yang tampil sebagai angka nyata. Sekarang hanya yang terukur dari
  // proses/OS yang berisi angka; sisanya null karena tidak ada sumber
  // pengukuran (GPU, antrean render/upload, token AI, storage cloud).
  cpuUsagePct: number | null; // delta process.cpuUsage(); null pada sampel pertama
  ramUsagePct: number | null; // RSS proses / total RAM (os.totalmem)
  gpuLoadPct: number | null; // tidak ada GPU di lingkungan ini
  diskUsagePct: number | null; // fs.statfsSync('/'); null bila gagal
  cloudStoragePct: number | null; // tidak ada metering storage cloud
  aiTokensUsedToday: number | null; // tidak ada ledger pemakaian token
  renderQueueCapacityPct: number | null; // tidak ada sumber antrean render
  uploadQueueCapacityPct: number | null; // tidak ada sumber antrean upload
  recommendation: 'INCREASE' | 'REDUCE' | 'MAINTAIN' | null; // null bila tanpa sinyal kapasitas
  notes: string | null;
}

export interface CapitalAllocationPlan {
  // HONESTY (29 Nov 2026): dulu semua field ini konstanta hardcode
  // (total $2.500, rendering $900, AI $600, utilitas 88.5%) tanpa satu
  // pun sumber anggaran nyata. Tidak ada data billing/pengeluaran di
  // app ini, jadi semua null sampai ada sumber anggaran yang nyata.
  totalCapitalUSD: number | null;
  renderingBudgetUSD: number | null;
  storageBudgetUSD: number | null;
  aiBudgetUSD: number | null;
  thumbnailBudgetUSD: number | null;
  voiceBudgetUSD: number | null;
  marketingBudgetUSD: number | null;
  reserveBudgetUSD: number | null;
  utilizationPercentage: number | null;
}

export interface RiskAssessmentItem {
  id: string;
  category: 'Revenue' | 'Audience' | 'Copyright' | 'Platform' | 'Competition' | 'AI Dependency' | 'Storage' | 'Compute';
  title: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactDescription: string;
  recommendedMitigation: string;
}

export interface CEOExecutiveDecision {
  id: string;
  category: 'CONTENT' | 'BUDGET' | 'NICHE' | 'FORMAT' | 'RESOURCE' | 'GOVERNANCE';
  title: string;
  action: string;
  reason: string;
  expectedImpact: string;
  confidence: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedROI: string;
  createdAt: string;
}

export interface GovernanceLog {
  subsystem: string;
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  lastEvaluatedAt: string;
  explanation: string;
}

export interface BusinessHealthScore {
  // HONESTY (Worker 7): semua komponen null — tidak ada pengukuran nyata
  // per komponen; dulu hardcode 94/92/90/88/96/86/91/89/95/93.
  overallScore: number | null; // 0-100, null bila belum terukur
  updatedAt: string;
  components: {
    growth: number | null;
    revenue: number | null;
    audience: number | null;
    execution: number | null;
    reliability: number | null;
    risk: number | null;
    innovation: number | null;
    efficiency: number | null;
    roi: number | null;
    learning: number | null;
  };
}

export interface CEOExecutiveReport {
  id: string;
  reportType: 'DAILY_BRIEF' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  generatedAt: string;
  healthScore: BusinessHealthScore;
  missionStatusSummary: string;
  goalProgressSummary: string;
  okrSummary: string;
  topRisks: RiskAssessmentItem[];
  topOpportunities: string[];
  resourceAllocationNotes: string;
  strategicRecommendations: CEOExecutiveDecision[];
  version: number;
}

// PERSISTENCE GETTERS & SETTERS

export function getMissions(): CEOMission[] {
  const db = getDB() as any;
  if (!db.executiveMissions) {
    db.executiveMissions = [];
    saveDB(db);
  }
  return db.executiveMissions;
}

export function saveMission(mission: CEOMission): void {
  const list = getMissions();
  const idx = list.findIndex(m => m.id === mission.id);
  if (idx >= 0) {
    list[idx] = mission;
  } else {
    list.push(mission);
  }
  const db = getDB() as any;
  db.executiveMissions = list;
  saveDB(db);
}

export function getGoals(): CEOGoal[] {
  const db = getDB() as any;
  if (!db.executiveGoals) {
    db.executiveGoals = [];
    saveDB(db);
  }
  return db.executiveGoals;
}

export function saveGoal(goal: CEOGoal): void {
  const list = getGoals();
  const idx = list.findIndex(g => g.id === goal.id);
  if (idx >= 0) {
    list[idx] = goal;
  } else {
    list.push(goal);
  }
  const db = getDB() as any;
  db.executiveGoals = list;
  saveDB(db);
}

export function getOKRs(): CEOOKR[] {
  const db = getDB() as any;
  if (!db.executiveOKRs) {
    db.executiveOKRs = [];
    saveDB(db);
  }
  return db.executiveOKRs;
}

export function saveOKR(okr: CEOOKR): void {
  const list = getOKRs();
  const idx = list.findIndex(o => o.id === okr.id);
  if (idx >= 0) {
    list[idx] = okr;
  } else {
    list.push(okr);
  }
  const db = getDB() as any;
  db.executiveOKRs = list;
  saveDB(db);
}

export function getExecutiveDecisions(): CEOExecutiveDecision[] {
  const db = getDB() as any;
  if (!db.executiveDecisionsList) {
    db.executiveDecisionsList = [];
    saveDB(db);
  }
  return db.executiveDecisionsList;
}

export function saveExecutiveDecision(decision: CEOExecutiveDecision): void {
  const list = getExecutiveDecisions();
  const idx = list.findIndex(d => d.id === decision.id);
  if (idx >= 0) {
    list[idx] = decision;
  } else {
    list.push(decision);
  }
  const db = getDB() as any;
  db.executiveDecisionsList = list;
  saveDB(db);
}

export function getExecutiveReports(): CEOExecutiveReport[] {
  const db = getDB() as any;
  if (!db.executiveReports) {
    db.executiveReports = [];
    saveDB(db);
  }
  return db.executiveReports;
}

export function saveExecutiveReport(report: CEOExecutiveReport): void {
  const list = getExecutiveReports();
  list.push(report);
  const db = getDB() as any;
  db.executiveReports = list;
  saveDB(db);
}
