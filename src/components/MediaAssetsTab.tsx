import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { 
  ImageIcon, 
  Mic, 
  FileText, 
  Sparkles, 
  RefreshCw, 
  Trash2, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Download, 
  Terminal, 
  Layers, 
  Cpu, 
  Music, 
  Video, 
  Eye, 
  Copy, 
  Check, 
  ChevronRight,
  Database,
  ArrowRightLeft
} from "lucide-react";

interface MediaAsset {
  assetId: string;
  assetType: 'THUMBNAIL' | 'VOICE' | 'SUBTITLE';
  ownerJob: string;
  generationTimestamp: string;
  storagePath: string;
  provider: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  generationTime: number; // ms
  metadata?: {
    resolution?: string;
    duration?: number; // seconds
    voiceProfile?: string;
    language?: string;
    cueCount?: number;
    title?: string;
    topic?: string;
    srtContent?: string;
    vttContent?: string;
  };
}

interface MediaMetrics {
  totalAssets: number;
  thumbnailCount: number;
  voiceCount: number;
  subtitleCount: number;
  totalGenerationTime: number;
  activeQueueCount: number;
  averageTimeMs: number;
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
    thumbnailResult?: {
      thumbnailPrompt: string;
    };
    voiceResult?: {
      voiceScript: string;
    };
    subtitleResult?: {
      subtitleDraft: string;
    };
  };
}

