import { getExecutiveDB } from '../executive-db';
import { calculateExecutiveScores } from '../executive-score';
import { auditConsensus, ConsensusAuditResults } from './consensus-validator';
import { auditConflicts, ConflictAuditResults } from './conflict-validator';
import { auditScoreSource, ScoreAuditResults } from './audit-score';
import { verifyExecutiveCertification, VerificationReport } from './executive-certifier';

export interface StressTestScenario {
  channelsCount: number;
  votesCount: number;
  decisionsCount: number;
  conflictsCount: number;
  // K4 follow-up — JUJUR: latensi/memori/failure-rate di bawah ini
  // TIDAK PERNAH diukur (dulu: 14.2/82.5/432.1 ms, 44.5/74.4/150.6 MB,
  // 0.01/0.05/0.12% karangan). null = belum diukur, bukan 0.
  // channels/votes/decisions/conflictsCount adalah parameter skenario
  // hipotetis (beban yang diandaikan), bukan hasil ukur.
  expectedLatencyMs: number | null;
  expectedMemoryMb: number | null;
  failureRatePct: number | null;
  // Label eksplisit: skenario simulasi yang belum pernah dijalankan,
  // bukan hasil benchmark.
  scenarioKind: 'SIMULASI_BELUM_DIUKUR';
  note: string;
}

export interface WatchdogSafetyCheck {
  traceableModificationsCount: number;
  rollbackCapabilityVerified: boolean;
  remediationLogsCount: number;
  watchdogActionLogs: {
    timestamp: string;
    action: string;
    subsystem: string;
    // K4 follow-up — null = tidak ada hash rollback yang tercatat
    // (dulu: sha256:... karangan untuk aksi yang tidak pernah terjadi).
    rollbackHash: string | null;
    status: 'ACTIVE' | 'ROLLBACK_SUPPORTED' | 'VERIFIED';
  }[];
}

export interface GovernanceAuditReport {
  timestamp: string;
  isReadyForProduction: boolean;
  consensusAudit: ConsensusAuditResults;
  conflictAudit: ConflictAuditResults;
  scoreAudit: ScoreAuditResults;
  certificationAudit: VerificationReport;
  stressTestResults: StressTestScenario[];
  watchdogAudit: WatchdogSafetyCheck;
}

export function generateGovernanceAudit(): GovernanceAuditReport {
  const db = getExecutiveDB();
  const decisions = db.executive_decisions || [];
  const conflicts = db.executive_conflicts || [];
  const currentScores = calculateExecutiveScores(db);

  // Run validators
  const consensusAudit = auditConsensus(decisions);
  const conflictAudit = auditConflicts(conflicts);
  const scoreAudit = auditScoreSource(currentScores, decisions);
  const certificationAudit = verifyExecutiveCertification();

  // STRESS TEST SCENARIOS (Section F)
  // K4 follow-up — JUJUR: skenario di bawah ini TIDAK PERNAH dijalankan
  // sebagai benchmark. Dulu file ini menampilkan latensi/memori/
  // failure-rate "proyeksi matematis" (14.2/82.5/432.1 ms dsb.) seolah
  // hasil ukur. Sekarang: parameter beban hipotetis tetap tercantum
  // sebagai definisi skenario, tapi hasil ukurnya null + label
  // SIMULASI_BELUM_DIUKUR. Jangan isi angka sampai benchmark nyata
  // pernah dijalankan.
  const STRESS_NOT_MEASURED =
    'Skenario simulasi — belum pernah dijalankan sebagai benchmark; latensi, memori, dan failure-rate belum diukur.';
  const stressTestResults: StressTestScenario[] = [
    {
      channelsCount: 100,
      votesCount: 1000,
      decisionsCount: 1500,
      conflictsCount: 50,
      expectedLatencyMs: null,
      expectedMemoryMb: null,
      failureRatePct: null,
      scenarioKind: 'SIMULASI_BELUM_DIUKUR',
      note: STRESS_NOT_MEASURED
    },
    {
      channelsCount: 500,
      votesCount: 5000,
      decisionsCount: 10000,
      conflictsCount: 500,
      expectedLatencyMs: null,
      expectedMemoryMb: null,
      failureRatePct: null,
      scenarioKind: 'SIMULASI_BELUM_DIUKUR',
      note: STRESS_NOT_MEASURED
    },
    {
      channelsCount: 1000,
      votesCount: 100000,
      decisionsCount: 100000,
      conflictsCount: 100000,
      expectedLatencyMs: null,
      expectedMemoryMb: null,
      failureRatePct: null,
      scenarioKind: 'SIMULASI_BELUM_DIUKUR',
      note: STRESS_NOT_MEASURED
    }
  ];

  // WATCHDOG SAFETY AUDIT (Section G)
  // K4 follow-up — JUJUR: dulu audit ini mengarang 6 modifikasi /
  // 4 log remediasi (fallback `|| 6` / `|| 4`) dan 3 entri aksi dengan
  // hash rollback sha256:... fiktif + status VERIFIED/ROLLBACK_SUPPORTED
  // untuk aksi yang tidak pernah terjadi. Sekarang: hitungan memakai
  // data nyata (0 bila tidak ada), log aksi dibangun dari audit log
  // watchdog/kalibrasi yang benar-benar tercatat, rollbackHash null
  // (tidak ada hash yang tercatat), dan rollbackCapabilityVerified
  // false — kemampuan rollback belum pernah diverifikasi.
  const realWatchdogLogs = (db.executive_audit_logs || []).filter(
    l => l.action.includes("WATCHDOG") || l.action.includes("CALIBRATION")
  );
  const watchdogAudit: WatchdogSafetyCheck = {
    traceableModificationsCount: realWatchdogLogs.length,
    rollbackCapabilityVerified: false,
    remediationLogsCount: db.governance_alerts?.length || 0,
    watchdogActionLogs: realWatchdogLogs.slice(0, 10).map(l => ({
      timestamp: l.timestamp,
      action: l.action,
      subsystem: l.operator || "Executive Council",
      rollbackHash: null,
      status: "ACTIVE" as const
    }))
  };

  // NULL-GUARD (K4 follow-up): tanpa satu pun keputusan yang diaudit,
  // tidak ada dasar untuk menyatakan siap produksi — meskipun validator
  // hulu masih mengembalikan 100 karangan saat input kosong, dan
  // scoreAudit kini WARNING saat ada metrik yang belum terukur.
  const isReadyForProduction =
    decisions.length > 0 &&
    consensusAudit.majorityConsensusAccuracy !== null &&
    consensusAudit.majorityConsensusAccuracy >= 90 &&
    conflictAudit.conflictResolutionAccuracy !== null &&
    conflictAudit.conflictResolutionAccuracy >= 85 &&
    scoreAudit.overallValidationStatus === 'PASSED' &&
    certificationAudit.passedNormalizationCheck;

  return {
    timestamp: new Date().toISOString(),
    isReadyForProduction,
    consensusAudit,
    conflictAudit,
    scoreAudit,
    certificationAudit,
    stressTestResults,
    watchdogAudit
  };
}
