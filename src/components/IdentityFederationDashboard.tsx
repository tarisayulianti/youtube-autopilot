import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Key,
  Users,
  Building2,
  Lock,
  Globe,
  Activity,
  Award,
  Terminal,
  RefreshCw,
  Zap,
  CheckCircle,
  AlertTriangle,
  Fingerprint,
  UserCheck,
  Smartphone,
  Shield,
  Sliders,
  Radio,
  FileCheck,
  Cpu,
  Layers,
  ArrowRight,
  Trash2,
  Plus,
  Clock,
  AlertCircle,
  Settings,
  HelpCircle
} from "lucide-react";

export default function IdentityFederationDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "providers"
    | "directory"
    | "sessions"
    | "risk"
    | "governance"
    | "mfa"
    | "zerotrust"
    | "certification"
    | "health"
  >("providers");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form states for adding user / provider
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("VP Engineering");
  const [newUserType, setNewUserType] = useState<"human" | "ai_agent" | "api_client">("human");

  // Certification report state
  const [certReport, setCertReport] = useState<any>(null);

  // Phase 26 Additions: SCIM, FIDO2/MFA, Risk, Zero Trust States
  const [scimGroups, setScimGroups] = useState<any[]>([]);
  const [fidoCredentials, setFidoCredentials] = useState<any[]>([]);
  const [selectedMfaUser, setSelectedMfaUser] = useState<string>("usr-admin-ceo-01");
  const [newKeyName, setNewKeyName] = useState<string>("");
  const [mfaLoading, setMfaLoading] = useState<boolean>(false);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);

  // Risk evaluation form states
  const [riskUserId, setRiskUserId] = useState<string>("usr-admin-ceo-01");
  const [riskIp, setRiskIp] = useState<string>("13.228.14.88");
  const [riskUserAgent, setRiskUserAgent] = useState<string>("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Enterprise Browser");
  const [riskImpossibleTravel, setRiskImpossibleTravel] = useState<boolean>(false);
  const [riskResult, setRiskResult] = useState<any>(null);
  const [riskLoading, setRiskLoading] = useState<boolean>(false);

  // Zero trust enforcement form states
  const [ztUserId, setZtUserId] = useState<string>("usr-admin-ceo-01");
  const [ztIp, setZtIp] = useState<string>("13.228.14.88");
  const [ztUserAgent, setZtUserAgent] = useState<string>("Mozilla/5.0");
  const [ztAction, setZtAction] = useState<string>("EXECUTE_DECISION");
  const [ztResult, setZtResult] = useState<any>(null);
  const [ztLoading, setZtLoading] = useState<boolean>(false);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/identity/overview");
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load identity overview:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchScimGroups = async () => {
    try {
      const res = await fetch("/api/identity/scim/v2/Groups?tenantId=tenant-enterprise-001");
      const json = await res.json();
      if (json && json.Resources) {
        setScimGroups(json.Resources);
      }
    } catch (err) {
      console.error("Failed to fetch SCIM Groups:", err);
    }
  };

  const fetchFidoCredentials = async () => {
    try {
      setMfaLoading(true);
      const res = await fetch(`/api/identity/passwordless/credentials?tenantId=tenant-enterprise-001&userId=${selectedMfaUser}`);
      const json = await res.json();
      if (json.success) {
        setFidoCredentials(json.data);
      }
    } catch (err) {
      console.error("Failed to load FIDO2 credentials:", err);
    } finally {
      setMfaLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    if (activeTab === "mfa") {
      fetchFidoCredentials();
    }
  }, [selectedMfaUser, activeTab]);

  useEffect(() => {
    if (activeTab === "directory" || activeTab === "providers") {
      fetchScimGroups();
    }
  }, [activeTab]);

  const handleCreateUser = async () => {
    if (!newUserEmail || !newUserName) return;
    try {
      const res = await fetch("/api/identity/directory/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: "tenant-enterprise-001",
          email: newUserEmail,
          fullName: newUserName,
          role: newUserRole,
          type: newUserType,
          groups: ["Directory Active Users"]
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`User ${json.data.fullName} created in directory.`);
        setNewUserName("");
        setNewUserEmail("");
        fetchOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [pendingConfirmAction, setPendingConfirmAction] = useState<string | null>(null);

  const handleRevokeSession = async (sessionId: string) => {
    const confirmKey = `session:${sessionId}`;
    if (pendingConfirmAction !== confirmKey) {
      setPendingConfirmAction(confirmKey);
      setActionMessage(`Click terminate again to confirm revoking session "${sessionId}".`);
      setTimeout(() => setPendingConfirmAction((curr) => (curr === confirmKey ? null : curr)), 5000);
      return;
    }
    setPendingConfirmAction(null);

    try {
      const res = await fetch("/api/identity/sessions/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, tenantId: "tenant-enterprise-001" })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Session ${sessionId} forcibly revoked.`);
        fetchOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunCertification = async () => {
    try {
      const res = await fetch("/api/identity/certify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId: "tenant-enterprise-001" })
      });
      const json = await res.json();
      if (json.success) {
        setCertReport(json.data);
        setActionMessage(`Identity Certification Executed: ${json.data.overallResult}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerSync = async () => {
    try {
      setSyncLoading(true);
      const res = await fetch("/api/identity/directory/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: "tenant-enterprise-001",
          idpId: "idp-entra-global"
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Manual directory sync triggered successfully. Result Status: ${json.data.status}`);
        fetchOverview();
      } else {
        setActionMessage(`Sync failed: ${json.error?.message || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error(err);
      setActionMessage(`Sync error: ${err.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleEvaluateRisk = async () => {
    try {
      setRiskLoading(true);
      const res = await fetch("/api/identity/risk/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: riskUserId,
          tenantId: "tenant-enterprise-001",
          ipAddress: riskIp,
          userAgent: riskUserAgent,
          isImpossibleTravel: riskImpossibleTravel
        })
      });
      const json = await res.json();
      if (json.success) {
        setRiskResult(json.data);
        setActionMessage(`Risk evaluated. Level: ${json.data.riskLevel.toUpperCase()}`);
        fetchOverview();
      } else {
        setActionMessage(`Risk evaluation failed: ${json.error?.message || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error(err);
      setActionMessage(`Risk evaluation error: ${err.message}`);
    } finally {
      setRiskLoading(false);
    }
  };

  const handleEnforceZeroTrust = async () => {
    try {
      setZtLoading(true);
      const res = await fetch("/api/identity/zerotrust/enforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ztUserId,
          tenantId: "tenant-enterprise-001",
          ipAddress: ztIp,
          userAgent: ztUserAgent,
          action: ztAction
        })
      });
      const json = await res.json();
      if (json.success) {
        setZtResult(json.data);
        setActionMessage(`Zero Trust Rule Enforced. Decision: ${json.data.decision}`);
        fetchOverview();
      } else {
        setActionMessage(`Zero Trust enforcement failed: ${json.error?.message || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error(err);
      setActionMessage(`Zero Trust error: ${err.message}`);
    } finally {
      setZtLoading(false);
    }
  };

  const handleRegisterFido = async () => {
    if (!newKeyName) {
      alert("Please provide a name for the hardware key.");
      return;
    }
    try {
      setMfaLoading(true);
      // 1. Get challenge from server
      const chalRes = await fetch("/api/identity/passwordless/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedMfaUser,
          tenantId: "tenant-enterprise-001"
        })
      });
      const chalJson = await chalRes.json();
      if (!chalJson.success) {
        setActionMessage(`Failed to generate challenge: ${chalJson.error?.message}`);
        return;
      }
      const challenge = chalJson.data.challenge;

      // 2. Mock credential credentials registration payload (FIDO2 enroller)
      const credentialId = `cred-${Math.random().toString(36).substring(2, 12)}`;
      const publicKey = `fido2-pub-key-${Math.random().toString(36).substring(2, 16)}`;
      const origin = window.location.origin;

      // 3. Post registration payload to server
      const regRes = await fetch("/api/identity/passwordless/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: "tenant-enterprise-001",
          userId: selectedMfaUser,
          challenge,
          credentialId,
          publicKey,
          origin
        })
      });
      const regJson = await regRes.json();
      if (regJson.success) {
        setActionMessage(`FIDO2 Security Key "${newKeyName}" enrolled (simulasi — kredensial dibuat lokal, bukan kunci WebAuthn asli).`);
        setNewKeyName("");
        fetchFidoCredentials();
        fetchOverview();
      } else {
        setActionMessage(`Enrolment failed: ${regJson.error?.message}`);
      }
    } catch (err: any) {
      console.error(err);
      setActionMessage(`Enrolment error: ${err.message}`);
    } finally {
      setMfaLoading(false);
    }
  };

  const handleRevokeFido = async (credentialId: string) => {
    const confirmKey = `fido:${credentialId}`;
    if (pendingConfirmAction !== confirmKey) {
      setPendingConfirmAction(confirmKey);
      setActionMessage("Click revoke again within 5s to permanently remove this hardware credential.");
      setTimeout(() => setPendingConfirmAction((curr) => (curr === confirmKey ? null : curr)), 5000);
      return;
    }
    setPendingConfirmAction(null);

    try {
      setMfaLoading(true);
      const res = await fetch(`/api/identity/passwordless/credentials/${credentialId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: "tenant-enterprise-001",
          userId: selectedMfaUser
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Credential ${credentialId} has been revoked.`);
        fetchFidoCredentials();
        fetchOverview();
      } else {
        setActionMessage(`Revocation failed: ${json.error?.message}`);
      }
    } catch (err: any) {
      console.error(err);
      setActionMessage(`Revocation error: ${err.message}`);
    } finally {
      setMfaLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin mr-3 text-cyan-500" />
        <span>Loading Enterprise Identity Federation & Access Governance Platform...</span>
      </div>
    );
  }

  const { health, providers, users, sessions, policies, auditLogs } = data || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl text-cyan-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  Enterprise Identity Federation & Access Governance Platform
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                    Sprint C9.8
                  </span>
                </h1>
                <p className="text-sm text-slate-400">
                  Global Single Sign-On, Multi-Cloud Federation, SCIM 2.0 Provisioning & Zero Trust Policy Engine
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active Sessions: {sessions?.filter((s: any) => s.active).length ?? "—"}</span>
            </div>

            <button
              onClick={fetchOverview}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg transition-colors"
              title="Refresh Platform State"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Notification Banner */}
        {actionMessage && (
          <div className="mt-4 p-3 bg-cyan-950/60 border border-cyan-500/40 rounded-xl text-cyan-200 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 font-mono text-xs">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">×</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center overflow-x-auto space-x-1 mt-6 border-t border-slate-800/80 pt-4 text-sm font-medium">
          {[
            { id: "providers", label: "Identity Providers", icon: Key },
            { id: "directory", label: "Enterprise Directory", icon: Users },
            { id: "sessions", label: "Global Sessions", icon: Globe },
            { id: "risk", label: "Risk Engine", icon: Activity },
            { id: "governance", label: "Access Policies", icon: Sliders },
            { id: "mfa", label: "MFA & Passkeys", icon: Fingerprint },
            { id: "zerotrust", label: "Zero Trust", icon: Shield },
            { id: "certification", label: "Certification", icon: Award },
            { id: "health", label: "Platform Health", icon: Radio }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* IDENTITY PROVIDERS TAB */}
      {activeTab === "providers" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span>Federated Identity Providers & SAML/OIDC Connections</span>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded border border-cyan-500/20">
                SCIM 2.0 Enabled
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providers?.map((p: any) => (
                <div key={p.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white text-sm flex items-center gap-2">
                      <Key className="w-4 h-4 text-cyan-400" />
                      <span>{p.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {p.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-slate-400">
                    <div className="flex justify-between">
                      <span>Protocol:</span>
                      <span className="font-mono text-indigo-400">{p.protocol}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Client / Entity ID:</span>
                      <span className="font-mono text-slate-300 truncate max-w-[200px]">{p.clientOrEntityId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Synced Directory Users:</span>
                      <span className="font-bold text-emerald-400">{p.usersSyncedCount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SCIM & Directory Synchronization Hub */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>SCIM 2.0 & Directory Synchronization Hub</span>
            </h3>
            <p className="text-xs text-slate-400">
              Trigger continuous active directory synchronization pipelines with Okta, Microsoft Entra ID, or JumpCloud SCIM 2.0 endpoints.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono text-slate-400">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block">SCIM Users Schema URL</span>
                <span className="text-indigo-400">/api/identity/scim/v2/Users</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block">SCIM Groups Schema URL</span>
                <span className="text-indigo-400">/api/identity/scim/v2/Groups</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block">Last Directory Sync</span>
                <span className="text-emerald-400">SUCCESS ({new Date().toLocaleDateString()})</span>
              </div>
            </div>

            <div className="flex justify-between items-center bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
              <div className="text-xs text-slate-400">
                <span>Enterprise Identity Scope: </span>
                <span className="font-bold text-white">Global Directory Tenant (`tenant-enterprise-001`)</span>
              </div>
              <button
                onClick={handleTriggerSync}
                disabled={syncLoading}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {syncLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Trigger Manual Directory Sync</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ENTERPRISE DIRECTORY TAB */}
      {activeTab === "directory" && (
        <div className="space-y-6">
          {/* Add User Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-3">Provision Directory Identity</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Full Name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <input
                type="email"
                placeholder="Work Email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <input
                type="text"
                placeholder="Role / Title"
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <select
                value={newUserType}
                onChange={(e) => setNewUserType(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="human">Human User</option>
                <option value="ai_agent">Autonomous AI Agent</option>
                <option value="api_client">API Service Account</option>
              </select>
            </div>
            <div className="flex justify-end mt-3">
              <button
                onClick={handleCreateUser}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Provision Identity</span>
              </button>
            </div>
          </div>

          {/* Directory Users Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Enterprise Directory Registry</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Identity Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">MFA Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {users?.map((u: any) => (
                    <tr key={u.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-slate-400">{u.id}</td>
                      <td className="p-3 font-bold text-white">{u.fullName}</td>
                      <td className="p-3 font-mono text-xs text-indigo-300">{u.email}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-mono uppercase ${
                          u.type === 'ai_agent'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : u.type === 'api_client'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}>
                          {u.type}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-slate-300">{u.role}</td>
                      <td className="p-3 text-xs">
                        {u.mfaEnabled ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                            {u.mfaType?.toUpperCase()}
                          </span>
                        ) : (
                          <span className="text-slate-500">Disabled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Synced SCIM Directory Groups */}
          {scimGroups && scimGroups.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-cyan-400" />
                <span>SCIM 2.0 Directory Federated Groups</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scimGroups.map((g: any) => (
                  <div key={g.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-slate-200 text-sm">{g.displayName}</div>
                      <div className="text-xs text-slate-500 font-mono mt-1">SCIM-ID: {g.id}</div>
                    </div>
                    <div className="text-xs text-slate-400 font-mono px-3 py-1 bg-slate-900 rounded-lg border border-slate-800">
                      {g.members?.length || 0} Members
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SESSIONS TAB */}
      {activeTab === "sessions" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Global Active Identity Sessions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Session ID</th>
                    <th className="p-3">User ID</th>
                    <th className="p-3">IP Address</th>
                    <th className="p-3">Device Posture</th>
                    <th className="p-3">Risk Score</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {sessions?.map((s: any) => (
                    <tr key={s.sessionId} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-cyan-400">{s.sessionId}</td>
                      <td className="p-3 font-mono text-xs text-slate-300">{s.userId}</td>
                      <td className="p-3 font-mono text-xs text-slate-400">{s.ipAddress}</td>
                      <td className="p-3 text-xs">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                          {s.deviceTrustStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-xs text-emerald-400">{s.riskScore} / 100</td>
                      <td className="p-3 text-right">
                        {s.active ? (
                          <button
                            onClick={() => handleRevokeSession(s.sessionId)}
                            className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 rounded text-xs"
                          >
                            Revoke
                          </button>
                        ) : (
                          <span className="text-slate-500 text-xs">Revoked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RISK ENGINE TAB */}
      {activeTab === "risk" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Panel: Simulator Form */}
          <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Adaptive Risk Simulator</span>
            </h3>
            <p className="text-xs text-slate-400">
              Simulate anomalous corporate user login contexts to evaluate zero-trust risk tier decisions instantly.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target User Account</label>
                <select
                  value={riskUserId}
                  onChange={(e) => setRiskUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                >
                  {users?.map((u: any) => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Simulated IP Address</label>
                <input
                  type="text"
                  value={riskIp}
                  onChange={(e) => setRiskIp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Simulated User Agent</label>
                <input
                  type="text"
                  value={riskUserAgent}
                  onChange={(e) => setRiskUserAgent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="chkTravel"
                  checked={riskImpossibleTravel}
                  onChange={(e) => setRiskImpossibleTravel(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-0 w-4 h-4"
                />
                <label htmlFor="chkTravel" className="text-slate-300 select-none">
                  Simulate Impossible Travel Anomaly
                </label>
              </div>

              <button
                onClick={handleEvaluateRisk}
                disabled={riskLoading}
                className="w-full py-2.5 mt-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                {riskLoading ? "Evaluating Risk State..." : "Execute Risk Evaluation"}
              </button>
            </div>
          </div>

          {/* Right Panel: Simulation Output */}
          <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-4">Risk Evaluation Matrix Result</h3>
              {riskResult ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 text-xs block">CALCULATED RISK LEVEL</span>
                      <span className={`text-lg font-extrabold uppercase font-mono ${
                        riskResult.riskLevel === 'high' ? 'text-red-400' :
                        riskResult.riskLevel === 'medium' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {riskResult.riskLevel} Risk
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-500 text-xs block">RISK SCORE</span>
                      <span className="text-2xl font-black text-white font-mono">{riskResult.riskScore} / 100</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-slate-500">Security Trigger Profile</span>
                      <div className="text-slate-200">IP: {riskResult.ipAddress}</div>
                      <div className="text-slate-200">Device ID: {riskResult.userId}</div>
                    </div>

                    <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-slate-500">Trigger Anomalies</span>
                      <div className={riskResult.triggers?.length ? "text-amber-400" : "text-emerald-400"}>
                        {riskResult.triggers?.join(", ") || "No Anomalies Detected"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[160px] text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  <Activity className="w-8 h-8 text-slate-700 mb-2" />
                  <span className="text-xs">No active risk simulation executed yet.</span>
                </div>
              )}
            </div>

            <div className="mt-4 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Adaptive Security context uses geographical IP velocity checks and machine footprint telemetry to score risk patterns and automatically elevate MFA challenges.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ACCESS POLICIES & GOVERNANCE TAB */}
      {activeTab === "governance" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">RBAC / ABAC / PBAC Governance Policies</h3>
            <div className="space-y-3">
              {policies?.map((pol: any) => (
                <div key={pol.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{pol.name}</span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {pol.effect}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <div>Roles: <span className="text-cyan-400 font-mono">{pol.roles.join(", ")}</span></div>
                    <div>Resources: <span className="text-slate-200 font-mono">{pol.resources.join(", ")}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MFA & PASSKEYS TAB */}
      {activeTab === "mfa" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* User selector & FIDO registration */}
          <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span>Register Hardware Key</span>
            </h3>
            <p className="text-xs text-slate-400">
              Enroll a WebAuthn FIDO2 security key (simulasi — server ini belum memverifikasi attestation, jadi pendaftaran ditolak sampai verifikasi nyata tersedia; tidak ada kunci yang terdaftar di sini yang terverifikasi).
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Directory User Account</label>
                <select
                  value={selectedMfaUser}
                  onChange={(e) => setSelectedMfaUser(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                >
                  {users?.map((u: any) => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Key Label Name</label>
                <input
                  type="text"
                  placeholder="e.g. Primary YubiKey 5C"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <button
                onClick={handleRegisterFido}
                disabled={mfaLoading}
                className="w-full py-2.5 mt-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Enroll Security Key (Simulasi)</span>
              </button>
            </div>
          </div>

          {/* Credential Listing */}
          <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Registered FIDO2 / WebAuthn Credentials</h3>

            {mfaLoading ? (
              <div className="flex items-center justify-center py-12 text-slate-500 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mr-2 text-cyan-400" />
                <span>Syncing hardware credentials list...</span>
              </div>
            ) : fidoCredentials && fidoCredentials.length > 0 ? (
              <div className="space-y-3">
                {fidoCredentials.map((c: any) => (
                  <div key={c.credentialId} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-slate-200 flex items-center gap-1.5">
                        <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                        {/* SECURITY (W5, butir 9): every credential listed here was stored without real WebAuthn attestation verification, so none may be presented as a verified FIDO2 token. All are labelled (simulasi); previously only mock-pattern keys got the label and plausible-looking keys were shown as real tokens. */}
                        <span>FIDO2 Security Token (simulasi — belum terverifikasi)</span>
                      </div>
                      <div className="text-slate-400 font-mono text-[10px]">Credential ID: {c.credentialId}</div>
                      <div className="text-slate-500 font-mono text-[10px] truncate max-w-[300px]">Public Key: {c.publicKey}</div>
                    </div>

                    <button
                      onClick={() => handleRevokeFido(c.credentialId)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40 rounded-lg transition-all"
                      title="Revoke Credential"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                <Fingerprint className="w-8 h-8 text-slate-700 mb-2" />
                <span className="text-xs">No FIDO2 keys registered for the selected user account.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ZERO TRUST TAB */}
      {activeTab === "zerotrust" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Policy Enforcer Controller */}
          <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>Zero-Trust Enforcer</span>
            </h3>
            <p className="text-xs text-slate-400">
              Trigger continuous context evaluations. Apply real-time blockades or force device posture assertions dynamically.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Account Profile</label>
                <select
                  value={ztUserId}
                  onChange={(e) => setZtUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                >
                  {users?.map((u: any) => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Diagnostic IP Scope</label>
                <input
                  type="text"
                  value={ztIp}
                  onChange={(e) => setZtIp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Target Action Directive</label>
                <select
                  value={ztAction}
                  onChange={(e) => setZtAction(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none"
                >
                  <option value="EXECUTE_DECISION">EXECUTE CONTINUOUS DECISION</option>
                  <option value="MFA_CHALLENGE">FORCE STEP-UP MFA CHALLENGE</option>
                  <option value="BLOCK_ACCESS">BLOCK WORKSPACE ACCESS</option>
                  <option value="REVOKE_SESSIONS">REVOKE ACTIVE TOKEN SESSIONS</option>
                </select>
              </div>

              <button
                onClick={handleEnforceZeroTrust}
                disabled={ztLoading}
                className="w-full py-2.5 mt-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                {ztLoading ? "Evaluating Posture..." : "Evaluate Adaptive Enforce Rule"}
              </button>
            </div>
          </div>

          {/* Right Panel: Zero Trust Decisive Node Log */}
          <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Continuous Adaptive Decisive Node Output</h3>

            {ztResult ? (
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-slate-500 block mb-1">DECISIVE POLICY REACTION</span>
                    <span className={`text-base font-black ${
                      ztResult.decision === "DENY" ? "text-red-400" :
                      ztResult.decision === "CHALLENGE" ? "text-amber-400" : "text-emerald-400"
                    }`}>
                      {ztResult.decision}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block mb-1">risk-score</span>
                    <span className="text-lg font-bold text-white">{ztResult.riskScore}</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-slate-500">Continuous Evaluation Details</span>
                  <div className="text-slate-300 text-xs">{ztResult.details}</div>
                  <div className="text-slate-500 text-[10px] mt-2">Timestamp: {new Date(ztResult.timestamp).toISOString()}</div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                <Shield className="w-8 h-8 text-slate-700 mb-2" />
                <span className="text-xs">No continuous Adaptive Trust evaluations simulated yet.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CERTIFICATION TAB */}
      {activeTab === "certification" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Identity Platform Certification Audit</h3>
              <button
                onClick={handleRunCertification}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold"
              >
                Execute Identity Certification
              </button>
            </div>

            {certReport && (
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Platform Certification Result</span>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded font-bold text-xs">
                    {certReport.overallResult}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Identity Readiness:</span>
                    <div className="text-xl font-bold text-emerald-400 mt-1">{certReport.identityReadinessScore}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Zero Trust Score:</span>
                    <div className="text-xl font-bold text-cyan-400 mt-1">{certReport.zeroTrustScore}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Federation Score:</span>
                    <div className="text-xl font-bold text-indigo-400 mt-1">{certReport.federationScore}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Tenant Isolation Score:</span>
                    <div className="text-xl font-bold text-amber-400 mt-1">{certReport.tenantIsolationScore}%</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === "health" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Identity Engine Health Diagnostics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Zero Trust Engine</span>
                <span className="font-mono font-bold text-emerald-400">{health?.zeroTrustEngineHealth}</span>
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">SAML 2.0 Engine</span>
                <span className="font-mono font-bold text-emerald-400">{health?.samlEngineHealth}</span>
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">OIDC Engine</span>
                <span className="font-mono font-bold text-emerald-400">{health?.oidcEngineHealth}</span>
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">SCIM 2.0 Engine</span>
                <span className="font-mono font-bold text-emerald-400">{health?.scimEngineHealth}</span>
              </div>
            </div>
          </div>

          {/* SPRINT C9.8 Activity Auditing timeline */}
          {auditLogs && auditLogs.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                <span>Enterprise Identity Audit Trail & Continuous Timeline</span>
              </h3>

              <div className="space-y-3 font-mono text-[11px]">
                {auditLogs.map((log: any) => (
                  <div key={log.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-cyan-400 font-bold">{log.action}</span>
                        <span className="text-slate-500">|</span>
                        <span className="text-slate-300">User: {log.userId}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.decision === "ALLOW" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" :
                          log.decision === "DENY" ? "bg-red-500/10 text-red-400 border border-red-500/30" :
                          "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        }`}>
                          {log.decision}
                        </span>
                        <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <div className="text-slate-400 text-xs">{log.details}</div>
                    <div className="text-[10px] text-slate-600 flex justify-between">
                      <span>Tenant ID: {log.tenantId}</span>
                      <span>Evaluated Risk Score: {log.riskScore}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
