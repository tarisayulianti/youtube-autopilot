/**
 * @file security-router.ts
 * @description Express Router for Security, RBAC, Vault, Backup, Compliance & Production Readiness.
 */

import { Router } from "express";
import { authIdentityEngine } from "./auth-identity";
import { rbacEngine, PlatformRole } from "./rbac-engine";
import { apiKeyManager } from "./api-key-manager";
import { auditTrailEngine } from "./audit-trail";
import { securityMonitor } from "./security-monitor";
import { secretsVault } from "./secrets-vault";
import { backupRecoveryEngine } from "./backup-recovery";
import { complianceEngine } from "./compliance-engine";
import { readinessScanner } from "./readiness-scanner";

const router = Router();

// MODULE 1: Auth & Identity
router.get(["/security/auth", "/api/security/auth"], (req, res) => {
  const sessions = authIdentityEngine.getActiveSessions();
  res.json({
    success: true,
    data: {
      authenticated: true,
      currentSession: sessions[0] || null,
      history: authIdentityEngine.getLoginHistory()
    }
  });
});

router.post(["/security/login", "/api/security/login"], (req, res) => {
  const { email, loginType } = req.body;
  const ip = req.ip || "10.128.0.4";
  const userAgent = req.headers["user-agent"] || "Autopilot-Client";

  const session = authIdentityEngine.login(email || "admin@autopilot.com", loginType || "GOOGLE_OAUTH", ip, userAgent);

  auditTrailEngine.recordAction({
    actor: session.email,
    action: "USER_LOGIN",
    target: "Security Identity Engine",
    ip,
    userAgent,
    success: true,
    correlationId: `corr-login-${session.sessionId}`
  });

  res.json({ success: true, data: session });
});

router.post(["/security/logout", "/api/security/logout"], (req, res) => {
  const { sessionId } = req.body;
  const ok = authIdentityEngine.logout(sessionId || "sess-prod-active-001");
  res.json({ success: ok });
});

router.get(["/security/sessions", "/api/security/sessions"], (req, res) => {
  res.json({
    success: true,
    data: authIdentityEngine.getActiveSessions()
  });
});

// MODULE 2: RBAC
router.get(["/security/rbac/roles", "/api/security/rbac/roles"], (req, res) => {
  const roles = rbacEngine.getAllRoles();
  const matrix = roles.map(r => ({
    role: r,
    permissions: rbacEngine.getRolePermissions(r)
  }));
  res.json({ success: true, data: matrix });
});

// MODULE 3: API Key Management
router.get(["/security/api-keys", "/api/security/api-keys"], (req, res) => {
  res.json({
    success: true,
    data: apiKeyManager.getApiKeys()
  });
});

router.post(["/security/api-keys", "/api/security/api-keys"], (req, res) => {
  const { name, scopes, rateLimitPerMin, monthlyQuota } = req.body;
  const created = apiKeyManager.createApiKey(name || "New Integration Key", scopes || ["view_analytics"], rateLimitPerMin || 60, monthlyQuota || 10000);

  auditTrailEngine.recordAction({
    actor: "iyusyusup.a@gmail.com",
    action: "CREATE_API_KEY",
    target: created.keyRecord.name,
    ip: req.ip || "10.128.0.4",
    userAgent: req.headers["user-agent"] || "Autopilot-UI",
    after: { keyId: created.keyRecord.keyId },
    success: true,
    correlationId: `corr-key-${created.keyRecord.keyId}`
  });

  res.json({ success: true, data: created });
});

router.post(["/security/api-keys/:id/revoke", "/api/security/api-keys/:id/revoke"], (req, res) => {
  const ok = apiKeyManager.revokeKey(req.params.id);

  auditTrailEngine.recordAction({
    actor: "iyusyusup.a@gmail.com",
    action: "REVOKE_API_KEY",
    target: req.params.id,
    ip: req.ip || "10.128.0.4",
    userAgent: req.headers["user-agent"] || "Autopilot-UI",
    success: ok,
    correlationId: `corr-revoke-${req.params.id}`
  });

  res.json({ success: ok });
});

// MODULE 4: Audit Trail
router.get(["/security/audit", "/api/security/audit"], (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
  res.json({
    success: true,
    data: auditTrailEngine.getAuditLogs(limit),
    stats: auditTrailEngine.getAuditStats()
  });
});

// MODULE 5: Security Monitoring & Threats
router.get(["/security/threats", "/api/security/threats"], (req, res) => {
  res.json({
    success: true,
    data: securityMonitor.getSecurityEvents(),
    stats: securityMonitor.getSecurityStats()
  });
});

// MODULE 6: Secrets Vault
router.get(["/security/vault", "/api/security/vault"], (req, res) => {
  res.json({
    success: true,
    data: secretsVault.getVaultSecrets(),
    summary: secretsVault.getSecretHealthSummary()
  });
});

router.post(["/security/vault/rotate", "/api/security/vault/rotate"], (req, res) => {
  const { key, newValue } = req.body;
  const updated = secretsVault.rotateSecret(key, newValue || "new_secret_val");

  if (updated) {
    auditTrailEngine.recordAction({
      actor: "iyusyusup.a@gmail.com",
      action: "ROTATE_SECRET",
      target: key,
      ip: req.ip || "10.128.0.4",
      userAgent: req.headers["user-agent"] || "Autopilot-UI",
      after: { version: updated.version },
      success: true,
      correlationId: `corr-vault-${key}`
    });
  }

  res.json({ success: !!updated, data: updated });
});

// MODULE 7: Backup & Disaster Recovery
router.get(["/security/backups", "/api/security/backups"], (req, res) => {
  res.json({
    success: true,
    data: backupRecoveryEngine.getBackups()
  });
});

router.post(["/security/backups", "/api/security/backups"], (req, res) => {
  const backup = backupRecoveryEngine.createBackup("MANUAL_OPERATOR");

  auditTrailEngine.recordAction({
    actor: "iyusyusup.a@gmail.com",
    action: "CREATE_MANUAL_BACKUP",
    target: backup.backupId,
    ip: req.ip || "10.128.0.4",
    userAgent: req.headers["user-agent"] || "Autopilot-UI",
    after: { checksum: backup.checksumSha256 },
    success: true,
    correlationId: `corr-backup-${backup.backupId}`
  });

  res.json({ success: true, data: backup });
});

router.get(["/security/backups/:id/preview", "/api/security/backups/:id/preview"], (req, res) => {
  const preview = backupRecoveryEngine.previewRestore(req.params.id);
  res.json({ success: !!preview, data: preview });
});

// MODULE 8 & 9: Compliance Engine
router.get(["/security/compliance", "/api/security/compliance"], (req, res) => {
  res.json({
    success: true,
    data: complianceEngine.generateReport()
  });
});

// MODULE 11: Readiness Scanner
router.get(["/security/readiness", "/api/security/readiness"], async (req, res) => {
  const report = await readinessScanner.scanProductionReadiness();
  res.json({
    success: true,
    data: report
  });
});

export default router;
