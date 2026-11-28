import { Router } from "express";
import { getDependencyGraph } from "./dependency-mapper.js";
import { auditOrphans } from "./orphan-detector.js";
import { auditCircularDependencies } from "./circular-dependency-audit.js";
import { auditCertificationIntegrity } from "./certification-integrity-audit.js";
import { validateScoreDistribution } from "./score-distribution-validator.js";
import { auditAutonomyReadiness } from "./autonomy-readiness-audit.js";
import { calculateSystemHealth } from "./system-health-engine.js";
import { auditDataFlow } from "./integration-validator.js";
// Reconciliation Imports
import { auditHistoricalWeights } from "./reconciliation/certification-history-audit.js";
import { validateLegacyAuthorities } from "./reconciliation/legacy-authority-validator.js";
import { auditWeightReconciliation } from "./reconciliation/weight-reconciliation.js";
import { getAuthorityMapping } from "./reconciliation/authority-mapping.js";
import { writeFileSync } from "fs";
import { join } from "path";

const router = Router();

// Cache run results in-memory
let lastAuditRunTime = new Date().toISOString();
let auditRunCount = 1;

function compileFullAuditReport() {
  const dependencies = getDependencyGraph();
  const orphans = auditOrphans();
  const circular = auditCircularDependencies();
  const certIntegrity = auditCertificationIntegrity();
  const distribution = validateScoreDistribution();
  const readiness = auditAutonomyReadiness();
  const dataFlowResult = auditDataFlow();
  const healthResults = calculateSystemHealth(dataFlowResult.dataFlowScore);

  // Reconciliation data
  const historicalWeights = auditHistoricalWeights();
  const legacyAuthorities = validateLegacyAuthorities();
  const weightAnomaly = auditWeightReconciliation();
  const authorityMap = getAuthorityMapping();

  return {
    timestamp: lastAuditRunTime,
    runCount: auditRunCount,
    health: healthResults,
    dependencies,
    orphans,
    circular,
    certificationIntegrity: certIntegrity,
    distribution,
    readiness,
    dataFlow: dataFlowResult,
    reconciliation: {
      historicalWeights,
      legacyAuthorities,
      weightAnomaly,
      authorityMap
    }
  };
}

// Generate SYSTEM_AUDIT_REPORT.md
function saveMarkdownReport(report: any) {
  const content = `# SYSTEM INTEGRATION AUDIT REPORT

Generated on: ${report.timestamp}
System Runs Checked: ${report.runCount}

---

## 1. Unified System Health Index
**Overall Health Score: ${report.health.overallHealth}/100**

- **Integration Completeness**: ${report.health.integration}%
- **Operational Coverage**: ${report.health.coverage}%
- **Certification Integrity**: ${report.health.certification}%
- **Governance Consistency**: ${report.health.governance}%
- **Data Flow Reliability**: ${report.health.dataFlow}%

---

## 2. Autonomy Level & Single Source of Truth Checks
- **Target Autonomy**: ${report.readiness.computedAutonomyLevel}
- **Badge Enforced**: \`${report.readiness.autonomyStatusBadge}\`
- **Reconciliation Verdict**: ${report.readiness.reason}

---

## 3. Dependency Graph & Orphan Status
- Active Core Modules Mapped: ${report.dependencies.length}
- Unresolved Isolated Files found: ${report.orphans.length}

### Identified Orphans
${report.orphans.length > 0 ? report.orphans.map((o: any) => `- **[${o.severity}]** ${o.name} (${o.moduleCode}): ${o.reason}\n  Remediation: ${o.remediation}`).join("\n") : "_No orphan components found._"}

---

## 4. Circular Import & Loop Identifiers
- Inter-module recursions: ${report.circular.length}

### Cycle Mappings
${report.circular.map((c: any) => `- **[${c.severity}]** ${c.path.join(" → ")}\n  Detail: ${c.description}\n  Mitigation: ${c.mitigation}`).join("\n")}

---

## 5. Certification Weights Verification (Category A to O)
- Weight Distribution Normalized: ${report.certificationIntegrity.overallPass ? "YES (PASS)" : "NO (FAIL)"}

### Validations Checks
${report.certificationIntegrity.verifications.map((v: any) => `### ${v.branchName}
- Total Category Weight: **${(v.totalSum * 100).toFixed(2)}%**
- Verification Status: **${v.isValid ? "VERIFIED (100% compliant)" : "WARNING (under-funded or gaps)"}**
- Notes: ${v.notes}`).join("\n")}

---

## 6. Project Verdict for Module 27 Launch
- **Verdict**: ${report.readiness.hasCertificationFailures ? "FAIL (Locked-out due to category failures)" : "PASS (Fully prepared for Memory Engine)"}
`;

  try {
    writeFileSync(join(process.cwd(), "server/modules/system-audit/SYSTEM_AUDIT_REPORT.md"), content, "utf8");
  } catch (err) {
    console.error("Failed to persist SYSTEM_AUDIT_REPORT.md file.", err);
  }
}

// GET /api/system-audit/report
router.get("/report", (req, res) => {
  const report = compileFullAuditReport();
  res.json(report);
});

// GET /api/system-audit/dependencies
router.get("/dependencies", (req, res) => {
  const graph = getDependencyGraph();
  res.json(graph);
});

// GET /api/system-audit/orphans
router.get("/orphans", (req, res) => {
  const orphans = auditOrphans();
  res.json(orphans);
});

// GET /api/system-audit/certification
router.get("/certification", (req, res) => {
  const cert = auditCertificationIntegrity();
  res.json(cert);
});

// GET /api/system-audit/readiness
router.get("/readiness", (req, res) => {
  const read = auditAutonomyReadiness();
  res.json(read);
});

// GET /api/system-audit/reconciliation
router.get("/reconciliation", (req, res) => {
  const hWeights = auditHistoricalWeights();
  const lAuth = validateLegacyAuthorities();
  const wAnomaly = auditWeightReconciliation();
  const authMap = getAuthorityMapping();
  res.json({
    historicalWeights: hWeights,
    legacyAuthorities: lAuth,
    weightAnomaly: wAnomaly,
    authorityMap: authMap
  });
});

// POST /api/system-audit/run
router.post("/run", (req, res) => {
  lastAuditRunTime = new Date().toISOString();
  auditRunCount++;
  
  const report = compileFullAuditReport();
  saveMarkdownReport(report);

  res.json({
    success: true,
    message: "Global integration and governance audit completed.",
    report
  });
});

export default router;
