import React, { useState, useEffect } from "react";
import {
  Building2,
  Boxes,
  Users,
  Tv,
  HardDrive,
  BarChart3,
  Activity,
  Settings,
  Shield,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Copy,
  Archive,
  RotateCcw,
  Download,
  Upload,
  Cpu,
  KeyRound,
  Trash2,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sliders,
  DollarSign
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function WorkspaceDashboard() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [selectedWsId, setSelectedWsId] = useState<string>("ws-default-prod");
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "ORGANIZATION" | "MEMBERS" | "CHANNELS" | "STORAGE" | "QUOTAS" | "HEALTH" | "SETTINGS">("OVERVIEW");
  const [loading, setLoading] = useState<boolean>(true);

  // Detail States
  const [wsDetail, setWsDetail] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [storage, setStorage] = useState<any>(null);
  const [quotas, setQuotas] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);

  // New Entity Modal States
  const [showNewWsModal, setShowNewWsModal] = useState<boolean>(false);
  const [newWsName, setNewWsName] = useState<string>("");
  const [newMemberEmail, setNewMemberEmail] = useState<string>("");
  const [newChannelTitle, setNewChannelTitle] = useState<string>("");

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [wsRes, orgRes, healthRes] = await Promise.all([
        dedupedFetch("/api/workspaces"),
        dedupedFetch("/api/workspaces/organizations"),
        dedupedFetch(`/api/workspaces/health?workspaceId=${selectedWsId}`)
      ]);

      if (wsRes?.data) setWorkspaces(wsRes.data);
      if (orgRes?.data) setOrganizations(orgRes.data);
      if (healthRes?.data) setHealth(healthRes.data);

      // Fetch details for selected workspace
      const [mRes, cRes, sRes, qRes, cfgRes] = await Promise.all([
        dedupedFetch(`/api/workspaces/${selectedWsId}/members`),
        dedupedFetch(`/api/workspaces/${selectedWsId}/channels`),
        dedupedFetch(`/api/workspaces/${selectedWsId}/storage`),
        dedupedFetch(`/api/workspaces/${selectedWsId}/quotas`),
        dedupedFetch(`/api/workspaces/${selectedWsId}/config`)
      ]);

      if (mRes?.data) setMembers(mRes.data);
      if (cRes?.data) setChannels(cRes.data);
      if (sRes?.data) setStorage(sRes.data);
      if (qRes?.data) setQuotas(qRes.data);
      if (cfgRes?.data) setConfig(cfgRes.data);

      const foundWs = wsRes?.data?.find((w: any) => w.workspaceId === selectedWsId);
      if (foundWs) setWsDetail(foundWs);

    } catch (e) {
      console.error("[WORKSPACE_COCKPIT] Error fetching workspace data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedWsId]);

  const handleCreateWorkspace = async () => {
    if (!newWsName.trim()) return;
    try {
      await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: organizations[0]?.organizationId || "org-default-001",
          name: newWsName,
          ownerId: "user-iyusyusup_a_gmail_com",
          description: "Enterprise SaaS Isolated Tenant"
        })
      });
      setNewWsName("");
      setShowNewWsModal(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleInviteMember = async () => {
    if (!newMemberEmail.trim()) return;
    try {
      await fetch(`/api/workspaces/${selectedWsId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newMemberEmail, name: newMemberEmail.split("@")[0], role: "OPERATOR" })
      });
      setNewMemberEmail("");
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddChannel = async () => {
    if (!newChannelTitle.trim()) return;
    try {
      await fetch(`/api/workspaces/${selectedWsId}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeChannelId: `UC_${Date.now()}`,
          title: newChannelTitle,
          customUrl: `@${newChannelTitle.replace(/\s+/g, "")}`,
          subscriberCount: 1000
        })
      });
      setNewChannelTitle("");
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handlePurgeStorage = async () => {
    try {
      await fetch(`/api/workspaces/${selectedWsId}/storage/purge`, { method: "POST" });
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const currentWs = workspaces.find((w: any) => w.workspaceId === selectedWsId) || workspaces[0];

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                Sprint C7.1 — Enterprise Multi-Workspace Architecture
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                HEALTH: {health?.overallScore != null ? `${health.overallScore}%` : "—"} {health?.status ?? "—"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <Boxes className="w-6 h-6 text-purple-400" />
              Multi-Tenant Workspace Management Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Multi-organization isolation, multi-channel ownership, role-based member management, storage quotas & continuous tenant health.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Workspace Selector Dropdown */}
            <select
              value={selectedWsId}
              onChange={(e) => setSelectedWsId(e.target.value)}
              className="bg-slate-950 text-slate-100 text-xs font-mono font-bold px-3 py-2 rounded-xl border border-slate-700 outline-none focus:border-purple-500 transition cursor-pointer"
            >
              {workspaces.map((w: any) => (
                <option key={w.workspaceId} value={w.workspaceId}>
                  {w.name} ({w.workspaceId})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowNewWsModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-purple-500/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-white" />
              NEW WORKSPACE
            </button>
          </div>
        </div>
      </div>

      {/* Workspace Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Workspaces Provisioned</span>
            <Boxes className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {workspaces.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Active Tenant Isolation</span>
            <span className="text-emerald-400 font-bold">100% ISOLATED</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Workspace Members</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {members.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Role RBAC Enforced</span>
            <span className="text-cyan-400 font-bold">OWNER / OPERATOR</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>YouTube Channels Owned</span>
            <Tv className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {channels.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Primary Channel</span>
            <span className="text-amber-400 font-bold truncate max-w-[120px]">
              {channels.find((c: any) => c.isPrimary)?.title || "None"}
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Storage Utilization</span>
            <HardDrive className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {storage?.utilizationPercentage != null ? `${storage.utilizationPercentage}%` : "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Used / Limit</span>
            <span className="text-indigo-400 font-bold">{storage?.totalMbUsed ?? 0}MB / {storage?.totalMbQuota ?? 0}MB</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto font-mono text-xs">
        {[
          { id: "OVERVIEW", label: "OVERVIEW", icon: Layers },
          { id: "ORGANIZATION", label: `ORGANIZATION (${organizations.length})`, icon: Building2 },
          { id: "MEMBERS", label: `MEMBERS (${members.length})`, icon: Users },
          { id: "CHANNELS", label: `CHANNELS (${channels.length})`, icon: Tv },
          { id: "STORAGE", label: "STORAGE & ASSETS", icon: HardDrive },
          { id: "QUOTAS", label: "QUOTAS & FORECAST", icon: BarChart3 },
          { id: "HEALTH", label: `HEALTH (${health?.overallScore != null ? `${health.overallScore}%` : "—"})`, icon: Activity },
          { id: "SETTINGS", label: "CONFIG & POLICIES", icon: Settings }
        ].map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB PANELS */}

      {/* 1. OVERVIEW TAB */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Boxes className="w-4 h-4 text-purple-400" />
                Active Tenant Profile — {currentWs?.name} ({currentWs?.workspaceId})
              </span>
              <span className="px-2 py-0.5 text-xs font-mono font-bold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                STATUS: {currentWs?.status}
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">ORGANIZATION ID</div>
                <div className="text-white font-bold">{currentWs?.organizationId}</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">TIMEZONE & REGION</div>
                <div className="text-purple-400 font-bold">{currentWs?.timezone} ({currentWs?.region})</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">TENANT CREATED</div>
                <div className="text-slate-300 font-bold">{new Date(currentWs?.createdAt || Date.now()).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-3 text-xs font-mono">
              <a
                href={`/api/workspaces/${selectedWsId}/export`}
                download={`workspace-${selectedWsId}.json`}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 font-bold flex items-center gap-2 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                EXPORT TENANT SPEC (JSON)
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 2. ORGANIZATION TAB */}
      {activeTab === "ORGANIZATION" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-400" />
              Enterprise Organizations ({organizations.length})
            </span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {organizations.map((org: any) => (
              <div key={org.organizationId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <div className="font-bold text-white text-sm">{org.name}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">ID: {org.organizationId} | Slug: {org.slug}</div>
                  <div className="text-purple-400 text-[10px] mt-1">Owner: {org.ownerId}</div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 font-bold text-xs rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    PLAN: {org.billingProfile?.plan || "ENTERPRISE"}
                  </span>
                  <div className="text-emerald-400 text-[10px] mt-1">BILLING STATUS: {org.billingProfile?.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MEMBERS TAB */}
      {activeTab === "MEMBERS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Workspace Team Members ({members.length})
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="colleague@company.com"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                className="bg-slate-950 text-slate-100 text-xs px-3 py-1.5 rounded-lg border border-slate-700 outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleInviteMember}
                className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 text-xs font-bold rounded-lg border border-cyan-500/30 transition cursor-pointer"
              >
                INVITE MEMBER
              </button>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {members.map((m: any) => (
              <div key={m.memberId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">{m.name} ({m.email})</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">ID: {m.memberId} | User: {m.userId}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 font-bold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-[10px]">
                    ROLE: {m.role}
                  </span>
                  <span className="px-2 py-0.5 font-bold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px]">
                    {m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CHANNELS TAB */}
      {activeTab === "CHANNELS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Tv className="w-4 h-4 text-amber-400" />
              Connected YouTube Channels ({channels.length})
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Channel Title"
                value={newChannelTitle}
                onChange={(e) => setNewChannelTitle(e.target.value)}
                className="bg-slate-950 text-slate-100 text-xs px-3 py-1.5 rounded-lg border border-slate-700 outline-none focus:border-amber-500"
              />
              <button
                onClick={handleAddChannel}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs font-bold rounded-lg border border-amber-500/30 transition cursor-pointer"
              >
                CONNECT CHANNEL
              </button>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {channels.map((c: any) => (
              <div key={c.channelId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center">
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    {c.title}
                    {c.isPrimary && (
                      <span className="px-1.5 py-0.2 text-[9px] font-black rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        PRIMARY
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 text-[11px] mt-0.5">{c.customUrl} ({c.youtubeChannelId})</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-bold">{c.subscriberCount.toLocaleString()} Subs</div>
                  <span className="text-emerald-400 text-[10px]">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. STORAGE TAB */}
      {activeTab === "STORAGE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-indigo-400" />
              Workspace Media Storage Breakdown & Quota
            </h3>

            <button
              onClick={handlePurgeStorage}
              className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 text-xs font-bold rounded-lg border border-indigo-500/30 transition cursor-pointer"
            >
              PURGE TEMP CACHE
            </button>
          </div>

          {storage && (
            <div className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">VIDEO RENDERS</div>
                  <div className="font-bold text-indigo-400 mt-1">{storage.breakdown?.rendersMb} MB</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">MEDIA UPLOADS</div>
                  <div className="font-bold text-cyan-400 mt-1">{storage.breakdown?.uploadsMb} MB</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">KNOWLEDGE EMBEDDINGS</div>
                  <div className="font-bold text-purple-400 mt-1">{storage.breakdown?.knowledgeEmbeddingsMb} MB</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">BACKUPS</div>
                  <div className="font-bold text-emerald-400 mt-1">{storage.breakdown?.backupsMb} MB</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">TEMP CACHE</div>
                  <div className="font-bold text-amber-400 mt-1">{storage.breakdown?.temporaryCacheMb} MB</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">LOGS</div>
                  <div className="font-bold text-slate-300 mt-1">{storage.breakdown?.logsMb} MB</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. QUOTAS TAB */}
      {activeTab === "QUOTAS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            Workspace Metered Quotas & Forecast
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            {quotas?.forecasts?.map((f: any) => (
              <div key={f.metric} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{f.metric}</span>
                  <span className="px-2 py-0.5 font-bold text-[10px] rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    STATUS: {f.status}
                  </span>
                </div>
                <div className="text-slate-300">
                  Used: <strong>{f.used.toLocaleString()}</strong> / Limit: {f.limit.toLocaleString()}
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div className="bg-purple-500 h-full" style={{ width: `${Math.min(100, f.utilizationPct)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. HEALTH TAB */}
      {activeTab === "HEALTH" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Tenant Health Audit
            </span>
            <span className="text-emerald-400 font-mono font-bold">SCORE: {health?.overallScore}%</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
            {health?.subsystems && Object.entries(health.subsystems).map(([key, sub]: [string, any]) => (
              <div key={key} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase text-slate-200">{key}</span>
                  <span className="text-emerald-400 font-bold">{sub.score}%</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">{sub.details}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. SETTINGS TAB */}
      {activeTab === "SETTINGS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4 text-purple-400" />
            Workspace Configuration & Policy Bounds
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 text-[10px]">BRAND NAME</div>
              <div className="text-white font-bold">{config?.brandName}</div>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 text-[10px]">AI PROVIDER BINDING</div>
              <div className="text-purple-400 font-bold">{config?.aiProvider}</div>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 text-[10px]">RENDER ENGINE BINDING</div>
              <div className="text-cyan-400 font-bold">{config?.renderProvider}</div>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-slate-400 text-[10px]">RETENTION POLICY</div>
              <div className="text-emerald-400 font-bold">{config?.retentionDays} Days</div>
            </div>
          </div>
        </div>
      )}

      {/* NEW WORKSPACE MODAL */}
      {showNewWsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Boxes className="w-5 h-5 text-purple-400" />
              Provision New Workspace
            </h3>
            <p className="text-xs text-slate-400">
              Create an isolated SaaS tenant environment with dedicated storage, channels, and quota boundaries.
            </p>

            <input
              type="text"
              placeholder="Workspace Name (e.g. Media Production Asia)"
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 outline-none focus:border-purple-500 font-mono"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowNewWsModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleCreateWorkspace}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition cursor-pointer"
              >
                PROVISION TENANT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
