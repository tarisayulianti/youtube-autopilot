export interface StrategicDoctrine {
  id: string;
  title: string;
  category: string;
  description: string;
  confidence: number; // 0-100
  evidenceCount: number | null; // null bila jumlah bukti belum terhitung
  causalSupport: number; // 0-100
  realitySupport: number; // 0-100
  survivalRate: number; // 0-100
  status: "active" | "candidate" | "deprecated" | "rejected";
  createdAt: number;
  updatedAt: number;
}

export interface DoctrineConflict {
  id: string;
  doctrineAId: string;
  doctrineBId: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  resolved: boolean;
  resolutionRecommendation: string;
  timestamp: number;
}

export interface DoctrineScore {
  id: string;
  // K4 — null = "belum ada data yang benar-benar mengukur skor ini".
  // Daftar doktrin kosong -> semua null (dulu: 95/95/100/100 karangan).
  // conflictResolutionAccuracy juga null bila belum ada konflik.
  overallDoctrineHealth: number | null; // 0-100
  doctrineStability: number | null; // 0-100
  constitutionIntegrity: number | null; // 0-100
  conflictResolutionAccuracy: number | null; // 0-100
  timestamp: number;
}

export interface ExecutiveConstitution {
  id: string;
  articleNumber: number;
  articleText: string;
  derivedFromDoctrineId: string;
  createdAt: number;
}

export interface DoctrineEvolutionHistory {
  id: string;
  doctrineId: string;
  oldStatus: "active" | "candidate" | "deprecated" | "rejected" | "none";
  newStatus: "active" | "candidate" | "deprecated" | "rejected";
  oldConfidence: number;
  newConfidence: number;
  triggerReason: string;
  timestamp: number;
}

export interface StrategicDoctrineDB {
  strategic_doctrines: StrategicDoctrine[];
  doctrine_conflicts: DoctrineConflict[];
  doctrine_scores: DoctrineScore[];
  executive_constitutions: ExecutiveConstitution[];
  doctrine_evolution_history: DoctrineEvolutionHistory[];
  lastWatchdogRun: number | null;
}
