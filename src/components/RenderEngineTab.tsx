import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { 
  Play, 
  RefreshCw, 
  Trash2, 
  Video, 
  Layers, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Terminal, 
  Activity, 
  Maximize2, 
  Cpu, 
  TrendingUp, 
  Sliders, 
  Volume2, 
  Type, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Database,
  Download
} from "lucide-react";

interface RenderJob {
  id: string;
  status: 'PREPARING' | 'BUILD_TIMELINE' | 'COMPOSING' | 'RENDERING' | 'VERIFYING' | 'READY' | 'FAILED' | 'CANCELLED';
  progress: number;
  eta: number;
  duration: number;
  renderer: string;
  outputResolution: string;
  fps: number;
  createdAt: string;
  updatedAt: string;
  ownerJob: string;
  error?: string | null;
  history: Array<{
    timestamp: string;
    stage: string;
    message: string;
  }>;
  outputMetadata?: {
    outputPath: string;
    resolution: string;
    codec: string;
    bitrate: string;
    duration: number;
    fileSize: string;
  };
  timeline?: {
    duration: number;
    tracks: Array<{
      trackId: string;
      trackType: 'VISUAL' | 'AUDIO' | 'TEXT' | 'EFFECT';
      items: Array<{
        id: string;
        name: string;
        startTime: number;
        endTime: number;
        volume?: number;
        opacity?: number;
        properties?: Record<string, any>;
      }>;
    }>;
    scenes: Array<{
      sceneId: string;
      startTime: number;
      endTime: number;
      backgroundStyle: string;
      visualElements: string[];
    }>;
  };
  sceneComposition?: any;
}

interface RenderHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'UNAVAILABLE';
  version: string;
  driver: {
    name: string;
    initialized: boolean;
    acceleration: string;
    threadsCount: number;
    ffmpegInstalled: boolean;
    ffmpegVersion: string | null;
  };
  metrics: {
    totalRenderedVideos: number;
    failedCount: number;
    activeQueueDepth: number;
    hardwareLoadPercentage: number;
    // T5: null = kecepatan render belum pernah diukur (bukan 58.4 karangan).
    averageRenderSpeedFps: number | null;
  };
}

interface MediaAsset {
  assetId: string;
  assetType: 'THUMBNAIL' | 'VOICE' | 'SUBTITLE';
  ownerJob: string;
  storagePath: string;
  provider: string;
  status: string;
  metadata?: Record<string, any>;
}

interface ContentFactoryJob {
  id: string;
  input: {
    topicHint?: string;
  };
  output: {
    ideaResult?: {
      videoTitle: string;
    };
  };
}

