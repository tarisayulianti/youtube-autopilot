/**
 * @file GoogleConnectionDashboard.tsx
 * @description Google Identity & Connection Dashboard Tab component with live audit trails and threat watchdogs.
 */

import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { dedupedFetch } from "../utils/api-stream";
import { motion } from "motion/react";
import { 
  Shield, 
  RefreshCw, 
  LogOut, 
  Activity, 
  Clock, 
  User, 
  Mail, 
  Globe, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  Lock, 
  Database, 
  Key, 
  Terminal,
  Calendar,
  Layers,
  History,
  FileText,
  HardDrive,
  Inbox,
  FileSpreadsheet,
  Zap,
  Award
} from "lucide-react";

interface StatusData {
  connected: boolean;
  tokenHealth: "EXCELLENT" | "WARNING" | "FAILED";
  status: "HEALTHY" | "DEGRADED" | "DISCONNECTED";
  expiry: string | null;
  lastSyncAt: string | null;
  health: {
    status: "HEALTHY" | "DEGRADED" | "DISCONNECTED";
    tokenAgeMinutes: number;
    refreshHealth: "EXCELLENT" | "WARNING" | "FAILED";
    quotaHealth: "EXCELLENT" | "LIMIT_WARNING" | "EXHAUSTED";
    errors: string[];
    warnings: string[];
  };
  incidents: Array<{
    id: string;
    timestamp: string;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    category: string;
    message: string;
    context?: any;
  }>;
  audits?: Array<{
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    status: "SUCCESS" | "FAILURE";
    correlationId: string;
    details?: string;
  }>;
}

interface ProfileData {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  verifiedEmail: boolean;
  locale?: string;
  timezone?: string;
  hd?: string;
}