export default function MediaAssetsTab() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [metrics, setMetrics] = useState<MediaMetrics>({
    totalAssets: 0,
    thumbnailCount: 0,
    voiceCount: 0,
    subtitleCount: 0,
    totalGenerationTime: 0,
    activeQueueCount: 0,
    averageTimeMs: 0
  });
  const [factoryJobs, setFactoryJobs] = useState<ContentFactoryJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeAssetId, setActiveAssetId] = useState<string | null>(null);

  // Form States for Custom Generation
  const [customAssetType, setCustomAssetType] = useState<'THUMBNAIL' | 'VOICE' | 'SUBTITLE'>('THUMBNAIL');
  const [customTitle, setCustomTitle] = useState("Scale-to-Zero Serverless DB Deployments");
  const [customPrompt, setCustomPrompt] = useState("Tech layout with neon cyan blueprints and server clusters");
  const [customContent, setCustomContent] = useState("This is the main dialogue/draft that will be converted into our media asset.");
  const [selectedProvider, setSelectedProvider] = useState("Gemini Imagen 3");
  const [selectedVoice, setSelectedVoice] = useState("Nate (Professional Tech)");
  const [isGenerating, setIsGenerating] = useState(false);

  // Clipboard copies
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  // S2: id aset yang menunggu konfirmasi hapus di modal (bukan popup native).
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const fetchAssetsAndMetrics = async () => {
    try {
      const resAssets = await fetch('/api/media-assets');
      const dataAssets = await resAssets.json();
      if (dataAssets.success) {
        setAssets(dataAssets.assets);
        if (dataAssets.assets.length > 0 && !activeAssetId) {
          setActiveAssetId(dataAssets.assets[0].assetId);
        }
      }

      const resMetrics = await fetch('/api/media-assets/status');
      const dataMetrics = await resMetrics.json();
      if (dataMetrics.success) {
        setMetrics(dataMetrics.metrics);
      }

      // Load content factory jobs to allow linking/compilation
      const resJobs = await fetch('/api/content-factory/jobs');
      const dataJobs = await resJobs.json();
      if (dataJobs.success) {
        setFactoryJobs(dataJobs.jobs.filter((j: any) => j.status === 'SUCCESS'));
      }
    } catch (err) {
      console.error("Failed to load Media Asset telemetry data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssetsAndMetrics();
    const interval = setInterval(fetchAssetsAndMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCustomGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const payload = {
        assetType: customAssetType,
        title: customTitle,
        prompt: customPrompt,
        content: customContent,
        provider: selectedProvider,
        voiceProfile: selectedVoice,
        language: 'en-US'
      };

      const res = await fetch('/api/media-assets/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setCustomPrompt("");
        setCustomContent("");
        fetchAssetsAndMetrics();
        if (data.asset) {
          setActiveAssetId(data.asset.assetId);
        }
      }
    } catch (err) {
      console.error("Error generating media asset", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleJobCompile = async (jobId: string) => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/media-assets/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });
      const data = await res.json();
      if (data.success) {
        fetchAssetsAndMetrics();
      }
    } catch (err) {
      console.error("Error compiling job media", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // S2: tombol hapus hanya membuka modal konfirmasi; penghapusan jalan
  // setelah pengguna menekan "Ya, hapus aset" di modal (executeDelete).
  const handleDelete = (id: string) => {
    setPendingDeleteId(id);
  };

  const executeDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/media-assets/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (activeAssetId === id) {
          setActiveAssetId(null);
        }
        fetchAssetsAndMetrics();
      }
    } catch (err) {
      console.error("Error deleting asset", err);
    }
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const activeAsset = assets.find(a => a.assetId === activeAssetId);

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="media-assets-root">
      {/* S2: modal konfirmasi hapus aset media (pengganti window.confirm). */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Hapus aset media?"
        message="Aset ini akan dihapus permanen dari registry dan tidak bisa dikembalikan."
        confirmLabel="Ya, hapus aset"
        onConfirm={() => {
          const id = pendingDeleteId;
          setPendingDeleteId(null);
          if (id) void executeDelete(id);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
      
      {/* Upper Metrics Analytics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Registered Media Assets</span>
          <span className="text-2xl font-extrabold text-white">{metrics.totalAssets}</span>
          <div className="absolute right-3 bottom-3 text-slate-800">
            <Layers className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-cyan-400">Thumbnails (Imagen)</span>
          <span className="text-2xl font-extrabold text-cyan-400">{metrics.thumbnailCount}</span>
          <div className="absolute right-3 bottom-3 text-cyan-950">
            <ImageIcon className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-purple-400">Audio Narrations</span>
          <span className="text-2xl font-extrabold text-purple-400">{metrics.voiceCount}</span>
          <div className="absolute right-3 bottom-3 text-purple-950">
            <Mic className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-emerald-400">SRT Subtitles</span>
          <span className="text-2xl font-extrabold text-emerald-400">{metrics.subtitleCount}</span>
          <div className="absolute right-3 bottom-3 text-emerald-950">
            <FileText className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden col-span-2 md:col-span-1">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-amber-400">Total Build Time</span>
          <span className="text-2xl font-extrabold text-amber-400">{(metrics.totalGenerationTime / 1000).toFixed(1)}s</span>
          <div className="absolute right-3 bottom-3 text-amber-950">
            <Clock className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Main UI Header Banner */}
      <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-16 bg-purple-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-mono tracking-widest text-purple-400 font-bold block">Production-Ready Synthesis</span>
              <h2 className="text-2xl font-black text-white tracking-tight">AI Media Asset Generation Engine</h2>
              <p className="text-xs text-slate-400 mt-1">Transform Content Factory scripts and prompts into actual high-resolution graphics, voice narration audios, and timed subtitle assets.</p>
            </div>
          </div>
        </div>

        {/* Quick Compile Linker Form */}
        {factoryJobs.length > 0 && (
          <div className="mt-6 pt-6 border-t border-white/5">
            <label className="text-[10px] uppercase font-mono tracking-wider text-purple-400 block mb-2 font-bold flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Compile media suite from finished Content Factory Job</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-3 max-w-4xl">
              <select 
                className="flex-1 bg-slate-950 border border-white/10 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-purple-500 transition"
                id="cf-job-selector"
              >
                {factoryJobs.map(job => (
                  <option key={job.id} value={job.id}>
                    [{job.id}] {job.output.ideaResult?.videoTitle || job.input.topicHint || "Untitled Video Theme"}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  const selectEl = document.getElementById('cf-job-selector') as HTMLSelectElement;
                  if (selectEl) {
                    handleJobCompile(selectEl.value);
                  }
                }}
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-black px-6 py-3 rounded-xl transition shadow-lg shadow-purple-500/10 active:scale-98 cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 fill-white" />
                )}
                <span>COMPILE JOB MEDIA</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Workspace split columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left column: Generator panel & Assets registry list */}
        <div className="lg:col-span-1 space-y-6">

          {/* Asset generator form */}
          <div className="bg-slate-950/40 border border-white/5 p-5 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold text-white uppercase tracking-tight">Manual Asset Renderer</span>
            </div>

            <form onSubmit={handleCustomGenerate} className="space-y-4 text-xs">
              <div>
                <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Asset Category</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-white/5">
                  <button 
                    type="button"
                    onClick={() => {
                      setCustomAssetType('THUMBNAIL');
                      setSelectedProvider('Gemini Imagen 3');
                    }}
                    className={`py-1.5 rounded text-[10px] font-bold transition ${customAssetType === 'THUMBNAIL' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/25' : 'text-slate-400'}`}
                  >
                    Thumbnail
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setCustomAssetType('VOICE');
                      setSelectedProvider('ElevenLabs v2');
                    }}
                    className={`py-1.5 rounded text-[10px] font-bold transition ${customAssetType === 'VOICE' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/25' : 'text-slate-400'}`}
                  >
                    Audio Voice
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setCustomAssetType('SUBTITLE');
                    }}
                    className={`py-1.5 rounded text-[10px] font-bold transition ${customAssetType === 'SUBTITLE' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/25' : 'text-slate-400'}`}
                  >
                    Subtitle
                  </button>
                </div>
              </div>

              {customAssetType === 'THUMBNAIL' && (
                <>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Thumbnail Concept Prompt</label>
                    <textarea 
                      value={customPrompt}
                      onChange={e => setCustomPrompt(e.target.value)}
                      placeholder="Describe the background scene, aesthetic, layout, etc."
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 h-16 focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Overlay Display Title</label>
                    <input 
                      type="text"
                      value={customTitle}
                      onChange={e => setCustomTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Engine Provider</label>
                    <select 
                      value={selectedProvider} 
                      onChange={e => setSelectedProvider(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="Gemini Imagen 3">Gemini Imagen 3</option>
                      <option value="Stability AI Diffusion">Stability AI Diffusion</option>
                      <option value="DALL-E 3 Max">DALL-E 3 Max</option>
                      <option value="Midjourney v6 Core">Midjourney v6 Core</option>
                    </select>
                  </div>
                </>
              )}

              {customAssetType === 'VOICE' && (
                <>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Audio Voice Dialogue Script</label>
                    <textarea 
                      value={customContent}
                      onChange={e => setCustomContent(e.target.value)}
                      placeholder="Type narration script dialogue text..."
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 h-20 focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Synthesis Voice Profile</label>
                    <select 
                      value={selectedVoice} 
                      onChange={e => setSelectedVoice(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="Nate (Professional Tech)">Nate (Professional Tech) - Deep Male</option>
                      <option value="Rachel (Warm Professional)">Rachel (Warm Professional) - Friendly Female</option>
                      <option value="Antoni (Crisp Narrator)">Antoni (Crisp Narrator) - Formal Male</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">TTS Engine Provider</label>
                    <select 
                      value={selectedProvider} 
                      onChange={e => setSelectedProvider(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="ElevenLabs v2">ElevenLabs v2 Neural</option>
                      <option value="OpenAI Speech">OpenAI TTS Core</option>
                      <option value="Google Cloud TTS">Google Cloud Text-to-Speech</option>
                    </select>
                  </div>
                </>
              )}

              {customAssetType === 'SUBTITLE' && (
                <>
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Subtitles Draft Content</label>
                    <textarea 
                      value={customContent}
                      onChange={e => setCustomContent(e.target.value)}
                      placeholder="Paste speech narrative block to format timing..."
                      className="w-full bg-slate-900 border border-white/5 text-slate-200 rounded-lg p-2.5 h-24 focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold py-2.5 rounded-xl cursor-pointer transition active:scale-98 disabled:opacity-50"
              >
                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-slate-950" />}
                <span>{isGenerating ? "COMPILE RUN..." : "COMPILE AI ASSET"}</span>
              </button>
            </form>
          </div>

          {/* Registered Registry History */}
          <div className="bg-slate-955/40 border border-white/5 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-tight">Media Registry Registry</span>
              <span className="text-[9px] font-mono text-slate-500">{assets.length} items</span>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-purple-400 mb-2" />
                <span>Synchronizing media database...</span>
              </div>
            ) : assets.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No generated media assets registered. Launch the compiler above to create assets.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {assets.map(asset => {
                  const isActive = activeAssetId === asset.assetId;
                  return (
                    <div
                      key={asset.assetId}
                      onClick={() => setActiveAssetId(asset.assetId)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition relative group ${
                        isActive ? 'bg-purple-500/5 border-purple-500/35' : 'bg-slate-900/30 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1.5">
                        <div className="flex items-center gap-1.5">
                          {asset.assetType === 'THUMBNAIL' && <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />}
                          {asset.assetType === 'VOICE' && <Mic className="w-3.5 h-3.5 text-purple-400" />}
                          {asset.assetType === 'SUBTITLE' && <FileText className="w-3.5 h-3.5 text-emerald-400" />}
                          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">{asset.assetType}</span>
                        </div>
                        <span className="text-[8px] font-mono bg-purple-500/10 border border-purple-500/20 px-1.5 py-0.5 rounded text-purple-400 uppercase font-extrabold">READY</span>
                      </div>

                      <h4 className="text-xs font-semibold text-slate-200 truncate pr-6">
                        {asset.metadata?.title || asset.metadata?.topic || asset.ownerJob}
                      </h4>

                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mt-2.5 pt-2 border-t border-white/5">
                        <span>{(asset.generationTime / 1000).toFixed(1)}s</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-450">{asset.provider}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(asset.assetId);
                            }}
                            className="text-slate-550 hover:text-rose-400 p-0.5 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                            title="Delete Asset"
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

        {/* Right Columns: Active Asset Workspace and Interactive Review Workspace */}
        <div className="lg:col-span-2 space-y-6">
          {activeAsset ? (
            <div className="bg-slate-950/40 border border-white/5 p-6 rounded-2xl space-y-6">
              
              {/* Asset Header Details */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4 bg-transparent">
                <div>
                  <div className="flex items-center gap-2">
                    {activeAsset.assetType === 'THUMBNAIL' && <ImageIcon className="w-4 h-4 text-cyan-400" />}
                    {activeAsset.assetType === 'VOICE' && <Mic className="w-4 h-4 text-purple-400" />}
                    {activeAsset.assetType === 'SUBTITLE' && <FileText className="w-4 h-4 text-emerald-400" />}
                    <span className="text-[9px] uppercase font-mono text-purple-400 font-extrabold tracking-wider">{activeAsset.assetType} REGISTER PORT</span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">
                    {activeAsset.metadata?.title || activeAsset.metadata?.topic || "Custom On-Demand Asset Compilation"}
                  </h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] font-mono text-slate-500 mt-2.5">
                    <span>ASSET_ID: <strong className="text-slate-300">{activeAsset.assetId}</strong></span>
                    <span>OWNER_JOB: <strong className="text-slate-300">{activeAsset.ownerJob}</strong></span>
                    <span>TIMESTAMP: <strong className="text-slate-300">{new Date(activeAsset.generationTimestamp).toLocaleString()}</strong></span>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(activeAsset.assetId)}
                  className="inline-flex items-center gap-1 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>DELETE</span>
                </button>
              </div>

              {/* Interactive Preview Canvas Panels */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">Interactive Media Canvas Preview</span>

                {/* THUMBNAIL INTERACTIVE CANVAS VIEW */}
                {activeAsset.assetType === 'THUMBNAIL' && (
                  <div className="space-y-4">
                    <div className="bg-slate-950 border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative group aspect-video flex items-center justify-center">
                      <img 
                        src={activeAsset.storagePath} 
                        alt="Rendered Tech Thumbnail SVG" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center gap-3">
                        <button 
                          onClick={() => copyText(activeAsset.storagePath, 'uri')}
                          className="px-4 py-2 bg-slate-900 border border-white/10 text-xs text-white rounded-xl hover:bg-slate-850 flex items-center gap-2 font-bold cursor-pointer transition active:scale-95"
                        >
                          {copiedKey === 'uri' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                          <span>Copy Data URI</span>
                        </button>
                      </div>
                    </div>

                    {/* Metadata specs */}
                    <div className="grid grid-cols-3 gap-4 p-4 bg-slate-950/60 rounded-xl border border-white/5 text-xs">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Image Provider</span>
                        <span className="font-bold text-white">{activeAsset.provider}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Render Resolution</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.resolution || "1280x720"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Compile Duration</span>
                        <span className="font-bold text-white">{(activeAsset.generationTime / 1000).toFixed(2)}s</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* VOICE INTERACTIVE AUDIO PLAYER */}
                {activeAsset.assetType === 'VOICE' && (
                  <div className="space-y-4">
                    <div className="p-6 bg-slate-950 border border-white/5 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-2xl">
                      <div className="p-4 bg-purple-500/10 border border-purple-500/25 text-purple-400 rounded-full animate-pulse">
                        <Music className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-100">Compiled Speech Commentary Audio Block</h4>
                        <p className="text-xs text-slate-500 mt-1">Ready for interactive validation listening and production scheduler queue submission.</p>
                      </div>

                      {/* Actual Native Audio controls */}
                      <audio 
                        controls 
                        src={activeAsset.storagePath} 
                        className="w-full max-w-md accent-purple-500"
                      />
                    </div>

                    {/* Metadata specs */}
                    <div className="grid grid-cols-4 gap-4 p-4 bg-slate-950/60 rounded-xl border border-white/5 text-xs">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">TTS Provider</span>
                        <span className="font-bold text-white">{activeAsset.provider}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Voice Profile</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.voiceProfile || "Antoni"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Audio Duration</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.duration || 0} seconds</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Format Spec</span>
                        <span className="font-bold text-white">MPEG Audio (.mp3)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUBTITLE TIMED TEXT TRANSCRIPT */}
                {activeAsset.assetType === 'SUBTITLE' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      
                      {/* SRT View */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center bg-transparent">
                          <span className="text-[10px] font-mono text-slate-500 uppercase">SubRip Format (.SRT)</span>
                          <button 
                            onClick={() => copyText(activeAsset.metadata?.srtContent || "", 'srt')}
                            className="p-1 bg-slate-900 border border-white/10 rounded text-slate-400 hover:text-white transition cursor-pointer text-[10px] flex items-center gap-1"
                          >
                            {copiedKey === 'srt' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                            <span>Copy SRT</span>
                          </button>
                        </div>
                        <pre className="p-4 bg-slate-950 border border-white/5 rounded-xl font-mono text-[10px] text-slate-300 h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                          {activeAsset.metadata?.srtContent || "No SRT timing track parsed."}
                        </pre>
                      </div>

                      {/* VTT View */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center bg-transparent">
                          <span className="text-[10px] font-mono text-slate-500 uppercase">WebVTT Format (.VTT)</span>
                          <button 
                            onClick={() => copyText(activeAsset.metadata?.vttContent || "", 'vtt')}
                            className="p-1 bg-slate-900 border border-white/10 rounded text-slate-400 hover:text-white transition cursor-pointer text-[10px] flex items-center gap-1"
                          >
                            {copiedKey === 'vtt' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                            <span>Copy VTT</span>
                          </button>
                        </div>
                        <pre className="p-4 bg-slate-950 border border-white/5 rounded-xl font-mono text-[10px] text-slate-300 h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                          {activeAsset.metadata?.vttContent || "No VTT timing track parsed."}
                        </pre>
                      </div>

                    </div>

                    {/* Metadata specs */}
                    <div className="grid grid-cols-3 gap-4 p-4 bg-slate-950/60 rounded-xl border border-white/5 text-xs">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Total Timing Cues</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.cueCount || 0} Sub-blocks</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Cues Language</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.language || "en-US"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-mono text-slate-500 block mb-0.5">Sequence Duration</span>
                        <span className="font-bold text-white">{activeAsset.metadata?.duration || 0} seconds</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* TELEMETRY ENGINE LOGGER */}
              <div className="space-y-2 pt-4 border-t border-white/5 font-mono text-[10px]">
                <div className="flex items-center gap-1.5 uppercase font-bold text-slate-500">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Media Compiler Audit Logs</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-white/5 text-slate-400 space-y-1">
                  <div className="flex gap-2 text-[10px]">
                    <span className="text-slate-550">[{new Date(activeAsset.generationTimestamp).toLocaleTimeString()}]</span>
                    <span className="text-purple-400 font-bold">INFO</span>
                    <span>Connecting renderer engine: {activeAsset.provider}</span>
                  </div>
                  <div className="flex gap-2 text-[10px]">
                    <span className="text-slate-550">[{new Date(new Date(activeAsset.generationTimestamp).getTime() + 100).toLocaleTimeString()}]</span>
                    <span className="text-purple-400 font-bold">INFO</span>
                    <span>Synthesizing parameters for asset id: {activeAsset.assetId}</span>
                  </div>
                  <div className="flex gap-2 text-[10px]">
                    <span className="text-slate-550">[{new Date(new Date(activeAsset.generationTimestamp).getTime() + activeAsset.generationTime).toLocaleTimeString()}]</span>
                    <span className="text-emerald-400 font-bold">SUCCESS</span>
                    <span>Asset compiled and committed to app_db.json successfully! (Duration: {activeAsset.generationTime}ms)</span>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-950/30 border border-white/10 p-12 rounded-2xl flex flex-col justify-center items-center text-center h-[420px] text-slate-400 space-y-3">
              <Layers className="w-10 h-10 text-slate-700 animate-pulse" />
              <div>
                <h4 className="font-bold text-white text-sm">Select a Compiled Asset</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">Select a compiled thumbnail, voice narration, or subtitle timeline track from the list on the left to preview it interactively.</p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