export default function RenderEngineTab() {
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [health, setHealth] = useState<RenderHealth | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [factoryJobs, setFactoryJobs] = useState<ContentFactoryJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  // Manual Trigger parameters
  const [selectedCfJob, setSelectedCfJob] = useState<string>("");
  const [selectedThumb, setSelectedThumb] = useState<string>("");
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [selectedSub, setSelectedSub] = useState<string>("");
  const [customRes, setCustomRes] = useState<string>("1280x720");
  const [customFps, setCustomFps] = useState<number>(30);
  const [isCompiling, setIsCompiling] = useState(false);
  // T5: pesan error saat memulai render (mis. ffmpeg tidak terinstal -> 503),
  // sebelumnya kegagalan start ditelan diam-diam tanpa pesan apa pun.
  const [renderStartError, setRenderStartError] = useState<string | null>(null);
  // S2: id job render yang menunggu konfirmasi hapus di modal (bukan popup native).
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Load telemetry data
  const fetchTelemetry = async () => {
    try {
      const resJobs = await fetch('/api/render/jobs');
      const dataJobs = await resJobs.json();
      if (dataJobs.success) {
        setJobs(dataJobs.jobs);
        if (dataJobs.jobs.length > 0 && !activeJobId) {
          // Set first job active by default
          setActiveJobId(dataJobs.jobs[0].id);
        }
      }

      const resHealth = await fetch('/api/render/health');
      const dataHealth = await resHealth.json();
      if (dataHealth.success) {
        setHealth(dataHealth.health);
      }

      // Load Assets
      const resAssets = await fetch('/api/media-assets');
      const dataAssets = await resAssets.json();
      if (dataAssets.success) {
        setMediaAssets(dataAssets.assets);
      }

      // Load completed Content Factory runs
      const resCf = await fetch('/api/content-factory/jobs');
      const dataCf = await resCf.json();
      if (dataCf.success) {
        setFactoryJobs(dataCf.jobs.filter((j: any) => j.status === 'SUCCESS'));
      }
    } catch (err) {
      console.error("Failed to load Render Engine telemetry", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleStartRender = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCompiling(true);
    try {
      const payload = selectedCfJob 
        ? { jobId: selectedCfJob, resolution: customRes, fps: customFps }
        : {
            thumbnailId: selectedThumb || undefined,
            voiceId: selectedVoice || undefined,
            subtitleId: selectedSub || undefined,
            resolution: customRes,
            fps: customFps
          };

      const res = await fetch('/api/render/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.job) {
        setRenderStartError(null);
        setActiveJobId(data.job.id);
        fetchTelemetry();
        // Reset selectors
        setSelectedCfJob("");
        setSelectedThumb("");
        setSelectedVoice("");
        setSelectedSub("");
      } else {
        // T5: tampilkan alasan gagal yang sebenarnya dari server (mis. 503 ffmpeg tidak terinstal).
        setRenderStartError(data?.error || `Gagal memulai render (HTTP ${res.status}).`);
      }
    } catch (err) {
      setRenderStartError('Gagal menghubungi Render Engine.');
      console.error("Failed to trigger compile", err);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleRetry = async (jobId: string) => {
    try {
      const res = await fetch('/api/render/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });
      const data = await res.json();
      if (data.success) {
        setRenderStartError(null);
        fetchTelemetry();
      } else {
        setRenderStartError(data?.error || `Gagal me-retry render (HTTP ${res.status}).`);
      }
    } catch (err) {
      setRenderStartError('Gagal menghubungi Render Engine.');
      console.error("Failed to retry job", err);
    }
  };

  const handleCancel = async (jobId: string) => {
    try {
      const res = await fetch('/api/render/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });
      const data = await res.json();
      if (data.success) {
        fetchTelemetry();
      }
    } catch (err) {
      console.error("Failed to cancel job", err);
    }
  };

  // S2: tombol hapus hanya membuka modal konfirmasi; penghapusan jalan
  // setelah pengguna menekan "Ya, hapus job" di modal (executeDelete).
  const handleDelete = (jobId: string) => {
    setPendingDeleteId(jobId);
  };

  const executeDelete = async (jobId: string) => {
    try {
      const res = await fetch(`/api/render/jobs/${jobId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (activeJobId === jobId) {
          setActiveJobId(null);
        }
        fetchTelemetry();
      }
    } catch (err) {
      console.error("Failed to delete job", err);
    }
  };

  const activeJob = jobs.find(j => j.id === activeJobId);

  // Filter lists for selective manuals
  const thumbnails = mediaAssets.filter(a => a.assetType === 'THUMBNAIL');
  const voices = mediaAssets.filter(a => a.assetType === 'VOICE');
  const subtitles = mediaAssets.filter(a => a.assetType === 'SUBTITLE');

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="render-engine-root">
      {/* S2: modal konfirmasi hapus job render (pengganti window.confirm). */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Hapus job render?"
        message="Catatan job render ini akan dihapus permanen dari database dan tidak bisa dikembalikan."
        confirmLabel="Ya, hapus job"
        onConfirm={() => {
          const id = pendingDeleteId;
          setPendingDeleteId(null);
          if (id) void executeDelete(id);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
      
      {/* Upper Render Health & Metrics Row */}
      {health && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Renderer Host Driver</span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-white truncate max-w-[160px]">{health.driver.name}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`w-2 h-2 rounded-full ${health.status === 'HEALTHY' ? 'bg-green-500' : health.status === 'DEGRADED' ? 'bg-amber-500' : 'bg-rose-500'}`}></span>
              {/* T5: render memakai libx264 software, bukan akselerasi hardware. */}
              <span className="text-[9px] font-mono text-slate-400 font-extrabold">{health.driver.initialized ? 'READY' : 'FFMPEG TIDAK TERINSTAL'} • {health.driver.acceleration}</span>
            </div>
            {!health.driver.ffmpegInstalled && (
              <p className="text-[10px] text-rose-400 mt-2">FFmpeg tidak ditemukan di server — render tidak bisa jalan sampai FFmpeg diinstal.</p>
            )}
            {health.driver.ffmpegVersion && (
              <p className="text-[9px] font-mono text-slate-500 mt-1 truncate">{health.driver.ffmpegVersion}</p>
            )}
            <div className="absolute right-3 bottom-3 text-slate-800">
              <Cpu className="w-8 h-8" />
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Engine Load</span>
            <span className="text-2xl font-extrabold text-white">{health.metrics.hardwareLoadPercentage}%</span>
            <div className="w-full bg-slate-950 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div 
                className="bg-purple-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${health.metrics.hardwareLoadPercentage}%` }}
              />
            </div>
            <div className="absolute right-3 bottom-3 text-purple-950/20">
              <Activity className="w-8 h-8" />
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Average Render Speed</span>
            {/* T5: null = belum pernah diukur; sebelumnya tampil 58.4 FPS karangan. */}
            <span className="text-2xl font-extrabold text-cyan-400">{health.metrics.averageRenderSpeedFps == null ? '—' : `${health.metrics.averageRenderSpeedFps.toFixed(1)} FPS`}</span>
            <span className="text-[9px] block text-slate-400 mt-1">Kecepatan render belum diukur</span>
            <div className="absolute right-3 bottom-3 text-cyan-950/20">
              <TrendingUp className="w-8 h-8" />
            </div>
          </div>
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Composited Videos</span>
            <span className="text-2xl font-extrabold text-emerald-400">{health.metrics.totalRenderedVideos}</span>
            <span className="text-[9px] block text-slate-400 mt-1">{health.metrics.failedCount} compilation failures</span>
            <div className="absolute right-3 bottom-3 text-emerald-950/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          </div>
        </div>
      )}

      {/* Main Orchestrator Banner Header */}
      <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-20 bg-cyan-500/5 rounded-full blur-3xl"></div>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl">
              <Video className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-mono tracking-widest text-cyan-400 font-bold block">Consolidated Media Synthesizer</span>
              <h2 className="text-2xl font-black text-white tracking-tight">AI Render Orchestration Engine</h2>
              <p className="text-xs text-slate-400 mt-1">Synthesizes visual templates, multi-track narrator audios, and timed text streams into production-grade HD mp4 publishable packets.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Split cockpit column panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Compiler trigger & Render Queue history */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Form parameters */}
          <div className="bg-slate-950/40 border border-white/5 p-5 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white uppercase tracking-tight">Render Compiler Control</span>
            </div>

            <form onSubmit={handleStartRender} className="space-y-4 text-xs">
              
              {/* Option A: Content Factory Link */}
              <div>
                <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">
                  Compile from completed Content Factory Job
                </label>
                <select 
                  value={selectedCfJob}
                  onChange={e => {
                    setSelectedCfJob(e.target.value);
                    // clear direct manuals if selected
                    if (e.target.value) {
                      setSelectedThumb("");
                      setSelectedVoice("");
                      setSelectedSub("");
                    }
                  }}
                  className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-cyan-500"
                >
                  <option value="">-- Choose CF Automated Run (Recommended) --</option>
                  {factoryJobs.map(j => {
                    const title = (j.output as any)?.ideaResult?.videoTitle || (j.output as any)?.idea?.videoTitle || (j.output as any)?.title || j.input?.topicHint || j.id;
                    return (
                      <option key={j.id} value={j.id}>
                        [{j.id.slice(0, 14)}] {title}
                      </option>
                    );
                  })}
                </select>
              </div>

              {!selectedCfJob && (
                <div className="space-y-4 border-t border-white/5 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono text-slate-550 uppercase">OR MANUALLY ASSOCIATE TRACKS</span>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-450 block mb-1">Select Visual Thumbnail</label>
                    <select
                      value={selectedThumb}
                      onChange={e => setSelectedThumb(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="">-- Choose Thumbnail --</option>
                      {thumbnails.map(t => (
                        <option key={t.assetId} value={t.assetId}>
                          {t.metadata?.title || t.assetId}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-450 block mb-1">Select Voice Narration</label>
                    <select
                      value={selectedVoice}
                      onChange={e => setSelectedVoice(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="">-- Choose Narration --</option>
                      {voices.map(v => (
                        <option key={v.assetId} value={v.assetId}>
                          [{v.metadata?.voiceProfile}] {v.metadata?.duration}s duration
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-450 block mb-1">Select Subtitle timed cues</label>
                    <select
                      value={selectedSub}
                      onChange={e => setSelectedSub(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="">-- Choose Timing track --</option>
                      {subtitles.map(s => (
                        <option key={s.assetId} value={s.assetId}>
                          [{s.metadata?.language}] {s.metadata?.cueCount} Sub-blocks
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Rendering details configuration */}
              <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-4">
                <div>
                  <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Resolution Limit</label>
                  <select
                    value={customRes}
                    onChange={e => setCustomRes(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                  >
                    <option value="1280x720">1280x720 (720p HD)</option>
                    <option value="1920x1080">1920x1080 (1080p FHD)</option>
                    <option value="3840x2160">3840x2160 (4K UHD)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Target FPS</label>
                  <select
                    value={customFps}
                    onChange={e => setCustomFps(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                  >
                    <option value={30}>30 FPS Standard</option>
                    <option value={60}>60 FPS Ultra-Fluid</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isCompiling || (!selectedCfJob && !selectedThumb && !selectedVoice)}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 rounded-xl cursor-pointer transition active:scale-98 disabled:opacity-50"
              >
                {isCompiling ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                )}
                <span>{isCompiling ? "MERENDER DENGAN FFMPEG..." : "START VIDEO SYNTHESIS"}</span>
              </button>
              {renderStartError && (
                <p className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{renderStartError}</p>
              )}
            </form>
          </div>

          {/* Render Queue Panel list */}
          <div className="bg-slate-950/40 border border-white/5 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-tight">Active Render Queue</span>
              <span className="text-[9px] font-mono text-slate-500">{jobs.length} items</span>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-cyan-400 mb-2" />
                <span>Synchronizing pipeline log databases...</span>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No active render jobs tracked in local queue. Select Content Factory inputs above to trigger video compilations.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {jobs.map(job => {
                  const isActive = activeJobId === job.id;
                  
                  // Color maps based on status
                  let statusCol = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                  if (job.status === 'READY') statusCol = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                  if (job.status === 'FAILED') statusCol = 'text-rose-400 bg-rose-500/10 border-rose-500/20';

                  return (
                    <div
                      key={job.id}
                      onClick={() => setActiveJobId(job.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition relative group ${
                        isActive ? 'bg-cyan-500/5 border-cyan-500/35' : 'bg-slate-900/30 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-300">{job.id}</span>
                        <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border uppercase font-extrabold ${statusCol}`}>
                          {job.status}
                        </span>
                      </div>

                      <div className="flex justify-between text-xs font-semibold text-slate-200 mb-2.5">
                        <span className="truncate pr-4">Owner Job: {job.ownerJob}</span>
                        {job.status !== 'READY' && job.status !== 'FAILED' && (
                          <span className="text-cyan-400 font-mono text-[10px] font-bold">{job.progress}%</span>
                        )}
                      </div>

                      {/* Micro Progress loader bar */}
                      {job.status !== 'READY' && job.status !== 'FAILED' && (
                        <div className="w-full bg-slate-950 h-1 rounded-full mb-2 overflow-hidden">
                          <div className="bg-cyan-400 h-full transition-all duration-300" style={{ width: `${job.progress}%` }}></div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-550 mt-1 pt-1.5 border-t border-white/5">
                        <span>{job.outputResolution} @ {job.fps}fps</span>
                        <div className="flex items-center gap-2">
                          <span>{job.status === 'READY' ? 'READY' : `${job.eta}s remaining`}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(job.id);
                            }}
                            className="text-slate-550 hover:text-rose-400 p-0.5 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                            title="Delete record"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right column (Col-span-2): Active Workstation & Dynamic Timeline Visuals */}
        <div className="lg:col-span-2 space-y-6">
          {activeJob ? (
            <div className="bg-slate-950/40 border border-white/5 p-6 rounded-2xl space-y-6">
              
              {/* Active Workspace Header details */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-cyan-400" />
                    <span className="text-[9px] uppercase font-mono text-cyan-400 font-extrabold tracking-wider">ACTIVE DIGITAL WORKSTATION</span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">
                    Orchestrated Video Package: {activeJob.id}
                  </h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] font-mono text-slate-500 mt-2.5">
                    <span>JOB_OWNER: <strong className="text-slate-300">{activeJob.ownerJob}</strong></span>
                    <span>TIMESTAMP: <strong className="text-slate-300">{new Date(activeJob.createdAt).toLocaleString()}</strong></span>
                    <span>RENDERER: <strong className="text-slate-300">{activeJob.renderer}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeJob.status === 'READY' && (
                    <a
                      href={`/api/render-engine/video/${activeJob.id}`}
                      download
                      className="inline-flex items-center gap-1 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>DOWNLOAD MP4</span>
                    </a>
                  )}
                  {activeJob.status !== 'READY' && activeJob.status !== 'FAILED' && activeJob.status !== 'CANCELLED' && (
                    <button
                      onClick={() => handleCancel(activeJob.id)}
                      className="inline-flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>CANCEL RENDER</span>
                    </button>
                  )}
                  {activeJob.status === 'FAILED' && (
                    <button
                      onClick={() => handleRetry(activeJob.id)}
                      className="inline-flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-400 text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>RETRY</span>
                    </button>
                  )}
                  {activeJob.status === 'READY' && (
                    <a
                      href={`/api/render/download/${activeJob.id}`}
                      download={`${activeJob.id}.mp4`}
                      className="inline-flex items-center gap-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DOWNLOAD MP4</span>
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(activeJob.id)}
                    className="inline-flex items-center gap-1 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>DELETE</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Live Preview Screen Card */}
              {activeJob.status === 'READY' && activeJob.outputMetadata ? (
                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">Dynamic Video Player</span>
                  <div className="bg-slate-950 border border-white/5 rounded-2xl overflow-hidden shadow-2xl aspect-video relative group">
                    <video 
                      controls 
                      src={`/api/render/video/${activeJob.id}`}
                      className="w-full h-full object-cover"
                      poster={thumbnails.find(t => t.ownerJob === activeJob.ownerJob)?.storagePath}
                    />
                    <div className="absolute top-3 left-3 bg-slate-950/85 backdrop-blur-md px-3 py-1 border border-white/5 rounded-lg text-[9px] font-mono text-emerald-400 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>100% COMPILED</span>
                    </div>
                  </div>

                  {/* Metadata Specs Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 bg-slate-950/60 rounded-xl border border-white/5 text-xs text-left">
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Video Codec</span>
                      <span className="font-bold text-white">{activeJob.outputMetadata.codec}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Resolution</span>
                      <span className="font-bold text-white">{activeJob.outputMetadata.resolution}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Target Bitrate</span>
                      <span className="font-bold text-white">{activeJob.outputMetadata.bitrate}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Video Length</span>
                      <span className="font-bold text-white">{activeJob.outputMetadata.duration.toFixed(1)}s</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Output File Size</span>
                      <span className="font-bold text-white">{activeJob.outputMetadata.fileSize}</span>
                    </div>
                  </div>
                </div>
              ) : activeJob.status === 'FAILED' ? (
                <div className="p-8 bg-rose-500/5 border border-rose-500/10 rounded-2xl text-center space-y-3">
                  <AlertCircle className="w-10 h-10 text-rose-500 mx-auto animate-bounce" />
                  <div>
                    {/* T5: mesin render adalah FFmpeg, bukan WebGL. */}
                    <h4 className="font-black text-white text-sm">Render FFmpeg Gagal</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      {activeJob.error || "Render gagal dan server tidak memberikan detail error."}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleRetry(activeJob.id)}
                    className="inline-flex items-center gap-1.5 bg-rose-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>REFRESH RENDERING CYCLE</span>
                  </button>
                </div>
              ) : (
                // LOADING / COMILING STATE CARD
                <div className="p-12 bg-slate-950/30 border border-white/5 rounded-2xl flex flex-col items-center justify-center text-center space-y-5">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-cyan-500/10 border-t-cyan-500 animate-spin"></div>
                    <Video className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-tight">Active Stage: {activeJob.status}</h4>
                    <p className="text-xs text-slate-500 mt-1">Compiling render matrix and rasterizing frame packets.</p>
                  </div>
                  
                  {/* Large Progress layout info */}
                  <div className="w-full max-w-md bg-slate-950/80 p-4 border border-white/5 rounded-xl space-y-2">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>SYNTHESIZING FRAMES</span>
                      <span>ETA: {activeJob.eta} seconds</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-cyan-400 h-full transition-all duration-300" style={{ width: `${activeJob.progress}%` }}></div>
                    </div>
                  </div>
                </div>
              )}

              {/* TIMELINE TRACKS VISUAL PANEL */}
              {activeJob.timeline && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Dynamic Video Timeline Visualizer</span>
                  </div>

                  {/* Horizontal Track Grid */}
                  <div className="bg-slate-950/70 border border-white/5 rounded-2xl p-4 space-y-4">
                    {activeJob.timeline.tracks.map(track => {
                      // Icon & Accent Color map based on trackType
                      let trackCol = 'text-cyan-400';
                      let trackIcon = <Video className="w-3.5 h-3.5" />;
                      if (track.trackType === 'AUDIO') {
                        trackCol = 'text-purple-400';
                        trackIcon = <Volume2 className="w-3.5 h-3.5" />;
                      } else if (track.trackType === 'TEXT') {
                        trackCol = 'text-emerald-400';
                        trackIcon = <Type className="w-3.5 h-3.5" />;
                      } else if (track.trackType === 'EFFECT') {
                        trackCol = 'text-amber-400';
                        trackIcon = <Sliders className="w-3.5 h-3.5" />;
                      }

                      return (
                        <div key={track.trackId} className="grid grid-cols-12 gap-3 items-center">
                          {/* Track Label */}
                          <div className="col-span-3 flex items-center gap-2 border-r border-white/5 pr-2">
                            <span className={trackCol}>{trackIcon}</span>
                            <div className="text-left">
                              <span className="text-[9px] font-mono text-slate-500 block uppercase">{track.trackType}</span>
                              <span className="text-[10px] font-semibold text-slate-300 truncate block max-w-[120px]">{track.trackId.replace('track-', '')}</span>
                            </div>
                          </div>

                          {/* Horizontal Timeline timeline block */}
                          <div className="col-span-9 bg-slate-900 h-10 rounded-xl relative overflow-hidden border border-white/5">
                            {track.items.map(item => {
                              // Calculate percentage coordinates
                              const durationTotal = activeJob.timeline?.duration || 10;
                              const startPct = (item.startTime / durationTotal) * 100;
                              const endPct = (item.endTime / durationTotal) * 100;
                              const widthPct = endPct - startPct;

                              // BG color based on track
                              let itemBg = 'bg-cyan-500/10 border-cyan-500/25 text-cyan-300';
                              if (track.trackType === 'AUDIO') itemBg = 'bg-purple-500/10 border-purple-500/25 text-purple-300';
                              if (track.trackType === 'TEXT') itemBg = 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300';
                              if (track.trackType === 'EFFECT') itemBg = 'bg-amber-500/10 border-amber-500/25 text-amber-300';

                              return (
                                <div
                                  key={item.id}
                                  className={`absolute top-1 bottom-1 rounded border px-2 flex items-center text-[8px] font-semibold truncate ${itemBg}`}
                                  style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                                  title={`${item.name} (${item.startTime.toFixed(1)}s - ${item.endTime.toFixed(1)}s)`}
                                >
                                  {item.name}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* Horizontal Scale indicators */}
                    <div className="grid grid-cols-12 gap-3 text-[8px] font-mono text-slate-550 border-t border-white/5 pt-2">
                      <div className="col-span-3">TIME METERS</div>
                      <div className="col-span-9 flex justify-between px-1">
                        <span>0s</span>
                        <span>{(activeJob.timeline.duration * 0.25).toFixed(1)}s</span>
                        <span>{(activeJob.timeline.duration * 0.5).toFixed(1)}s</span>
                        <span>{(activeJob.timeline.duration * 0.75).toFixed(1)}s</span>
                        <span>{activeJob.timeline.duration.toFixed(1)}s</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* DYNAMIC SCENE COMPOSED CUTS CARDS */}
              {activeJob.timeline && activeJob.timeline.scenes && (
                <div className="space-y-3 pt-2 text-left">
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Composed Scene Clips (Scene Composer output)</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {activeJob.timeline.scenes.map((scene, idx) => (
                      <div key={scene.sceneId} className="bg-slate-950 p-3 rounded-xl border border-white/5 space-y-1.5">
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                          <span>CLIP {idx + 1}</span>
                          <span>{scene.startTime}s - {scene.endTime}s</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-200">{scene.backgroundStyle.replace('_', ' ')}</h5>
                        <div className="flex flex-wrap gap-1">
                          {scene.visualElements.map(el => (
                            <span key={el} className="bg-white/5 text-[7px] font-mono font-bold text-slate-400 px-1 py-0.5 rounded uppercase">
                              {el.replace('_', ' ').substring(0, 10)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RENDER LOGGER AUDIT WINDOW */}
              <div className="space-y-2 pt-4 border-t border-white/5 font-mono text-[10px]">
                <div className="flex items-center gap-1.5 uppercase font-bold text-slate-500">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Render Engine Audit Trail Logs</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-white/5 text-slate-400 space-y-1 max-h-36 overflow-y-auto pr-1">
                  {activeJob.history.map((log, index) => (
                    <div key={index} className="flex gap-2 text-[10px]">
                      <span className="text-slate-550">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                      <span className="text-cyan-400 font-bold uppercase">{log.stage}</span>
                      <span>{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-950/30 border border-white/10 p-12 rounded-2xl flex flex-col justify-center items-center text-center h-[420px] text-slate-400 space-y-3">
              <Video className="w-10 h-10 text-slate-700 animate-pulse" />
              <div>
                <h4 className="font-bold text-white text-sm">Select an Orchestration Job</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">Select a compiled video orchestration task from the queue history list on the left to track progress, visualize tracks, or play output videos.</p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
