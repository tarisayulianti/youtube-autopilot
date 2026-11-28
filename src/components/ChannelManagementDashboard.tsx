import React, { useState, useEffect } from "react";
import {
  Tv,
  Radio,
  Sliders,
  BarChart3,
  Activity,
  Settings,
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
  Shield,
  Target,
  Brain,
  Video,
  Sparkles,
  TrendingUp,
  DollarSign,
  Share2,
  Lock,
  Globe,
  HardDrive,
  Trash2,
  Send
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function ChannelManagementDashboard() {
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string>("chan-master-001");
  const [loading, setLoading] = useState<boolean>(true);

  // Detail States
  const [channelDetail, setChannelDetail] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [publishing, setPublishing] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [providers, setProviders] = useState<any[]>([]);
  const [providerBindings, setProviderBindings] = useState<any[]>([]);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "PROVIDERS" | "PROFILE" | "PUBLISHING" | "ANALYTICS" | "HEALTH" | "SETTINGS">("OVERVIEW");

  // New Channel Modal
  const [showConnectModal, setShowConnectModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newHandle, setNewHandle] = useState<string>("");
  const [newNiche, setNewNiche] = useState<string>("AI & Automation");

  // Bind Provider Modal
  const [selectedProviderToBind, setSelectedProviderToBind] = useState<any>(null);
  const [bindConfig, setBindConfig] = useState<Record<string, string>>({});

  // Publishing Pipeline State
  const [publishingJobs, setPublishingJobs] = useState<any[]>([]);
  const [showNewJobModal, setShowNewJobModal] = useState<boolean>(false);
  const [newJobProvider, setNewJobProvider] = useState<string>("youtube");
  const [newJobContentType, setNewJobContentType] = useState<string>("VIDEO");
  const [newJobTitle, setNewJobTitle] = useState<string>("");
  const [newJobBody, setNewJobBody] = useState<string>("");
  const [newJobScheduledAt, setNewJobScheduledAt] = useState<string>("");
  const [submittingJob, setSubmittingJob] = useState<boolean>(false);

  // Scheduler Orchestrator State
  const [schedulerStatus, setSchedulerStatus] = useState<any>(null);

  // Batch 5 Analytics & Health States
  const [analyticsSummary, setAnalyticsSummary] = useState<any>(null);
  const [analyticsHistory, setAnalyticsHistory] = useState<any[]>([]);
  const [collectingAnalytics, setCollectingAnalytics] = useState<boolean>(false);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const listRes = await dedupedFetch("/api/channels");
      if (listRes?.data) {
        setChannels(listRes.data);
      }

      // Fetch specific details for selected channel
      const [pRes, aRes, pubRes, hRes, provRes, bindRes, jobsRes, schedRes, aSumRes, aHistRes] = await Promise.all([
        dedupedFetch(`/api/channels/${selectedChannelId}/profile`),
        dedupedFetch(`/api/channels/${selectedChannelId}/analytics`),
        dedupedFetch(`/api/channels/${selectedChannelId}/publishing`),
        dedupedFetch(`/api/channels/${selectedChannelId}/health`),
        dedupedFetch("/api/channels/providers"),
        dedupedFetch(`/api/channels/${selectedChannelId}/providers`),
        dedupedFetch(`/api/channels/${selectedChannelId}/publishing/jobs`),
        dedupedFetch(`/api/channels/${selectedChannelId}/scheduler/status`),
        dedupedFetch(`/api/channels/${selectedChannelId}/analytics/summary`),
        dedupedFetch(`/api/channels/${selectedChannelId}/analytics/history`)
      ]);

      if (pRes?.data) setProfile(pRes.data);
      if (aRes?.data) setAnalytics(aRes.data);
      if (pubRes?.data) setPublishing(pubRes.data);
      if (hRes?.data) setHealth(hRes.data);
      if (provRes?.data) setProviders(provRes.data);
      if (bindRes?.data) setProviderBindings(bindRes.data);
      if (jobsRes?.data) setPublishingJobs(jobsRes.data);
      if (schedRes?.data) setSchedulerStatus(schedRes.data);
      if (aSumRes?.data) setAnalyticsSummary(aSumRes.data);
      if (aHistRes?.data) setAnalyticsHistory(aHistRes.data);

      const found = listRes?.data?.find((c: any) => c.channelId === selectedChannelId);
      if (found) setChannelDetail(found);

    } catch (e) {
      console.error("[CHANNEL_COCKPIT] Error fetching channel data:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerAnalyticsCollection = async () => {
    setCollectingAnalytics(true);
    try {
      await fetch(`/api/channels/${selectedChannelId}/analytics/collect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      await fetchAllData();
    } catch (e) {
      console.error("[CHANNEL_COCKPIT] Analytics collection failed:", e);
    } finally {
      setCollectingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedChannelId]);

  const handleConnectChannel = async () => {
    if (!newTitle.trim()) return;
    try {
      await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: "ws-default-prod",
          youtubeChannelId: `UC_${Date.now()}`,
          title: newTitle,
          handle: newHandle || `@${newTitle.replace(/\s+/g, "")}`,
          owner: "user-iyusyusup_a_gmail_com",
          niche: newNiche
        })
      });
      setNewTitle("");
      setNewHandle("");
      setShowConnectModal(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDisconnectChannel = async (chanId: string) => {
    try {
      await fetch(`/api/channels/${chanId}/disconnect`, { method: "POST" });
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  // Edit States
  const [editingBrand, setEditingBrand] = useState<boolean>(false);
  const [brandForm, setBrandForm] = useState<any>({});

  const [editingAi, setEditingAi] = useState<boolean>(false);
  const [aiForm, setAiForm] = useState<any>({});

  const [editingPublishing, setEditingPublishing] = useState<boolean>(false);
  const [publishingForm, setPublishingForm] = useState<any>({});

  const [editingAnalytics, setEditingAnalytics] = useState<boolean>(false);
  const [analyticsForm, setAnalyticsForm] = useState<any>({});

  const handleSaveBrand = async () => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/brand`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(brandForm)
      });
      setEditingBrand(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveAi = async () => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/ai-binding`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiForm)
      });
      setEditingAi(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSavePublishing = async () => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/publishing`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(publishingForm)
      });
      setEditingPublishing(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveAnalytics = async () => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/analytics`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analyticsForm)
      });
      setEditingAnalytics(false);
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBindProvider = async () => {
    if (!selectedProviderToBind) return;
    try {
      await fetch(`/api/channels/${selectedChannelId}/providers/bind`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: selectedProviderToBind.providerId,
          config: bindConfig,
          status: "ACTIVE"
        })
      });
      setSelectedProviderToBind(null);
      setBindConfig({});
      fetchAllData();
    } catch (e) {
      console.error("[PROVIDER_BIND_ERROR]", e);
    }
  };

  const handleCreateJob = async () => {
    if (!newJobTitle.trim()) return;
    setSubmittingJob(true);
    try {
      const res = await fetch(`/api/channels/${selectedChannelId}/publishing/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: newJobProvider,
          contentType: newJobContentType,
          contentPayload: {
            title: newJobTitle,
            body: newJobBody
          },
          scheduledAt: newJobScheduledAt ? new Date(newJobScheduledAt).toISOString() : null
        })
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error || "Job creation failed");
      } else {
        setNewJobTitle("");
        setNewJobBody("");
        setNewJobScheduledAt("");
        setShowNewJobModal(false);
        fetchAllData();
      }
    } catch (e: any) {
      alert("Error submitting publishing job: " + e.message);
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/publishing/jobs/${jobId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled from dashboard" })
      });
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/publishing/jobs/${jobId}/retry`, {
        method: "POST"
      });
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleSchedulerPause = async () => {
    try {
      const isPaused = schedulerStatus?.isPaused;
      const endpoint = isPaused ? "resume" : "pause";
      await fetch(`/api/channels/${selectedChannelId}/scheduler/${endpoint}`, {
        method: "POST"
      });
      fetchAllData();
    } catch (e) {
      console.error("[SCHEDULER_TOGGLE_ERROR]", e);
    }
  };

  const handleTriggerSchedulerTick = async () => {
    try {
      await fetch("/api/channels/scheduler/tick", { method: "POST" });
      fetchAllData();
    } catch (e) {
      console.error("[SCHEDULER_TICK_ERROR]", e);
    }
  };

  const handleCheckProviderHealth = async (providerId: string) => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/providers/${providerId}/health`, {
        method: "POST"
      });
      fetchAllData();
    } catch (e) {
      console.error("[PROVIDER_HEALTH_ERROR]", e);
    }
  };

  const handleRemoveProviderBinding = async (providerId: string) => {
    try {
      await fetch(`/api/channels/${selectedChannelId}/providers/${providerId}`, {
        method: "DELETE"
      });
      fetchAllData();
    } catch (e) {
      console.error("[PROVIDER_REMOVE_ERROR]", e);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                Sprint C7.2 — Enterprise Multi-Channel Operating Platform
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                CHANNEL HEALTH: {health?.overallScore != null ? `${health.overallScore}%` : "—"} {health?.status ?? "—"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <Tv className="w-6 h-6 text-cyan-400" />
              Enterprise Multi-Channel Management Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Isolated multi-channel operating boundaries, independent AI provider profiles, customized publishing strategies, & automated analytics targets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Channel Selector Dropdown */}
            <select
              value={selectedChannelId}
              onChange={(e) => setSelectedChannelId(e.target.value)}
              className="bg-slate-950 text-slate-100 text-xs font-mono font-bold px-3 py-2 rounded-xl border border-slate-700 outline-none focus:border-cyan-500 transition cursor-pointer"
            >
              {channels.map((c: any) => (
                <option key={c.channelId} value={c.channelId}>
                  {c.title} ({c.handle})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowConnectModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-white" />
              CONNECT CHANNEL
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Connected Channels</span>
            <Tv className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {channels.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Workspace Context</span>
            <span className="text-cyan-400 font-bold">ws-default-prod</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Target Monthly Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            ${analytics?.monthlyRevenueTargetUsd?.toLocaleString() ?? "15,000"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>RPM Goal</span>
            <span className="text-emerald-400 font-bold">{analytics?.rpmTargetUsd != null ? `$${analytics.rpmTargetUsd}` : "—"}</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Target CTR / Retention</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {analytics?.ctrTargetPct != null ? `${analytics.ctrTargetPct}%` : "—"} / {analytics?.retentionTargetPct != null ? `${analytics.retentionTargetPct}%` : "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Shorts Ratio</span>
            <span className="text-amber-400 font-bold">{publishing?.shortsRatioPct != null ? `${publishing.shortsRatioPct}%` : "—"} Shorts</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Upload Cadence</span>
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {publishing?.uploadCadence ?? "DAILY"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Frequency</span>
            <span className="text-purple-400 font-bold">{analytics?.uploadFrequencyPerWeek ?? "—"} Uploads/Wk</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto font-mono text-xs">
        {[
          { id: "OVERVIEW", label: "CHANNEL OVERVIEW", icon: Tv },
          { id: "PROVIDERS", label: `SOCIAL CONNECTORS (${providerBindings.length})`, icon: Share2 },
          { id: "PROFILE", label: "BRAND & AI PROFILE", icon: Sparkles },
          { id: "PUBLISHING", label: "PUBLISHING STRATEGY", icon: Clock },
          { id: "ANALYTICS", label: "ANALYTICS & REVENUE", icon: TrendingUp },
          { id: "HEALTH", label: `HEALTH AUDIT (${health?.overallScore != null ? `${health.overallScore}%` : "—"})`, icon: Activity },
          { id: "SETTINGS", label: "CHANNEL SETTINGS", icon: Settings }
        ].map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-cyan-400" />
                Active Channel Profile — {channelDetail?.title || "Channel"} ({channelDetail?.handle})
              </span>
              <span className="px-2 py-0.5 text-xs font-mono font-bold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                STATUS: {channelDetail?.status}
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">YOUTUBE CHANNEL ID</div>
                <div className="text-white font-bold">{channelDetail?.youtubeChannelId}</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">NICHE & TIMEZONE</div>
                <div className="text-cyan-400 font-bold">{channelDetail?.niche} ({channelDetail?.timezone})</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">OWNER</div>
                <div className="text-slate-300 font-bold">{channelDetail?.owner}</div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-3 text-xs font-mono">
              <a
                href={`/api/channels/${selectedChannelId}/export`}
                download={`channel-${selectedChannelId}.json`}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 font-bold flex items-center gap-2 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                EXPORT CHANNEL SPEC (JSON)
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 1.5. PROVIDERS (BATCH 2) */}
      {activeTab === "PROVIDERS" && (
        <div className="space-y-6">
          {/* Active Bindings Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Share2 className="w-4 h-4 text-cyan-400" />
                Active Social Provider Connectors ({providerBindings.length})
              </h3>
            </div>

            {providerBindings.length === 0 ? (
              <div className="bg-slate-950/50 border border-dashed border-slate-800 rounded-xl p-8 text-center text-slate-400 font-mono text-xs">
                No social media provider connectors currently bound to this channel. Select a platform from the catalog below to configure and bind.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providerBindings.map((binding: any) => (
                  <div key={binding.bindingId} className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-white font-bold uppercase text-sm flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-cyan-400" />
                          {binding.providerId} Connector
                        </div>
                        <div className="text-slate-400 text-[11px] mt-0.5">
                          {binding.accountIdentity?.accountName || "Account Bound"} ({binding.accountIdentity?.handle || "no handle"})
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                        binding.health?.status === "HEALTHY"
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                      }`}>
                        {binding.health?.status || "UNKNOWN"}
                      </span>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 space-y-1 text-[11px]">
                      <div className="text-slate-400 flex justify-between">
                        <span>Status:</span>
                        <span className="text-white font-bold">{binding.status}</span>
                      </div>
                      <div className="text-slate-400 flex justify-between">
                        <span>Configured Keys:</span>
                        <span className="text-cyan-400">{Object.keys(binding.config || {}).join(", ") || "None"}</span>
                      </div>
                      <div className="text-slate-400 flex justify-between">
                        <span>Last Verified:</span>
                        <span className="text-slate-300">{binding.health?.lastChecked ? new Date(binding.health.lastChecked).toLocaleTimeString() : "N/A"}</span>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/60">
                      <button
                        onClick={() => handleCheckProviderHealth(binding.providerId)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg text-[11px] font-bold border border-slate-700 transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" /> HEALTH CHECK
                      </button>
                      <button
                        onClick={() => handleRemoveProviderBinding(binding.providerId)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-rose-900/40 text-rose-400 rounded-lg text-[11px] font-bold border border-slate-700 transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> REMOVE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Provider Catalog */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-400" />
              Available Social Platform Connector Registry
            </h3>

            {selectedProviderToBind && (
              <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 font-mono text-xs space-y-3">
                <div className="text-cyan-400 font-bold uppercase text-xs flex justify-between items-center">
                  <span>Configure {selectedProviderToBind.displayName} Connector</span>
                  <button
                    onClick={() => { setSelectedProviderToBind(null); setBindConfig({}); }}
                    className="text-slate-400 hover:text-white"
                  >
                    CANCEL
                  </button>
                </div>
                <div className="text-slate-400 text-[11px]">
                  {selectedProviderToBind.authSpec?.description}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedProviderToBind.authSpec?.requiredFields.map((field: string) => (
                    <div key={field} className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase">{field}</label>
                      <input
                        type={field.toLowerCase().includes("secret") || field.toLowerCase().includes("key") ? "password" : "text"}
                        placeholder={`Enter ${field}`}
                        value={bindConfig[field] || ""}
                        onChange={(e) => setBindConfig({ ...bindConfig, [field]: e.target.value })}
                        className="w-full bg-slate-900 text-white px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleBindProvider}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg cursor-pointer transition"
                >
                  SAVE & BIND CONNECTOR
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
              {providers.map((p: any) => {
                const isBound = providerBindings.some((b: any) => b.providerId === p.providerId);
                return (
                  <div key={p.providerId} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="font-bold text-white text-sm">{p.displayName}</div>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase">
                          {p.platformType}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px] leading-snug">
                        {p.description}
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {p.supportedCapabilities.slice(0, 4).map((cap: string) => (
                          <span key={cap} className="px-1.5 py-0.5 text-[9px] rounded bg-slate-900 text-slate-300 border border-slate-800">
                            {cap}
                          </span>
                        ))}
                        {p.supportedCapabilities.length > 4 && (
                          <span className="px-1.5 py-0.5 text-[9px] rounded bg-slate-900 text-slate-500 border border-slate-800">
                            +{p.supportedCapabilities.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedProviderToBind(p);
                        setBindConfig({});
                      }}
                      className={`w-full py-1.5 rounded-lg font-bold text-[11px] border transition cursor-pointer ${
                        isBound
                          ? "bg-slate-800 hover:bg-slate-700 text-cyan-400 border-slate-700"
                          : "bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border-cyan-500/40"
                      }`}
                    >
                      {isBound ? "RECONFIGURE BINDING" : "CONFIGURE & BIND"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. PROFILE */}
      {activeTab === "PROFILE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Brand Identity & Isolated AI Model Selections
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setBrandForm(profile?.brandIdentity || {});
                  setEditingBrand(!editingBrand);
                }}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
              >
                {editingBrand ? "CANCEL BRAND EDIT" : "EDIT BRAND IDENTITY"}
              </button>
              <button
                onClick={() => {
                  setAiForm(profile?.aiProviderSelection || {});
                  setEditingAi(!editingAi);
                }}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-purple-400 font-mono text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
              >
                {editingAi ? "CANCEL AI EDIT" : "EDIT AI BINDINGS"}
              </button>
            </div>
          </div>

          {editingBrand && (
            <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-3 font-mono text-xs">
              <div className="text-cyan-400 font-bold uppercase text-[11px]">Edit Brand Identity</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Brand Name"
                  value={brandForm.brandName || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, brandName: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Tagline"
                  value={brandForm.tagline || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Primary Color (#HEX)"
                  value={brandForm.primaryColor || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, primaryColor: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
              </div>
              <button
                onClick={handleSaveBrand}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg cursor-pointer"
              >
                SAVE BRAND IDENTITY
              </button>
            </div>
          )}

          {editingAi && (
            <div className="bg-slate-950 p-4 rounded-xl border border-purple-500/30 space-y-3 font-mono text-xs">
              <div className="text-purple-400 font-bold uppercase text-[11px]">Edit AI Model Bindings</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Text Model (e.g. Gemini 3.6 Flash)"
                  value={aiForm.textModel || ""}
                  onChange={(e) => setAiForm({ ...aiForm, textModel: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Image Model (e.g. Imagen 3.1 Neural)"
                  value={aiForm.imageModel || ""}
                  onChange={(e) => setAiForm({ ...aiForm, imageModel: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Voice Provider (e.g. ElevenLabs Neural TTS)"
                  value={aiForm.voiceProvider || ""}
                  onChange={(e) => setAiForm({ ...aiForm, voiceProvider: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
              </div>
              <button
                onClick={handleSaveAi}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg cursor-pointer"
              >
                SAVE AI BINDINGS
              </button>
            </div>
          )}

          {profile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">BRAND NAME & TAGLINE</div>
                <div className="text-white font-bold">{profile.brandIdentity?.brandName}</div>
                <div className="text-slate-400">{profile.brandIdentity?.tagline}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">AI MODEL BINDINGS</div>
                <div className="text-cyan-400 font-bold">Text: {profile.aiProviderSelection?.textModel}</div>
                <div className="text-purple-400 font-bold">Image: {profile.aiProviderSelection?.imageModel}</div>
                <div className="text-emerald-400 font-bold">Voice: {profile.aiProviderSelection?.voiceProvider}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">CONTENT STYLE & PACING</div>
                <div className="text-white font-bold">Tone: {profile.contentStyle?.tone}</div>
                <div className="text-amber-400 font-bold">Pacing: {profile.contentStyle?.pacing}</div>
                <div className="text-slate-400 text-[11px]">Audience: {profile.contentStyle?.targetAudience}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">RENDER DEFAULTS</div>
                <div className="text-white font-bold">Resolution: {profile.renderDefaults?.resolution} @ {profile.renderDefaults?.fps}fps</div>
                <div className="text-cyan-400 font-bold">Codec: {profile.renderDefaults?.codec}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. PUBLISHING */}
      {activeTab === "PUBLISHING" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Publishing Strategy & Scheduling Rules
            </h3>
            <button
              onClick={() => {
                setPublishingForm(publishing || {});
                setEditingPublishing(!editingPublishing);
              }}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-purple-400 font-mono text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
            >
              {editingPublishing ? "CANCEL EDIT" : "EDIT PUBLISHING STRATEGY"}
            </button>
          </div>

          {editingPublishing && (
            <div className="bg-slate-950 p-4 rounded-xl border border-purple-500/30 space-y-3 font-mono text-xs">
              <div className="text-purple-400 font-bold uppercase text-[11px]">Edit Publishing Strategy</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={publishingForm.uploadCadence || "DAILY"}
                  onChange={(e) => setPublishingForm({ ...publishingForm, uploadCadence: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                >
                  <option value="DAILY">DAILY</option>
                  <option value="BI_WEEKLY">BI_WEEKLY</option>
                  <option value="WEEKLY">WEEKLY</option>
                  <option value="CUSTOM">CUSTOM</option>
                </select>
                <select
                  value={publishingForm.defaultVisibility || "PUBLIC"}
                  onChange={(e) => setPublishingForm({ ...publishingForm, defaultVisibility: e.target.value })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                >
                  <option value="PUBLIC">PUBLIC</option>
                  <option value="UNLISTED">UNLISTED</option>
                  <option value="PRIVATE">PRIVATE</option>
                </select>
                <input
                  type="number"
                  placeholder="Shorts Ratio %"
                  value={publishingForm.shortsRatioPct ?? 50}
                  onChange={(e) => setPublishingForm({ ...publishingForm, shortsRatioPct: Number(e.target.value) })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
                <input
                  type="number"
                  placeholder="Long-Form Ratio %"
                  value={publishingForm.longFormRatioPct ?? 50}
                  onChange={(e) => setPublishingForm({ ...publishingForm, longFormRatioPct: Number(e.target.value) })}
                  className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                />
              </div>
              <button
                onClick={handleSavePublishing}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg cursor-pointer"
              >
                SAVE PUBLISHING STRATEGY
              </button>
            </div>
          )}

          {publishing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">UPLOAD CADENCE & VISIBILITY</div>
                <div className="text-white font-bold">Cadence: {publishing.uploadCadence}</div>
                <div className="text-emerald-400 font-bold">Visibility: {publishing.defaultVisibility}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">SHORTS VS LONG-FORM RATIO</div>
                <div className="text-amber-400 font-bold">Shorts: {publishing.shortsRatioPct}% / Long-Form: {publishing.longFormRatioPct}%</div>
                <div className="text-cyan-400">A/B Testing: {publishing.abTestingEnabled ? "ENABLED" : "DISABLED"}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 md:col-span-2">
                <div className="text-slate-400 text-[10px]">STRATEGY PROMPTS</div>
                <div className="text-slate-200">Thumbnail Strategy: {publishing.thumbnailStrategy}</div>
                <div className="text-slate-200">Title Strategy: {publishing.titleStrategy}</div>
                <div className="text-cyan-400">Hashtags: {publishing.hashtagStrategy?.join(" ")}</div>
              </div>
            </div>
          )}

          {/* Publishing Pipeline Jobs Section */}
          <div className="border-t border-slate-800 pt-6 space-y-4 font-mono">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  Multi-Channel EAOS v2 Publishing Queue & Pipeline
                </h4>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Preflight validation, deterministic scheduling, and isolated provider execution
                </p>
              </div>
              <div className="flex items-center gap-2">
                {schedulerStatus && (
                  <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px]">
                    <span className="text-slate-400">Scheduler:</span>
                    <span
                      className={`font-bold ${
                        schedulerStatus.isPaused ? "text-amber-400" : "text-emerald-400"
                      }`}
                    >
                      {schedulerStatus.isPaused ? "PAUSED" : "ACTIVE"}
                    </span>
                    <button
                      onClick={handleToggleSchedulerPause}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold rounded cursor-pointer"
                    >
                      {schedulerStatus.isPaused ? "RESUME" : "PAUSE"}
                    </button>
                    <button
                      onClick={handleTriggerSchedulerTick}
                      className="px-2 py-0.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800/50 text-cyan-300 text-[10px] font-bold rounded cursor-pointer"
                      title="Trigger immediate due-job scan"
                    >
                      TICK NOW
                    </button>
                  </div>
                )}
                <button
                  onClick={() => setShowNewJobModal(true)}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg transition cursor-pointer flex items-center gap-1.5"
                >
                  + NEW PUBLISHING JOB
                </button>
              </div>
            </div>

            {publishingJobs.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs">
                No active or historical publishing jobs found for this channel.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Title & Content</th>
                      <th className="py-2.5 px-3">Provider</th>
                      <th className="py-2.5 px-3">Attempts</th>
                      <th className="py-2.5 px-3">Scheduled / Published</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {publishingJobs.map((job: any) => {
                      const isError = job.currentStatus === "FAILED";
                      const isSuccess = job.currentStatus === "PUBLISHED";
                      const isPending = job.currentStatus === "QUEUED" || job.currentStatus === "VALIDATING" || job.currentStatus === "READY" || job.currentStatus === "SCHEDULED";
                      const isPublishing = job.currentStatus === "PUBLISHING" || job.currentStatus === "RETRYING";

                      return (
                        <tr key={job.jobId} className="hover:bg-slate-800/30 transition">
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                                isSuccess
                                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                  : isError
                                  ? "bg-red-500/20 text-red-400 border-red-500/30"
                                  : isPublishing
                                  ? "bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse"
                                  : "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                              }`}
                            >
                              {job.currentStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-white text-xs max-w-xs truncate">
                              {job.contentPayload?.title}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2">
                              <span>Type: {job.contentType}</span>
                              {job.providerResultMetadata?.publishedUrl && (
                                <a
                                  href={job.providerResultMetadata.publishedUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-cyan-400 hover:underline"
                                >
                                  View Live ↗
                                </a>
                              )}
                            </div>
                            {job.errorInfo?.message && (
                              <div className="text-[10px] text-red-400 bg-red-950/40 border border-red-800/40 rounded px-1.5 py-0.5 mt-1 max-w-sm truncate">
                                Error: {job.errorInfo.message}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 uppercase text-slate-300 font-bold text-[11px]">
                            {job.providerId}
                          </td>
                          <td className="py-3 px-3 text-slate-400 text-[11px]">
                            {job.attemptCount} / {job.maxAttempts}
                          </td>
                          <td className="py-3 px-3 text-[10px] text-slate-400">
                            {job.scheduledAt
                              ? `Sched: ${new Date(job.scheduledAt).toLocaleString()}`
                              : `Created: ${new Date(job.createdAt).toLocaleTimeString()}`}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex justify-end gap-1.5">
                              {(isError || job.currentStatus === "CANCELLED") && (
                                <button
                                  onClick={() => handleRetryJob(job.jobId)}
                                  className="px-2 py-1 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 text-[10px] font-bold rounded border border-amber-500/40 cursor-pointer"
                                >
                                  RETRY
                                </button>
                              )}
                              {(isPending || isPublishing) && (
                                <button
                                  onClick={() => handleCancelJob(job.jobId)}
                                  className="px-2 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-[10px] font-bold rounded border border-red-500/40 cursor-pointer"
                                >
                                  CANCEL
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. ANALYTICS */}
      {activeTab === "ANALYTICS" && (
        <div className="space-y-6">
          {/* Top Actions Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Multi-Channel Analytics & Intelligence
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Normalized telemetry snapshots, provider aggregations, & publishing performance metrics.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTriggerAnalyticsCollection}
                  disabled={collectingAnalytics}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-mono text-xs font-bold rounded-lg border border-cyan-500/30 transition cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${collectingAnalytics ? "animate-spin" : ""}`} />
                  {collectingAnalytics ? "COLLECTING..." : "COLLECT SNAPSHOT"}
                </button>

                <button
                  onClick={() => {
                    setAnalyticsForm(analytics || {});
                    setEditingAnalytics(!editingAnalytics);
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-mono text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
                >
                  {editingAnalytics ? "CANCEL EDIT" : "EDIT TARGETS"}
                </button>
              </div>
            </div>

            {editingAnalytics && (
              <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-3 font-mono text-xs">
                <div className="text-emerald-400 font-bold uppercase text-[11px]">Edit Analytics Targets</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="number"
                    placeholder="CTR Target %"
                    value={analyticsForm.ctrTargetPct ?? 8.5}
                    onChange={(e) => setAnalyticsForm({ ...analyticsForm, ctrTargetPct: Number(e.target.value) })}
                    className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                  />
                  <input
                    type="number"
                    placeholder="Retention Target %"
                    value={analyticsForm.retentionTargetPct ?? 58}
                    onChange={(e) => setAnalyticsForm({ ...analyticsForm, retentionTargetPct: Number(e.target.value) })}
                    className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                  />
                  <input
                    type="number"
                    placeholder="RPM Target USD"
                    value={analyticsForm.rpmTargetUsd ?? 12.5}
                    onChange={(e) => setAnalyticsForm({ ...analyticsForm, rpmTargetUsd: Number(e.target.value) })}
                    className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-700"
                  />
                </div>
                <button
                  onClick={handleSaveAnalytics}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                >
                  SAVE ANALYTICS TARGETS
                </button>
              </div>
            )}

            {/* Performance Intelligence Dashboard */}
            {analyticsSummary && (
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider">
                  Latest Telemetry & Publishing Performance
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-slate-400 text-[10px]">TOTAL VIEWS</div>
                    <div className="text-xl font-black text-emerald-400">
                      {analyticsSummary.latestSnapshot?.metrics?.views != null 
                        ? analyticsSummary.latestSnapshot.metrics.views.toLocaleString() 
                        : (analyticsSummary.daily?.metrics?.views != null ? analyticsSummary.daily.metrics.views.toLocaleString() : "N/A")}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-slate-400 text-[10px]">TOTAL ENGAGEMENT</div>
                    <div className="text-xl font-black text-cyan-400">
                      {analyticsSummary.latestSnapshot?.metrics?.engagement != null 
                        ? analyticsSummary.latestSnapshot.metrics.engagement.toLocaleString() 
                        : (analyticsSummary.daily?.metrics?.engagement != null ? analyticsSummary.daily.metrics.engagement.toLocaleString() : "N/A")}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-slate-400 text-[10px]">PUB SUCCESS RATE</div>
                    <div className="text-xl font-black text-amber-400">
                      {analyticsSummary.publishingPerformance?.successRatePct ?? 0}%
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-slate-400 text-[10px]">PUB JOBS (RETRIES)</div>
                    <div className="text-xl font-black text-purple-400">
                      {analyticsSummary.publishingPerformance?.totalJobs ?? 0} ({analyticsSummary.publishingPerformance?.retryCount ?? 0})
                    </div>
                  </div>
                </div>

                {/* Aggregation Windows Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs pt-2">
                  <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase">
                      <span>DAILY AGGREGATE (24H)</span>
                      <span className="text-cyan-400">{analyticsSummary.daily?.snapshotCount ?? 0} Snapshots</span>
                    </div>
                    <div className="space-y-1 text-slate-200 text-[11px]">
                      <div className="flex justify-between"><span>Views:</span> <span className="font-bold">{analyticsSummary.daily?.metrics?.views != null ? analyticsSummary.daily.metrics.views.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Likes:</span> <span className="font-bold">{analyticsSummary.daily?.metrics?.likes != null ? analyticsSummary.daily.metrics.likes.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Engagement:</span> <span className="font-bold">{analyticsSummary.daily?.metrics?.engagement != null ? analyticsSummary.daily.metrics.engagement.toLocaleString() : "N/A"}</span></div>
                    </div>
                  </div>

                  <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase">
                      <span>WEEKLY AGGREGATE (7D)</span>
                      <span className="text-cyan-400">{analyticsSummary.weekly?.snapshotCount ?? 0} Snapshots</span>
                    </div>
                    <div className="space-y-1 text-slate-200 text-[11px]">
                      <div className="flex justify-between"><span>Views:</span> <span className="font-bold">{analyticsSummary.weekly?.metrics?.views != null ? analyticsSummary.weekly.metrics.views.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Likes:</span> <span className="font-bold">{analyticsSummary.weekly?.metrics?.likes != null ? analyticsSummary.weekly.metrics.likes.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Engagement:</span> <span className="font-bold">{analyticsSummary.weekly?.metrics?.engagement != null ? analyticsSummary.weekly.metrics.engagement.toLocaleString() : "N/A"}</span></div>
                    </div>
                  </div>

                  <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase">
                      <span>MONTHLY AGGREGATE (30D)</span>
                      <span className="text-cyan-400">{analyticsSummary.monthly?.snapshotCount ?? 0} Snapshots</span>
                    </div>
                    <div className="space-y-1 text-slate-200 text-[11px]">
                      <div className="flex justify-between"><span>Views:</span> <span className="font-bold">{analyticsSummary.monthly?.metrics?.views != null ? analyticsSummary.monthly.metrics.views.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Likes:</span> <span className="font-bold">{analyticsSummary.monthly?.metrics?.likes != null ? analyticsSummary.monthly.metrics.likes.toLocaleString() : "N/A"}</span></div>
                      <div className="flex justify-between"><span>Engagement:</span> <span className="font-bold">{analyticsSummary.monthly?.metrics?.engagement != null ? analyticsSummary.monthly.metrics.engagement.toLocaleString() : "N/A"}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Historical Telemetry Log Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
              <span>Historical Telemetry Snapshots Ledger</span>
              <span className="text-slate-400 font-normal">{analyticsHistory.length} Recorded Snapshots</span>
            </h4>

            {analyticsHistory.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-xs">
                No analytics snapshots collected yet. Click "COLLECT SNAPSHOT" above to fetch telemetry.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-3">Snapshot ID</th>
                      <th className="py-2 px-3">Provider</th>
                      <th className="py-2 px-3">Timestamp</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Views</th>
                      <th className="py-2 px-3">Likes</th>
                      <th className="py-2 px-3">Pub Success</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {analyticsHistory.map((snap: any) => (
                      <tr key={snap.snapshotId} className="hover:bg-slate-800/30 transition text-[11px]">
                        <td className="py-2.5 px-3 text-cyan-400 font-bold max-w-xs truncate">{snap.snapshotId}</td>
                        <td className="py-2.5 px-3 uppercase text-slate-300 font-bold">{snap.providerId}</td>
                        <td className="py-2.5 px-3 text-slate-400 text-[10px]">{new Date(snap.timestamp).toLocaleString()}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                            snap.collectionStatus === "SUCCESS"
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : snap.collectionStatus === "PARTIAL"
                              ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              : "bg-red-500/20 text-red-400 border-red-500/30"
                          }`}>
                            {snap.collectionStatus}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-200 font-bold">{snap.metrics?.views != null ? snap.metrics.views.toLocaleString() : "—"}</td>
                        <td className="py-2.5 px-3 text-slate-200">{snap.metrics?.likes != null ? snap.metrics.likes.toLocaleString() : "—"}</td>
                        <td className="py-2.5 px-3 text-slate-200">{snap.metrics?.publishingSuccess != null ? snap.metrics.publishingSuccess : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. HEALTH AUDIT */}
      {activeTab === "HEALTH" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Channel Health Audit & Provider Monitoring
            </h3>
            <div className="flex items-center gap-3">
              {health?.status && (
                <span className={`px-2.5 py-1 text-xs font-black rounded-lg uppercase border font-mono ${
                  health.status === "HEALTHY"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : health.status === "DEGRADED"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                    : health.status === "UNCONFIGURED"
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                    : health.status === "UNAVAILABLE"
                    ? "bg-red-500/20 text-red-400 border-red-500/30"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}>
                  STATUS: {health.status}
                </span>
              )}
              <span className="text-emerald-400 font-mono font-bold text-sm">SCORE: {health?.overallScore}%</span>
            </div>
          </div>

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

      {/* NEW CHANNEL MODAL */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Tv className="w-5 h-5 text-cyan-400" />
              Connect YouTube Channel
            </h3>
            <p className="text-xs text-slate-400">
              Bind a new YouTube channel into the active workspace with dedicated AI and publishing profiles.
            </p>

            <input
              type="text"
              placeholder="Channel Title (e.g. Cyber Tech Daily)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 outline-none focus:border-cyan-500 font-mono"
            />

            <input
              type="text"
              placeholder="Channel Handle (e.g. @CyberTechDaily)"
              value={newHandle}
              onChange={(e) => setNewHandle(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 outline-none focus:border-cyan-500 font-mono"
            />

            <input
              type="text"
              placeholder="Niche (e.g. Cyber Security & AI)"
              value={newNiche}
              onChange={(e) => setNewNiche(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 outline-none focus:border-cyan-500 font-mono"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConnectModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleConnectChannel}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black rounded-xl transition cursor-pointer"
              >
                CONNECT CHANNEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Publishing Job Modal */}
      {showNewJobModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 w-full max-w-lg space-y-4 font-mono shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                Submit New Publishing Job
              </h3>
              <button
                onClick={() => setShowNewJobModal(false)}
                className="text-slate-400 hover:text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 text-[10px] block mb-1">TARGET PROVIDER</label>
                <select
                  value={newJobProvider}
                  onChange={(e) => setNewJobProvider(e.target.value)}
                  className="w-full bg-slate-950 text-white px-3 py-2 rounded-xl border border-slate-700 outline-none"
                >
                  {providerBindings.map((b: any) => (
                    <option key={b.providerId} value={b.providerId}>
                      {b.providerId.toUpperCase()} ({b.accountIdentity?.handle || b.accountIdentity?.accountName})
                    </option>
                  ))}
                  {providerBindings.length === 0 && (
                    <option value="youtube">YOUTUBE (Default)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[10px] block mb-1">CONTENT TYPE</label>
                <select
                  value={newJobContentType}
                  onChange={(e) => setNewJobContentType(e.target.value)}
                  className="w-full bg-slate-950 text-white px-3 py-2 rounded-xl border border-slate-700 outline-none"
                >
                  <option value="VIDEO">VIDEO (Long-Form)</option>
                  <option value="SHORT_VIDEO">SHORT_VIDEO (Shorts/Reels/TikTok)</option>
                  <option value="IMAGE">IMAGE (Visual Post)</option>
                  <option value="TEXT">TEXT (Thread / Post)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[10px] block mb-1">TITLE / HEADLINE</label>
                <input
                  type="text"
                  placeholder="e.g. EAOS v2 Multi-Channel Architecture Overview"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  className="w-full bg-slate-950 text-white px-3 py-2 rounded-xl border border-slate-700 outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10px] block mb-1">BODY / CAPTION / DESCRIPTION (OPTIONAL)</label>
                <textarea
                  placeholder="Content body or hashtags..."
                  rows={3}
                  value={newJobBody}
                  onChange={(e) => setNewJobBody(e.target.value)}
                  className="w-full bg-slate-950 text-white px-3 py-2 rounded-xl border border-slate-700 outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10px] block mb-1">SCHEDULE PUBLISH TIME (OPTIONAL - LEAVE BLANK FOR IMMEDIATE)</label>
                <input
                  type="datetime-local"
                  value={newJobScheduledAt}
                  onChange={(e) => setNewJobScheduledAt(e.target.value)}
                  className="w-full bg-slate-950 text-white px-3 py-2 rounded-xl border border-slate-700 outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowNewJobModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleCreateJob}
                disabled={submittingJob || !newJobTitle.trim()}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-black rounded-xl transition cursor-pointer"
              >
                {submittingJob ? "SUBMITTING..." : "SUBMIT JOB"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