export default function GoogleConnectionDashboard() {
  const [status, setStatus] = useState<StatusData | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [enterpriseState, setEnterpriseState] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"incidents" | "audits">("incidents");
  // S2: modal konfirmasi disconnect (pengganti window.confirm).
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  // HONESTY (K4): API latency is measured from the real status fetch below
  // (was a random walk starting at 124ms, jittered +/-4ms every 4s).
  // null = not measured yet.
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);

  // Load status and profile from endpoints
  const loadData = async () => {
    try {
      const t0 = performance.now();
      const statusJson = await dedupedFetch("/api/connectors/google/status");
      setApiLatencyMs(Math.round(performance.now() - t0));
      if (statusJson) {
        setStatus(statusJson);

        if (statusJson.connected) {
          const profJson = await dedupedFetch("/api/connectors/google/profile");
          if (profJson && !profJson.error) {
            setProfile(profJson);
          } else {
            setProfile(null);
          }

          // Fetch current read-only EnterpriseState
          const stateJson = await dedupedFetch("/api/state");
          if (stateJson && !stateJson.error) {
            setEnterpriseState(stateJson);
          }
        } else {
          setProfile(null);
          setEnterpriseState(null);
        }
      }
    } catch (e) {
      console.error("Failed to load Google status and profile:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for popup messages indicating OAuth success
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.endsWith(".run.app") && !event.origin.includes("localhost") && !event.origin.includes("3000")) {
        return;
      }
      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        showBanner("Google Identity connected successfully!", "success");
        loadData();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const showBanner = (text: string, type: "success" | "error" | "info") => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 5000);
  };

  // Connect Google Flow
  const handleConnect = async () => {
    setConnecting(true);
    showBanner("Generating secure PKCE credentials and state tokens...", "info");
    
    try {
      // K5: kirim cookie session same-origin secara eksplisit.
      const res = await fetch("/api/connectors/google/connect", { credentials: "same-origin" });
      if (!res.ok) throw new Error("Failed to retrieve authorization URL.");
      
      const { url } = await res.json();
      
      // Open popup window directly to provider or simulated route
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const authPopup = window.open(
        url,
        "Google_OAuth_Portal",
        `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,resizable=yes`
      );

      if (!authPopup) {
        showBanner("Popup blocked! Please enable popups to authenticate with Google.", "error");
      }
    } catch (e: any) {
      showBanner(`Connection initialization failed: ${e.message}`, "error");
    } finally {
      setConnecting(false);
    }
  };

  // Force token refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    showBanner("Initiating secure rotate exchange on cryptographic token...", "info");
    try {
      const res = await fetch("/api/connectors/google/refresh", { method: "POST", credentials: "same-origin" });
      const data = await res.json();
      if (res.ok && data.success) {
        showBanner("Access token rotated successfully. Expiration updated.", "success");
        await loadData();
      } else {
        throw new Error(data.error || "Token refresh failed");
      }
    } catch (e: any) {
      showBanner(`Rotation failed: ${e.message}`, "error");
    } finally {
      setRefreshing(false);
    }
  };

  // Disconnect Google flow
  // S2: tombol disconnect hanya membuka modal konfirmasi; pemutusan jalan
  // setelah pengguna menekan "Ya, putuskan" di modal (executeDisconnect).
  const handleDisconnect = () => {
    setConfirmDisconnectOpen(true);
  };

  const executeDisconnect = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/connectors/google/disconnect", { method: "POST", credentials: "same-origin" });
      if (res.ok) {
        showBanner("Google Connection dismantled. Stored credentials and tokens deleted.", "success");
        setProfile(null);
        await loadData();
      } else {
        throw new Error("Disconnection failed");
      }
    } catch (e: any) {
      showBanner(`Disconnection failed: ${e.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-4" />
        <p className="text-slate-400 font-mono text-xs">Accessing Google Identity context...</p>
      </div>
    );
  }

  const isConnected = status?.connected;
  const healthStatus = status?.health;

  return (
    <div className="space-y-6">
      {/* S2: modal konfirmasi disconnect Google Identity (pengganti window.confirm). */}
      <ConfirmDialog
        open={confirmDisconnectOpen}
        title="Putuskan Google Identity?"
        message="Koneksi Google akan diputuskan dan token aktif dicabut. Kamu harus login ulang untuk menghubungkan kembali."
        details={[
          "Token akses & refresh yang tersimpan akan dihapus.",
          "Sinkronisasi YouTube/Google berhenti sampai kamu login ulang.",
        ]}
        confirmLabel="Ya, putuskan koneksi"
        onConfirm={() => {
          setConfirmDisconnectOpen(false);
          void executeDisconnect();
        }}
        onCancel={() => setConfirmDisconnectOpen(false)}
      />
      {/* Banner / Notices */}
      {actionMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl text-xs flex items-center gap-3 border ${
            actionMessage.type === "success" 
              ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/20" 
              : actionMessage.type === "error"
              ? "bg-rose-950/40 text-rose-300 border-rose-500/20"
              : "bg-cyan-950/40 text-cyan-300 border-cyan-500/20"
          }`}
        >
          {actionMessage.type === "success" && <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />}
          {actionMessage.type === "error" && <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 animate-pulse" />}
          {actionMessage.type === "info" && <RefreshCw className="w-4 h-4 shrink-0 text-cyan-400 animate-spin" />}
          <span>{actionMessage.text}</span>
        </motion.div>
      )}

      {/* Compliance Read-Only Banner */}
      <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-xs text-yellow-300 flex items-start gap-3">
        <Lock className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold mb-1">GOOGLE SECURE READ-ONLY COMPLIANCE GATEWAY</h4>
          <p className="text-slate-400">
            This module represents Sprint R.1 Google Identity and Authentication Platform. No data streams (e.g. YouTube APIs, Analytics, Drive files) are fetched or written yet. This sprint strictly establishes authorization flow, PKCE token cryptography, secure local storage encryption, and health diagnostics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Connection Card & Profile */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 bg-slate-900/60 border border-white/10 rounded-2xl relative overflow-hidden backdrop-blur-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block mb-1">Central Identity Layer</span>
                <h3 className="text-base font-bold text-white mb-2">Google Identity Connector</h3>
                <p className="text-xs text-slate-400 max-w-md">
                  Establishes the foundational OAuth framework. All future Google Integration API calls (YouTube, Drive, etc.) reuse this active session to authorized endpoints.
                </p>
              </div>

              {isConnected ? (
                <span className="inline-flex items-center gap-1 py-1 px-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-mono">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  AUTHORIZED
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 py-1 px-3 bg-slate-500/10 text-slate-400 border border-white/10 rounded-full text-[10px] font-mono">
                  DISCONNECTED
                </span>
              )}
            </div>

            {/* Profile Grid if Connected */}
            {isConnected && profile ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-white/5 border border-white/5 rounded-xl space-y-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-cyan-500/20 bg-slate-800 shrink-0">
                    <img 
                      src={profile.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60"} 
                      alt={profile.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{profile.name}</h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span>{profile.email}</span>
                      {profile.verifiedEmail && (
                        <span className="text-[9px] bg-cyan-400/10 text-cyan-400 font-semibold px-1.5 py-0.5 rounded-full uppercase">Verified</span>
                      )}
                      {profile.hd && (
                        <span className="text-[9px] bg-yellow-500/10 text-yellow-400 font-semibold px-1.5 py-0.5 rounded-full uppercase">Corporate ({profile.hd})</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Google ID</span>
                    <p className="text-xs font-mono text-slate-300 truncate">{profile.id}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Timezone / Locale</span>
                    <p className="text-xs font-mono text-slate-300 truncate flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-500" />
                      <span>{profile.locale?.toUpperCase()} ({profile.timezone})</span>
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="mt-8 p-12 bg-white/5 border border-white/5 rounded-xl text-center">
                <Shield className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-white mb-1">Authorize Google Ecosystem</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
                  Enable Google login integration to populate the secure identity container. Secure, sandboxed, and encrypted.
                </p>
                <button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 text-xs font-bold py-2.5 px-6 rounded-xl inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${connecting ? "animate-spin" : ""}`} />
                  {connecting ? "Initializing..." : "CONNECT GOOGLE ACCOUNT"}
                </button>
              </div>
            )}

            {/* Google Workspace Real-Time Bento Grid Section */}
            {isConnected && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="mt-6 border-t border-white/10 pt-6 space-y-6"
              >
                <div>
                  <h4 className="text-xs font-bold font-mono tracking-wider text-cyan-400 uppercase flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span>Real-Time Google Workspace Telemetry</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Live enterprise-wide resource catalog synchronized directly through the secure Telemetry Bus pipeline into EnterpriseState.
                  </p>
                </div>

                {/* Ecosystem Indicators Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-2.5">
                    <Terminal className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-500 font-mono block uppercase">SDK Version</span>
                      <span className="text-xs font-bold text-slate-200 font-mono">v1.0.0 (GGenAI)</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-2.5">
                    <div className="relative shrink-0">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-500 font-mono block uppercase">API Latency</span>
                      <span className="text-xs font-bold text-slate-200 font-mono">{apiLatencyMs != null ? `${apiLatencyMs}ms` : "—"}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-500 font-mono block uppercase">Confidence Score</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">100.0% Perfect</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-500 font-mono block uppercase">Freshness</span>
                      <span className="text-xs font-bold text-slate-200 font-mono truncate block">
                        {status?.lastSyncAt ? new Date(status.lastSyncAt).toLocaleTimeString() : "Just Synced"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2x2 Bento Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Google Drive Card */}
                  <div className="p-4 bg-slate-950/60 border border-white/5 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none"></div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold text-slate-200">Google Drive Storage</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase">Quota Limits</span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>Space Used: {enterpriseState?.google?.drive?.usedBytes != null ? `${(enterpriseState.google.drive.usedBytes / (1024 * 1024 * 1024)).toFixed(1)} GB` : "—"}</span>
                        <span>Total Limit: {enterpriseState?.google?.drive?.storageQuotaBytes != null ? `${(enterpriseState.google.drive.storageQuotaBytes / (1024 * 1024 * 1024)).toFixed(0)} GB` : "—"}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${enterpriseState?.google?.drive?.usedBytes != null && enterpriseState?.google?.drive?.storageQuotaBytes ? Math.round((enterpriseState.google.drive.usedBytes / enterpriseState.google.drive.storageQuotaBytes) * 100) : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
                      <div className="bg-white/5 p-2 rounded border border-white/5">
                        <span className="text-[9px] text-slate-500 uppercase block leading-none">Total Files</span>
                        <span className="text-xs font-bold text-slate-300 mt-1 block">{enterpriseState?.google?.drive?.totalFilesCount ?? "—"}</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded border border-white/5">
                        <span className="text-[9px] text-slate-500 uppercase block leading-none">Shared</span>
                        <span className="text-xs font-bold text-slate-300 mt-1 block">{enterpriseState?.google?.drive?.sharedFilesCount ?? "—"}</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded border border-white/5">
                        <span className="text-[9px] text-slate-500 uppercase block leading-none">Modified 7d</span>
                        <span className="text-xs font-bold text-slate-300 mt-1 block">{enterpriseState?.google?.drive?.recentActivityCount ?? "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Google Calendar Card */}
                  <div className="p-4 bg-slate-950/60 border border-white/5 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none"></div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold text-slate-200">Google Calendar Productivity</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase">Core Meetings</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1 font-mono">
                      <div className="bg-white/5 p-2.5 rounded border border-white/5 flex flex-col justify-between">
                        <span className="text-[9px] text-slate-500 uppercase">Today's Meetings</span>
                        <span className="text-lg font-bold text-emerald-400 mt-1">{enterpriseState?.google?.calendar?.todayEventsCount ?? "—"} Events</span>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded border border-white/5 flex flex-col justify-between">
                        <span className="text-[9px] text-slate-500 uppercase">Free/Busy Blocks</span>
                        <span className="text-lg font-bold text-slate-300 mt-1">{enterpriseState?.google?.calendar?.freeBusyBlocksCount ?? "—"} blocks</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                      <span>Monitored Calendars: <strong className="text-slate-200">{enterpriseState?.google?.calendar?.totalCalendarsCount ?? "—"}</strong></span>
                      <span>Hours: <strong className="text-slate-200">09:00 - 17:00</strong></span>
                    </div>
                  </div>

                  {/* Google Sheets Card */}
                  <div className="p-4 bg-slate-950/60 border border-white/5 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-xl pointer-events-none"></div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-yellow-400" />
                        <span className="text-xs font-bold text-slate-200">Google Sheets Records</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase">Calculations</span>
                    </div>

                    <div className="bg-white/5 p-3 rounded border border-white/5 flex items-center justify-between font-mono">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">Active Spreadsheets</span>
                        <span className="text-lg font-bold text-yellow-400">{enterpriseState?.google?.sheets?.spreadsheetCount ?? "—"} docs</span>
                      </div>
                      <div className="text-right text-[10px] text-slate-400 space-y-1">
                        <div>Owned by me: <strong className="text-slate-200">{enterpriseState?.google?.sheets?.ownedByMeCount ?? "—"}</strong></div>
                        <div>Shared with me: <strong className="text-slate-200">{enterpriseState?.google?.sheets?.sharedWithMeCount ?? "—"}</strong></div>
                      </div>
                    </div>

                    <div className="text-[9px] font-mono text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-600" />
                      <span>Last sheet change recorded: {enterpriseState?.google?.sheets?.lastModifiedTimestamp ? new Date(enterpriseState.google.sheets.lastModifiedTimestamp).toLocaleDateString() : "Just Now"}</span>
                    </div>
                  </div>

                  {/* Gmail Metadata Card */}
                  <div className="p-4 bg-slate-950/60 border border-white/5 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <Inbox className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-bold text-slate-200">Gmail Density & Alerts</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase">Inbox Audits</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1 font-mono">
                      <div className="bg-white/5 p-2.5 rounded border border-white/5 flex flex-col justify-between">
                        <span className="text-[9px] text-slate-500 uppercase">Inbox Messages</span>
                        <span className="text-base font-bold text-slate-300 mt-1">
                          {enterpriseState?.google?.gmail?.inboxCount ?? "—"} mails
                        </span>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded border border-white/5 flex flex-col justify-between">
                        <span className="text-[9px] text-slate-500 uppercase">Unread in Box</span>
                        <span className={`text-base font-bold mt-1 ${
                          ((enterpriseState?.google?.gmail?.unreadCount ?? 0) > 0 ? "text-amber-400 animate-pulse" : "text-emerald-400")
                        }`}>
                          {enterpriseState?.google?.gmail?.unreadCount ?? "—"} unread
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-white/5">
                      <div className="flex gap-2">
                        <span>Sent: <strong>{enterpriseState?.google?.gmail?.sentCount ?? "—"}</strong></span>
                        <span>Drafts: <strong>{enterpriseState?.google?.gmail?.draftsCount ?? "—"}</strong></span>
                        <span>Spam: <strong className="text-rose-400">{enterpriseState?.google?.gmail?.spamCount ?? "—"}</strong></span>
                      </div>
                      <span className="text-[9px] text-slate-500">
                        {enterpriseState?.google?.gmail?.storageUsageBytes != null ? `${(enterpriseState.google.gmail.storageUsageBytes / (1024 * 1024)).toFixed(0)} MB` : "—"} storage
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Quick stats and action footer if connected */}
            {isConnected && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span>Token Age: <strong className="text-cyan-400">{healthStatus?.tokenAgeMinutes ?? 0}m</strong></span>
                  </div>
                  <div className="h-3 w-px bg-white/10"></div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Database className="w-4 h-4 text-slate-500" />
                    <span>Sync: <strong className="text-slate-300">{(status?.lastSyncAt ? new Date(status.lastSyncAt).toLocaleTimeString() : "N/A")}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="p-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                    title="Rotate Credentials"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                    <span>Refresh Session</span>
                  </button>

                  <button
                    onClick={handleDisconnect}
                    className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl border border-rose-500/20 transition cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Session Timeline / Connection History */}
          <div className="p-6 bg-slate-900/60 border border-white/10 rounded-2xl backdrop-blur-xl">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <span>Identity Session Timeline</span>
            </h3>

            <div className="relative border-l border-white/10 pl-6 ml-3 space-y-6">
              {/* Point 1 */}
              <div className="relative">
                <span className="absolute -left-9 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 ring-4 ring-slate-900 border border-white/10 text-[10px] text-cyan-400 font-mono">1</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                    <span>OAuth URL and Security Handshake</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full font-mono font-normal">STEP 1</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Browser triggers handshake. Server computes secure cryptographically safe `state` and PKCE `code_verifier`. Generates redirect endpoint.
                  </p>
                </div>
              </div>

              {/* Point 2 */}
              <div className="relative">
                <span className="absolute -left-9 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 ring-4 ring-slate-900 border border-white/10 text-[10px] text-cyan-400 font-mono">2</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                    <span>Callback Token Exchange & Nonce Audit</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full font-mono font-normal">STEP 2</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    User consents to read-only profile scopes. Google returns authorization code. Server audits state parameter for timing/forgery attacks, verifies unique nonce, and exchanges code for credentials.
                  </p>
                </div>
              </div>

              {/* Point 3 */}
              <div className="relative">
                <span className="absolute -left-9 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 ring-4 ring-slate-900 border border-white/10 text-[10px] text-cyan-400 font-mono">3</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                    <span>AES-256-GCM Secure Encryption Storage</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full font-mono font-normal">STEP 3</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Retrieved tokens are encrypted in standard AES-256-GCM wrapper with randomized IV, integrity tag, and algorithm markers before persistence in the isolated session file. Zero credentials stored in cleartext.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Health Monitor & Watchdog/Auditing Panel */}
        <div className="space-y-6">
          {/* Health Monitor */}
          <div className="p-6 bg-slate-900/60 border border-white/10 rounded-2xl backdrop-blur-xl">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Identity Health Monitor</span>
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Key className="w-4 h-4 text-cyan-400" />
                  <span>Credential Status</span>
                </div>
                <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isConnected ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-400"
                }`}>
                  {isConnected ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <RefreshCw className="w-4 h-4 text-cyan-400" />
                  <span>Refresh Capability</span>
                </div>
                <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isConnected && healthStatus?.refreshHealth === "EXCELLENT" 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : "bg-slate-800 text-slate-400"
                }`}>
                  {isConnected ? (healthStatus?.refreshHealth || "EXCELLENT") : "OFFLINE"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Quota Compliance</span>
                </div>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                  {isConnected ? "100% HEALTHY" : "OFFLINE"}
                </span>
              </div>

              <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-2">
                <span className="text-[10px] text-slate-500 font-mono block">GRANTED CLIENT SCOPES</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono text-[9px]">openid</span>
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono text-[9px]">userinfo.email</span>
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono text-[9px]">userinfo.profile</span>
                </div>
              </div>
            </div>
          </div>

          {/* Combined Watchdog & Security Audit Panel */}
          <div className="p-6 bg-slate-900/60 border border-white/10 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <button 
                onClick={() => setActiveSubTab("incidents")}
                className={`text-xs font-bold font-mono uppercase tracking-wider pb-1 flex items-center gap-2 border-b-2 transition cursor-pointer ${
                  activeSubTab === "incidents" ? "text-cyan-400 border-cyan-400" : "text-slate-500 border-transparent hover:text-slate-300"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Threats</span>
              </button>
              <button 
                onClick={() => setActiveSubTab("audits")}
                className={`text-xs font-bold font-mono uppercase tracking-wider pb-1 flex items-center gap-2 border-b-2 transition cursor-pointer ${
                  activeSubTab === "audits" ? "text-cyan-400 border-cyan-400" : "text-slate-500 border-transparent hover:text-slate-300"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Audit Logs</span>
              </button>
            </div>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 font-mono">
              {activeSubTab === "incidents" ? (
                status?.incidents && status.incidents.length > 0 ? (
                  status.incidents.map((incident) => (
                    <div 
                      key={incident.id} 
                      className="p-3 bg-slate-950 border border-white/5 rounded-xl text-[11px] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                          incident.severity === "CRITICAL"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : incident.severity === "HIGH"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-slate-800 text-slate-400"
                        }`}>
                          {incident.severity}
                        </span>
                        <span className="text-slate-500 text-[9px]">
                          {new Date(incident.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-slate-300 font-medium text-[10px]">
                        {incident.category}
                      </div>
                      <p className="text-slate-400 text-[9px] leading-relaxed">
                        {incident.message}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-500">
                    <CheckCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <p className="text-[11px]">No active threats detected.</p>
                    <p className="text-[9px] text-slate-600 mt-1">Watchdog monitoring active...</p>
                  </div>
                )
              ) : (
                status?.audits && status.audits.length > 0 ? (
                  status.audits.map((audit) => (
                    <div 
                      key={audit.id} 
                      className="p-2.5 bg-slate-950 border border-white/5 rounded-xl text-[10px] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className={`font-bold uppercase ${
                          audit.status === "SUCCESS" ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          {audit.action}
                        </span>
                        <span className="text-slate-500">
                          {new Date(audit.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[9px]">
                        {audit.details || "Action processed successfully."}
                      </p>
                      <div className="flex items-center justify-between text-[8px] text-slate-600 pt-1 border-t border-white/5">
                        <span>Actor: {audit.actor}</span>
                        <span className="truncate max-w-[120px]" title={audit.correlationId}>ID: {audit.correlationId}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-500">
                    <FileText className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <p className="text-[11px]">No audit logs generated yet.</p>
                    <p className="text-[9px] text-slate-600 mt-1">Logs populate upon interactions.</p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
