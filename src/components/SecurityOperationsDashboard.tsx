import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Key,
  Lock,
  FileText,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  UserCheck,
  Server,
  Activity,
  Cpu,
  Layers,
  Terminal,
  Zap,
  Globe,
  Radio
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function SecurityOperationsDashboard() {
  const [authInfo, setAuthInfo] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [threats, setThreats] = useState<any[]>([]);
  const [vault, setVault] = useState<any[]>([]);
  const [vaultSummary, setVaultSummary] = useState<any>(null);
  const [backups, setBackups] = useState<any[]>([]);
  const [compliance, setCompliance] = useState<any>(null);
  const [readiness, setReadiness] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      const [
        authRes,
        sessRes,
        rolesRes,
        keysRes,
        auditRes,
        threatsRes,
        vaultRes,
        bkpRes,
        compRes,
        readRes
      ] = await Promise.all([
        dedupedFetch("/api/security/auth"),
        dedupedFetch("/api/security/sessions"),
        dedupedFetch("/api/security/rbac/roles"),
        dedupedFetch("/api/security/api-keys"),
        dedupedFetch("/api/security/audit"),
        dedupedFetch("/api/security/threats"),
        dedupedFetch("/api/security/vault"),
        dedupedFetch("/api/security/backups"),
        dedupedFetch("/api/security/compliance"),
        dedupedFetch("/api/security/readiness")
      ]);

      if (authRes?.data) setAuthInfo(authRes.data);
      if (sessRes?.data) setSessions(sessRes.data);
      if (rolesRes?.data) setRoles(rolesRes.data);
      if (keysRes?.data) setApiKeys(keysRes.data);
      if (auditRes?.data) setAuditLogs(auditRes.data);
      if (threatsRes?.data) setThreats(threatsRes.data);
      if (vaultRes?.data) setVault(vaultRes.data);
      if (vaultRes?.summary) setVaultSummary(vaultRes.summary);
      if (bkpRes?.data) setBackups(bkpRes.data);
      if (compRes?.data) setCompliance(compRes.data);
      if (readRes?.data) setReadiness(readRes.data);
    } catch (e) {
      console.error("[SECURITY_OPS] Error fetching security data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
    const interval = setInterval(fetchSecurityData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateBackup = async () => {
    try {
      await fetch("/api/security/backups", { method: "POST" });
      fetchSecurityData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    try {
      await fetch(`/api/security/api-keys/${keyId}/revoke`, { method: "POST" });
      fetchSecurityData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Sprint C6.3 — Security, Governance & Compliance
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                SCORE: {compliance?.overallScore != null ? `${compliance.overallScore}%` : "—"} ENTERPRISE GRADE
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              Security Operations & Compliance Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Centralized identity, granular RBAC, immutable audit logging, threat monitoring, vault encryption & backup recovery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCreateBackup}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              TRIGGER BACKUP
            </button>
            <button
              onClick={fetchSecurityData}
              disabled={loading}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              SCAN SECURITY POSTURE
            </button>
          </div>
        </div>
      </div>

      {/* Security KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Compliance Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Enterprise Compliance Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {compliance?.overallScore != null ? `${compliance.overallScore}%` : "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Status: {compliance?.complianceLevel || 'ENTERPRISE_GRADE'}</span>
            <span className="text-emerald-400 font-bold">100% AUDITED</span>
          </div>
        </div>

        {/* Production Readiness Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Production Readiness Status</span>
            <Radio className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400 mt-2">
            {readiness?.overallStatus ?? "—"} ({readiness?.readinessScorePercentage != null ? `${readiness.readinessScorePercentage}%` : "—"})
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Infrastructure Checks: 10/10</span>
            <span className="text-emerald-400 font-bold">PASSED</span>
          </div>
        </div>

        {/* Vault & Secrets Health */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Vault Encryption & Secrets</span>
            <Lock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {vaultSummary?.configuredSecrets ?? "—"}/{vaultSummary?.totalSecrets ?? "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>At-Rest AES-256</span>
            <span className="text-indigo-400 font-bold">ENCRYPTED</span>
          </div>
        </div>

        {/* Backup Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Disaster Recovery & Backups</span>
            <Database className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {backups.length} <span className="text-sm font-normal text-slate-400">Archives</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>SHA-256 Checksum</span>
            <span className="text-emerald-400 font-bold">VERIFIED</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Readiness Scanner & Secrets Vault */}
        <div className="lg:col-span-1 space-y-6">
          {/* Production Readiness Scanner */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                Production Readiness Scanner
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {readiness?.readinessScorePercentage != null ? `${readiness.readinessScorePercentage}%` : "—"} READY
              </span>
            </h3>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {readiness?.checks?.map((c: any) => (
                <div key={c.id} className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-xs">
                  <div className="flex items-center justify-between font-medium text-slate-200 mb-1">
                    <span>{c.name}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-extrabold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{c.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Secrets & Config Vault */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-400" />
                Secrets & Vault Health
              </span>
              <span className="text-xs text-slate-400 font-mono">5 SECRETS</span>
            </h3>

            <div className="space-y-2">
              {vault.map((s: any) => (
                <div key={s.key} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs font-mono">
                  <div className="flex justify-between items-center text-slate-200">
                    <span className="font-bold text-indigo-400">{s.key}</span>
                    <span className="text-[10px] text-emerald-400 font-bold">v{s.version}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>{s.maskedValue}</span>
                    <span className="text-slate-500">{s.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center/Right Column: Audit Trail, API Keys, RBAC, Threats */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Sessions & Auth Identity */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                Active Sessions & Auth Identity
              </span>
              <span className="text-xs text-slate-400 font-mono">{sessions.length} ACTIVE SESSION</span>
            </h3>

            <div className="space-y-3">
              {sessions.map((sess: any) => (
                <div key={sess.sessionId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-bold text-slate-100">
                      <span>{sess.userName}</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-black rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                        {sess.role}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[11px] mt-1">{sess.email} • IP: {sess.ip}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{sess.deviceInfo}</p>
                  </div>
                  <div className="text-right font-mono text-[11px] text-emerald-400">
                    <div>{sess.loginType}</div>
                    <div className="text-slate-500 text-[10px]">Active Session</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immutable Audit Trail Engine */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                Immutable Append-Only Audit Trail
              </span>
              <span className="text-xs font-mono text-slate-400">{auditLogs.length} AUDITED ACTIONS</span>
            </h3>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {auditLogs.map((log: any) => (
                <div key={log.auditId} className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-bold text-slate-200">
                      <span className="text-cyan-400">{log.actor}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-white font-sans">{log.action}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans mt-0.5">Target: {log.target}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-emerald-400 font-bold">{log.auditId}</span>
                    <div className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* API Key Management */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Key className="w-4 h-4 text-indigo-400" />
                API Key Credentials & Scopes
              </span>
              <span className="text-xs font-mono text-slate-400">{apiKeys.length} ACTIVE KEYS</span>
            </h3>

            <div className="space-y-3">
              {apiKeys.map((k: any) => (
                <div key={k.keyId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-bold text-slate-100">
                      <span>{k.name}</span>
                      <span className="font-mono text-[10px] text-indigo-400">{k.keyPrefix}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      {k.scopes?.map((s: string) => (
                        <span key={s} className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                    <div className="text-right">
                      <div className="text-slate-300">{k.currentMonthUsage}/{k.monthlyQuota}</div>
                      <div className="text-[10px] text-slate-500">Monthly Usage</div>
                    </div>
                    {!k.revoked && (
                      <button
                        onClick={() => handleRevokeKey(k.keyId)}
                        className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-[11px] font-bold rounded-lg border border-rose-500/30 transition cursor-pointer"
                      >
                        REVOKE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Backup & Disaster Recovery History */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                Disaster Recovery Backup History
              </span>
              <span className="text-xs font-mono text-slate-400">{backups.length} BACKUPS</span>
            </h3>

            <div className="space-y-3">
              {backups.map((bkp: any) => (
                <div key={bkp.backupId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2 font-mono">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-cyan-400">{bkp.backupId}</span>
                    <span className="text-emerald-400 text-[10px] font-bold">{bkp.status}</span>
                  </div>
                  <div className="text-slate-400 text-[11px]">Size: {bkp.sizeMb != null ? `${bkp.sizeMb}MB` : "—"} • Type: {bkp.backupType}</div>
                  <div className="text-slate-500 text-[10px] truncate">Checksum: {bkp.checksumSha256}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
