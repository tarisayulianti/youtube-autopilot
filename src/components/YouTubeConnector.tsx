import React, { useState, useEffect, useRef } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { dedupedFetch } from "../utils/api-stream";
import { 
  Youtube, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  XOctagon, 
  Clock, 
  AlertTriangle, 
  Database, 
  TrendingUp, 
  ListRestart, 
  BookOpen, 
  Check, 
  Info,
  ArrowRight
} from "lucide-react";

interface YouTubeAccount {
  id: string;
  email?: string;
  channelName: string;
  handle: string;
  avatar?: string;
  connectedAt: string;
  lastSyncTimestamp?: string;
}

interface YouTubeSyncJob {
  id: string;
  channelId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  recordsSyncedCount: number;
  error?: string;
}

interface YouTubeChannelSnapshot {
  id: string;
  channelId: string;
  timestamp: string;
  subscribers: number;
  views: number;
  watchTime: number;
  ctr: number;
}

interface YouTubeVideoSnapshot {
  id: string;
  videoId: string;
  channelId: string;
  timestamp: string;
  title: string;
  views: number;
  likes: number;
  comments: number;
}

interface YouTubeConnectorProps {
  onRefreshDashboard?: () => void;
}

export default function YouTubeConnector({ onRefreshDashboard }: YouTubeConnectorProps = {}) {
  const [accounts, setAccounts] = useState<YouTubeAccount[]>([]);
  const [jobs, setJobs] = useState<YouTubeSyncJob[]>([]);
  const [channelSnapshots, setChannelSnapshots] = useState<YouTubeChannelSnapshot[]>([]);
  const [videoSnapshots, setVideoSnapshots] = useState<YouTubeVideoSnapshot[]>([]);
  const [syncHealth, setSyncHealth] = useState<any>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  // S2: id akun yang menunggu konfirmasi disconnect di modal (bukan popup native).
  const [pendingDisconnectId, setPendingDisconnectId] = useState<string | null>(null);

  // Auto-calculated redirect URI based on current browser URL
  const callbackUrl = `${window.location.origin}/auth/callback`;

  const isFirstLoadRef = useRef(true);

  const fetchAllData = async () => {
    try {
      // 1. Get Connected Accounts via dedupedFetch
      const accData = await dedupedFetch("/api/youtube/accounts");
      if (Array.isArray(accData)) {
        // Only trigger dashboard refresh if transitioning from 0 to >0 accounts AFTER initial load
        if (!isFirstLoadRef.current && accountsRef.current.length === 0 && accData.length > 0) {
          onRefreshDashboard?.();
        }
        setAccounts(accData);
        
        if (accData.length > 0) {
          const primaryId = accData[0].id;
          fetchSnapshots(primaryId);
        }
      }

      // 2. Get Background Sync Jobs via dedupedFetch
      const jobsData = await dedupedFetch("/api/youtube/sync/jobs");
      if (Array.isArray(jobsData)) {
        jobsData.sort((a: any, b: any) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
        
        const previouslyRunning = jobsRef.current.some(j => j.status === 'running' || j.status === 'pending');
        const currentlyRunning = jobsData.some((j: any) => j.status === 'running' || j.status === 'pending');
        if (previouslyRunning && !currentlyRunning) {
          onRefreshDashboard?.();
        }
        
        setJobs(jobsData);
      }

      // 3. Get Background Sync Health Telemetry Reports via dedupedFetch
      const healthData = await dedupedFetch("/api/youtube/sync-health");
      if (healthData) {
        setSyncHealth(healthData);
      }
    } catch (err) {
      console.error("Error fetching connector database metrics:", err);
    } finally {
      setIsLoading(false);
      isFirstLoadRef.current = false;
    }
  };

  const fetchSnapshots = async (channelId: string) => {
    try {
      const snapData = await dedupedFetch(`/api/youtube/snapshots/${channelId}`);
      if (Array.isArray(snapData)) {
        setChannelSnapshots(snapData);
      }
      
      const vSnapData = await dedupedFetch(`/api/youtube/snapshots/videos/${channelId}`);
      if (Array.isArray(vSnapData)) {
        setVideoSnapshots(vSnapData);
      }
    } catch (err) {
      console.error("Error fetching snapshots:", err);
    }
  };

  const jobsRef = useRef<YouTubeSyncJob[]>(jobs);
  const accountsRef = useRef<YouTubeAccount[]>(accounts);

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    accountsRef.current = accounts;
  }, [accounts]);

  useEffect(() => {
    fetchAllData();

    // Set up message event listener for popup responses
    const handleOauthMessage = (event: MessageEvent) => {
      // Match AI Studio domains or localhost
      const origin = event.origin;
      if (!origin.endsWith(".run.app") && !origin.includes("localhost")) {
        return;
      }

      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        setIsConnecting(false);
        fetchAllData();
        onRefreshDashboard?.();
      }
    };

    window.addEventListener("message", handleOauthMessage);
    
    // Auto refresh active jobs status every 10 seconds if there is a running sync.
    // By separating this logic and removing `jobs` from the dependency array,
    // we eliminate the high-speed infinite loop.
    const interval = setInterval(() => {
      const currentJobs = jobsRef.current;
      const hasActiveSync = currentJobs.some(j => j.status === 'running' || j.status === 'pending');
      if (hasActiveSync) {
        fetchAllData();
      }
    }, 10000);

    return () => {
      window.removeEventListener("message", handleOauthMessage);
      clearInterval(interval);
    };
  }, []);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // K5: kirim cookie session same-origin secara eksplisit.
      const res = await fetch("/api/youtube/auth/url", { credentials: "same-origin" });
      if (!res.ok) {
        let errMsg = "Unable to build credentials authentication endpoint URL.";
        try {
          const errData = await res.json();
          if (errData && errData.error) {
            errMsg = `OAuth URL generation failed: ${errData.error}`;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }
      const { url } = await res.json();
      
      // Open popup center aligned
      const width = 580;
      const height = 660;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;

      const authWindow = window.open(
        url,
        "youtube_connect_popup",
        `width=${width},height=${height},top=${top},left=${left},scrollbars=no,resizable=no`
      );

      if (!authWindow) {
        alert("Pop-up blocked. Please unlock browser popups to sign in with your Google account.");
        setIsConnecting(false);
      }
    } catch (err: any) {
      console.error("Initiating connecting failed:", err);
      alert(`OAuth URL building failed: ${err.message}`);
      setIsConnecting(false);
    }
  };

  // S2: tombol disconnect hanya membuka modal konfirmasi; pemutusan jalan
  // setelah pengguna menekan "Ya, putuskan" di modal (executeDisconnect).
  const handleDisconnect = (id: string) => {
    setPendingDisconnectId(id);
  };

  const executeDisconnect = async (id: string) => {
    try {
      const res = await fetch(`/api/youtube/accounts/${id}`, { method: "DELETE", credentials: "same-origin" });
      if (res.ok) {
        setAccounts([]);
        setChannelSnapshots([]);
        setVideoSnapshots([]);
        onRefreshDashboard?.();
        fetchAllData();
      }
    } catch (err) {
      console.error("Disconnect error:", err);
    }
  };

  const handleSyncManual = async (channelId: string) => {
    setSyncingId(channelId);
    try {
      const res = await fetch(`/api/youtube/sync/${channelId}`, { method: "POST", credentials: "same-origin" });
      if (res.ok) {
        // Instant response, the worker runs asynchronously non-blocking
        fetchAllData();
      }
    } catch (err) {
      console.error("Trigger manual sync failed:", err);
    } finally {
      setTimeout(() => setSyncingId(null), 1000);
    }
  };

  return (
    <div className="bg-slate-900 border border-white/10 rounded-2xl p-6" id="real-data-connector-module">
      {/* S2: modal konfirmasi disconnect akun YouTube (pengganti window.confirm). */}
      <ConfirmDialog
        open={pendingDisconnectId !== null}
        title="Putuskan koneksi YouTube?"
        message="Akun YouTube ini akan diputuskan dan snapshot sinkronisasi akan dihapus. Kamu harus menghubungkan ulang untuk sinkronisasi lagi."
        details={[
          "Snapshot channel & video yang tersimpan akan dihapus.",
          "Token akun yang tersimpan akan dicabut.",
        ]}
        confirmLabel="Ya, putuskan koneksi"
        onConfirm={() => {
          const id = pendingDisconnectId;
          setPendingDisconnectId(null);
          if (id) void executeDisconnect(id);
        }}
        onCancel={() => setPendingDisconnectId(null)}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase">Module 18</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Real YouTube Channel Connector</span>
          </div>
          <h3 className="text-base font-bold text-white mt-1">Google OAuth & Analytics Synchronization</h3>
          <p className="text-xs text-slate-400 mt-0.5">Integrate authentic YouTube Data V3 endpoints with the autopilot core state.</p>
        </div>
        
        {accounts.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Synced
            </span>
            <button 
              onClick={() => handleSyncManual(accounts[0].id)}
              disabled={syncingId !== null}
              className="p-1.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingId ? "animate-spin" : ""}`} />
              Sync Now
            </button>
          </div>
        )}
      </div>

      {/* Sync Health Telemetry Watchdog Status Bar */}
      {syncHealth && (
        <div className="bg-slate-950/60 border border-white/5 rounded-xl p-3 px-4 mb-6 flex flex-wrap gap-4 items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className="text-slate-400">Sync Monitor:</span>
            <span className="text-slate-200 font-bold">{syncHealth.summary.totalJobs} Total Jobs</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              {syncHealth.summary.activeCount} Active
            </span>
            <span className={`flex items-center gap-1.5 ${syncHealth.summary.staleRunningCount > 0 ? "text-amber-400 font-bold" : "text-slate-500"}`}>
              <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
              {syncHealth.summary.staleRunningCount} Stale (Recovered)
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
              {syncHealth.summary.failedCount} Failed
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              {syncHealth.summary.completedCount} Completed
            </span>
          </div>
          <div className="text-[10px] text-slate-500 hidden sm:block">
            Watchdog active (15m cutoff)
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-500">
          <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-cyan-400" />
          Communicating with database registries...
        </div>
      ) : accounts.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-12 xl:col-span-7 space-y-4">
            <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 flex flex-col items-center justify-center text-center py-6">
              <div className="p-4 bg-red-500/10 text-red-500 border border-red-500/25 rounded-2xl mb-4">
                <Youtube className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-bold text-white">No Connected YouTube Channel</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1 mb-5">
                Connect your YouTube channel using Google Secure OAuth. This will ingest your genuine live videos list, metadata tags, views, watch-time, and CTR.
              </p>
              
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="inline-flex items-center gap-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-5 py-3 rounded-xl transition shadow-lg shadow-red-600/15 active:scale-97 cursor-pointer"
              >
                <Youtube className="w-4 h-4" />
                <span>{isConnecting ? "CONNECTING POPUP ACTIVE..." : "SIGN IN WITH GOOGLE OAUTH"}</span>
              </button>
            </div>

            {/* In-app guide and direct redirect details panel */}
            <div className="bg-slate-950/20 border border-white/5 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                OAuth Setup & Credentials Guide
              </h4>
              <p className="text-[11px] text-slate-400 mt-1 line-height-relaxed">
                By default, this applet runs in **Developer Sandbox Mode**. Connecting above immediately accesses realistic sandboxed mock accounts automatically. To bind real production YouTube Data APIs, follow these steps:
              </p>
              
              <ul className="mt-3 space-y-2.5 text-[11px]">
                <li className="flex gap-2">
                  <span className="w-4 h-4 bg-slate-800 border border-white/15 text-slate-300 rounded flex items-center justify-center text-[9px] shrink-0 font-bold font-mono">1</span>
                  <span>Open <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-cyan-400 underline hover:text-cyan-300">Google Cloud Credentials Console</a>.</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-4 h-4 bg-slate-800 border border-white/15 text-slate-300 rounded flex items-center justify-center text-[9px] shrink-0 font-bold font-mono">2</span>
                  <span>Create an <strong>OAuth 2.0 Client ID</strong> (Web Application).</span>
                </li>
                <li className="flex gap-2">
                  <span className="w-4 h-4 bg-slate-800 border border-white/15 text-slate-300 rounded flex items-center justify-center text-[9px] shrink-0 font-bold font-mono">3</span>
                  <div className="space-y-1">
                    <span>Add this exact <strong>Authorized Redirect URI</strong>:</span>
                    <div className="p-1 px-2.5 bg-slate-950 border border-white/10 rounded font-mono text-[9.5px] text-cyan-300 select-all break-all">
                      {callbackUrl}
                    </div>
                  </div>
                </li>
                <li className="flex gap-2">
                  <span className="w-4 h-4 bg-slate-800 border border-white/15 text-slate-300 rounded flex items-center justify-center text-[9px] shrink-0 font-bold font-mono">4</span>
                  <span>Configure these variables in your AI Studio <strong>Settings & Env</strong> panel:</span>
                  <div className="flex gap-2 mt-1">
                    <span className="px-1.5 py-0.5 bg-slate-850 border border-white/15 rounded text-[9.5px] font-mono text-slate-300">GOOGLE_CLIENT_ID</span>
                    <span className="px-1.5 py-0.5 bg-slate-850 border border-white/15 rounded text-[9.5px] font-mono text-slate-300">GOOGLE_CLIENT_SECRET</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-12 xl:col-span-5 space-y-4">
            <div className="bg-slate-950/20 p-5 rounded-xl border border-white/5 h-full flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Sync Telemetry Status</h4>
                <p className="text-[11px] text-slate-500 mt-1">Active database logs monitoring background services and incremental queries.</p>
              </div>

              <div className="my-6 border-l-2 border-dashed border-white/10 pl-4 py-1 space-y-4">
                <div className="relative">
                  <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span className="text-[10px] font-mono text-cyan-400 block font-bold">DATABASE CONNECTED</span>
                  <span className="text-[11.5px] text-slate-300 font-bold">Registry Live</span>
                  <span className="text-[10.5px] text-slate-400 block mt-0.5">Tables youtube_sync_jobs & snapshots initialized off storage JSON.</span>
                </div>
                <div className="relative opacity-60">
                  <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-slate-600"></span>
                  <span className="text-[10px] font-mono text-slate-500 block font-bold">OAuth PENDING</span>
                  <span className="text-[11.5px] text-slate-400 font-bold">Awaiting Channel Sign-in</span>
                  <span className="text-[10.5px] text-slate-500 block">Autopilot polling triggers are idle waiting for credentials state.</span>
                </div>
              </div>

              <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex items-center gap-1.5 text-[10.5px] text-slate-400 font-mono">
                <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Sandbox generates high-fidelity real simulated assets & CTRs instantly.</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Synced Account Display */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3.5">
                {accounts[0].avatar ? (
                  <img 
                    src={accounts[0].avatar} 
                    alt={accounts[0].channelName} 
                    referrerPolicy="no-referrer"
                    className="w-13 h-13 rounded-full border border-white/10 shadow-inner shrink-0 object-cover" 
                  />
                ) : (
                  <div className="w-13 h-13 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400 shrink-0 font-bold text-lg">
                    {accounts[0].channelName[0]}
                  </div>
                )}
                <div>
                  <h4 className="text-sm font-bold text-white shrink-0">{accounts[0].channelName}</h4>
                  <p className="text-xs font-mono text-cyan-400 mt-0.5">{accounts[0].handle}</p>
                  <p className="text-[10px] text-slate-405 text-slate-400 mt-1">
                    Connected: {new Date(accounts[0].connectedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
              </div>

              <button 
                onClick={() => handleDisconnect(accounts[0].id)}
                className="px-3 py-1.5 border border-red-500/10 text-red-400 hover:bg-red-500/5 hover:border-red-500/20 text-[10.5px] font-bold rounded-lg transition transition-all duration-150 cursor-pointer"
              >
                Disconnect
              </button>
            </div>

            {/* Channel Snapshot Table metrics */}
            <div className="bg-slate-950/25 border border-white/5 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono mb-4 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                `youtube_channel_snapshots` Table Data
              </h4>
              
              {channelSnapshots.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500 font-mono">
                  No snapshots captured yet. Triggering a manual sync will write snapshots to the store.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-[10.5px]">
                    <thead>
                      <tr className="text-slate-400 border-b border-white/5 pb-2">
                        <th className="font-semibold text-slate-500 pb-2">Timestamp</th>
                        <th className="font-semibold text-slate-500 pb-2">Subs</th>
                        <th className="font-semibold text-slate-500 pb-2 text-right">Views</th>
                        <th className="font-semibold text-slate-500 pb-2 text-right">Watch Time</th>
                        <th className="font-semibold text-slate-500 pb-2 text-right">Avg CTR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {channelSnapshots.slice(0, 5).map((snap) => (
                        <tr key={snap.id} className="text-slate-300">
                          <td className="py-2.5 text-slate-400">
                            {new Date(snap.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>
                          <td className="py-2.5 text-cyan-400 font-bold">{snap.subscribers.toLocaleString()}</td>
                          <td className="py-2.5 text-right font-medium">{snap.views.toLocaleString()}</td>
                          <td className="py-2.5 text-right text-slate-400">{snap.watchTime.toLocaleString()}h</td>
                          <td className="py-2.5 text-right text-emerald-400 font-bold">{snap.ctr}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-3 text-[9px] text-slate-500 font-mono text-center">
                    Showing latest {Math.min(5, channelSnapshots.length)} telemetry snapshots on disk.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sync job monitoring logs and video snapshot status */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-slate-950/25 border border-white/5 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono mb-4 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  `youtube_sync_jobs` (Incremental Log)
                </span>
                <span className="text-[9px] text-slate-500">Asynchronous Worker</span>
              </h4>

              {jobs.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500 font-mono">
                  No synchronization jobs logs.
                </div>
              ) : (
                <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
                  {jobs.slice(0, 4).map((job) => (
                    <div 
                      key={job.id} 
                      className="p-3 bg-slate-950/30 rounded-lg border border-white/5 hover:border-white/10 transition flex items-start justify-between gap-3 text-[11px]"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200 font-mono text-[9.5px] uppercase bg-slate-800 px-1 rounded">{job.id.substring(4, 12)}</span>
                          <span className="text-slate-500 font-mono">
                            {new Date(job.startedAt).toLocaleTimeString()}
                          </span>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 font-mono">
                          {job.status === 'completed' && `Successfully synced ${job.recordsSyncedCount} channels & snapshots.`}
                          {job.status === 'running' && "Connecting Google APIs and aggregating insights..."}
                          {job.status === 'failed' && `Sync error: ${job.error}`}
                          {job.status === 'pending' && "In background queue..."}
                        </p>
                      </div>

                      <div className="shrink-0 pt-0.5">
                        {job.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                            <Check className="w-3 h-3" /> OK
                          </span>
                        )}
                        {job.status === 'running' && (
                          <span className="inline-flex items-center gap-1 text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/20 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono animate-pulse">
                            ACTIVE
                          </span>
                        )}
                        {job.status === 'failed' && (
                          <span className="inline-flex items-center gap-1 text-red-400 font-bold bg-red-400/10 border border-red-400/20 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                            ERROR
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Video Snapshot list previews */}
            <div className="bg-slate-950/25 border border-white/5 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono mb-4 flex items-center gap-1.5">
                <ListRestart className="w-3.5 h-3.5 text-cyan-400" />
                `youtube_video_snapshots` Table Data
              </h4>

              {videoSnapshots.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500 font-mono">
                  No video metadata snapshots connected on disk.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {videoSnapshots.map((v) => (
                    <div 
                      key={v.id} 
                      className="p-2.5 bg-slate-950/25 rounded-lg border border-white/5 flex items-center justify-between gap-3 text-[11px] font-mono"
                    >
                      <div className="truncate pr-1">
                        <strong className="text-slate-200 font-sans block truncate text-xs font-semibold leading-tight">{v.title}</strong>
                        <span className="text-[10px] text-slate-500 mt-1 block">Video ID: {v.videoId}</span>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-cyan-400 block font-bold text-xs">{(v.views || 0).toLocaleString()}</span>
                        <span className="text-[9.5px] text-slate-500 block">views</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
