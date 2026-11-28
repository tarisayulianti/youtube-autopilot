import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { 
  Sparkles, 
  RefreshCw, 
  Trash2, 
  Play, 
  XCircle, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowRight, 
  Terminal, 
  Copy, 
  Check, 
  Compass, 
  BookOpen, 
  Target, 
  FileText, 
  Globe, 
  Image, 
  Mic, 
  MessageSquare, 
  Code,
  ListOrdered,
  Workflow
} from "lucide-react";

interface ContentFactoryProps {
  videos: {
    id: string;
    title: string;
    category: string;
    views: number;
    ctr: number;
  }[];
}

interface ContentFactoryJob {
  id: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  progress: number;
  currentStage: string;
  duration: number;
  createdAt: string;
  updatedAt: string;
  error?: string | null;
  history: Array<{
    id: string;
    stage: string;
    timestamp: string;
    status: string;
    message: string;
  }>;
  input: {
    topicHint?: string;
    targetKeywords?: string[];
    channelId: string;
    strategy?: string;
  };
  output: {
    trendResult?: {
      trendingScore: number | null;
      marketInterest: string;
      keywords: string[];
    };
    researchResult?: {
      summary: string;
      targetAudience: string;
      contentAngle: string;
    };
    ideaResult?: {
      videoTitle: string;
      rawIdeas?: string[];
    };
    scriptResult?: {
      scriptContent: string;
    };
    seoResult?: {
      longDescription: string;
      seoKeywords: string[];
      hashtags: string[];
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
    manifestResult?: {
      renderManifest: {
        resolution: string;
        fps: number;
        assets: Array<{ type: string; src: string; start: number; duration: number }>;
      };
    };
  };
}

export default function ContentFactoryTab({ videos }: ContentFactoryProps) {
  const [jobs, setJobs] = useState<ContentFactoryJob[]>([]);
  const [metrics, setMetrics] = useState({
    totalJobs: 0,
    pendingJobs: 0,
    runningJobs: 0,
    successJobs: 0,
    failedJobs: 0,
    activeWorkflow: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  
  // Form States
  const [topicHint, setTopicHint] = useState("Scale-to-Zero Serverless DB Deployments");
  const [targetKeywords, setTargetKeywords] = useState("postgresql, cloud computing, serverless, scale to zero");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("research");
  // S2: id job yang menunggu konfirmasi hapus di modal (bukan popup native).
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Load jobs and metrics
  const fetchJobsAndMetrics = async () => {
    try {
      const jobsRes = await fetch('/api/content-factory/jobs');
      const jobsData = await jobsRes.json();
      if (jobsData.success) {
        setJobs(jobsData.jobs);
        
        // If there's no active job selected yet, pick the first one
        if (jobsData.jobs.length > 0 && !activeJobId) {
          setActiveJobId(jobsData.jobs[0].id);
        }
      }

      const metricsRes = await fetch('/api/content-factory/status');
      const metricsData = await metricsRes.json();
      if (metricsData.success) {
        setMetrics(metricsData.metrics);
      }
    } catch (err) {
      console.error("Error fetching content factory data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsAndMetrics();
    // Poll every 2 seconds for live progress tracking
    const interval = setInterval(fetchJobsAndMetrics, 2000);
    return () => clearInterval(interval);
  }, [activeJobId]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicHint.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/content-factory/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicHint,
          targetKeywords: targetKeywords.split(',').map(k => k.trim()).filter(Boolean),
          channelId: 'channel-001',
          strategy: 'AUTOMATIC'
        })
      });
      const data = await res.json();
      if (data.success) {
        setActiveJobId(data.job.id);
        fetchJobsAndMetrics();
      }
    } catch (err) {
      console.error("Error launching pipeline", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = async (id: string) => {
    try {
      const res = await fetch(`/api/content-factory/job/${id}/retry`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchJobsAndMetrics();
      }
    } catch (err) {
      console.error("Error retrying job", err);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const res = await fetch(`/api/content-factory/job/${id}/cancel`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchJobsAndMetrics();
      }
    } catch (err) {
      console.error("Error cancelling job", err);
    }
  };

  // S2: tombol hapus hanya membuka modal konfirmasi; penghapusan jalan
  // setelah pengguna menekan "Ya, hapus job" di modal (executeDelete).
  const handleDelete = (id: string) => {
    setPendingDeleteId(id);
  };

  const executeDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/content-factory/job/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (activeJobId === id) {
          setActiveJobId(null);
        }
        fetchJobsAndMetrics();
      }
    } catch (err) {
      console.error("Error deleting job", err);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const activeJob = jobs.find(j => j.id === activeJobId);

  // Stepper order for visualization
  const stepperStages = [
    { key: 'TREND_ANALYSIS', name: 'Trend Discovery', icon: Compass },
    { key: 'TOPIC_RESEARCH', name: 'Topic Research', icon: BookOpen },
    { key: 'CONTENT_IDEA', name: 'Angle & Titles', icon: Target },
    { key: 'SCRIPT_GENERATION', name: 'Video Script', icon: FileText },
    { key: 'SEO_OPTIMIZATION', name: 'SEO Metadata', icon: Globe },
    { key: 'THUMBNAIL_PROMPT', name: 'Thumbnail Art', icon: Image },
    { key: 'VOICE_NARRATION', name: 'Voice Script', icon: Mic },
    { key: 'SUBTITLE_DRAFT', name: 'Subtitles SRT', icon: MessageSquare },
    { key: 'RENDER_MANIFEST', name: 'Render Layout', icon: Code }
  ];

  const getStageStatus = (job: ContentFactoryJob, stageKey: string) => {
    if (job.status === 'SUCCESS') return 'success';
    
    const activeStageIndex = stepperStages.findIndex(s => s.key === job.currentStage);
    const currentStageIndex = stepperStages.findIndex(s => s.key === stageKey);

    if (activeStageIndex === -1) {
      return job.status === 'FAILED' ? 'failed' : 'pending';
    }

    if (currentStageIndex < activeStageIndex) return 'success';
    if (currentStageIndex === activeStageIndex) {
      return job.status === 'FAILED' ? 'failed' : 'running';
    }
    return 'pending';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="content-factory-root">
      {/* S2: modal konfirmasi hapus job (pengganti window.confirm). */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Hapus job Content Factory?"
        message="Job ini akan dihapus permanen dari database dan tidak bisa dikembalikan."
        confirmLabel="Ya, hapus job"
        onConfirm={() => {
          const id = pendingDeleteId;
          setPendingDeleteId(null);
          if (id) void executeDelete(id);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
      
      {/* Dynamic Upper Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Total Factory Jobs</span>
          <span className="text-2xl font-extrabold text-white">{metrics.totalJobs}</span>
          <div className="absolute right-3 bottom-3 text-slate-800">
            <Workflow className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-550 block mb-1 text-cyan-400 font-bold">Active Engines</span>
          <span className="text-2xl font-extrabold text-cyan-400">{metrics.runningJobs}</span>
          <div className="absolute right-3 bottom-3 text-cyan-950">
            <RefreshCw className="w-8 h-8 animate-spin" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-emerald-400">Assets Compiled</span>
          <span className="text-2xl font-extrabold text-emerald-400">{metrics.successJobs}</span>
          <div className="absolute right-3 bottom-3 text-emerald-950">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-rose-400">Failed Pipelines</span>
          <span className="text-2xl font-extrabold text-rose-400">{metrics.failedJobs}</span>
          <div className="absolute right-3 bottom-3 text-rose-950">
            <AlertCircle className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden col-span-2 md:col-span-1">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 text-amber-400">Queue Integration</span>
          <span className="text-xs font-bold text-amber-400 block mt-1.5 uppercase font-mono tracking-widest">100% AUTOMATIC</span>
        </div>
      </div>

      {/* Title & Dispatch Panel */}
      <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-16 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-mono tracking-widest text-cyan-400 font-bold block">Autonomous AI Content Suite</span>
              <h2 className="text-2xl font-black text-white tracking-tight">AI Content Factory Dashboard</h2>
              <p className="text-xs text-slate-400 mt-1">Design, research, optimize, translate and schedule complete video production assets autonomously before entering the Publishing Pipeline.</p>
            </div>
          </div>
        </div>

        {/* Generate / Dispatch Form */}
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
          <div className="md:col-span-2">
            <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1.5 font-bold">Topic Theme / Concept Hint</label>
            <input 
              type="text" 
              value={topicHint}
              onChange={e => setTopicHint(e.target.value)}
              placeholder="e.g. Build an Autonomous Agent Router with zero bloated frameworks"
              className="w-full bg-slate-950 border border-white/10 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-cyan-500 transition"
              required
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1.5 font-bold">Target SEO Keywords</label>
            <input 
              type="text" 
              value={targetKeywords}
              onChange={e => setTargetKeywords(e.target.value)}
              placeholder="e.g. gemini, ai agent, code tutorial"
              className="w-full bg-slate-950 border border-white/10 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-cyan-500 transition"
            />
          </div>
          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              disabled={isSubmitting || metrics.runningJobs > 1}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black px-6 py-3 rounded-xl transition shadow-lg shadow-cyan-500/10 active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-slate-950" />
              )}
              <span>{isSubmitting ? "DISPATCHING WORKFLOW..." : "DISPATCH AI ASSETS COMPILER"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Main split dashboard workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Job History */}
        <div className="lg:col-span-1 bg-slate-950/40 border border-white/5 p-4 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-white uppercase tracking-tight">Compilation Runs</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">History Records</span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-550 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-500" />
              <span className="text-xs">Loading factory database...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No active or historical compiler runs found. Use the dispatcher above to initiate your first AI Assets Pipeline.
            </div>
          ) : (
            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
              {jobs.map(job => {
                const isActive = activeJobId === job.id;
                return (
                  <div 
                    key={job.id}
                    onClick={() => setActiveJobId(job.id)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer text-left relative group ${
                      isActive 
                        ? 'bg-cyan-500/5 border-cyan-500/30 shadow-lg shadow-cyan-500/5' 
                        : 'bg-slate-900/30 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-mono text-slate-450 block truncate max-w-[120px]">{job.id}</span>
                      <div className="flex items-center gap-1.5">
                        {job.status === 'SUCCESS' && (
                          <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase font-bold">SUCCESS</span>
                        )}
                        {job.status === 'RUNNING' && (
                          <span className="text-[8px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full uppercase font-bold animate-pulse">RUNNING</span>
                        )}
                        {job.status === 'PENDING' && (
                          <span className="text-[8px] font-mono bg-slate-800 text-slate-400 border border-white/10 px-2 py-0.5 rounded-full uppercase font-bold">PENDING</span>
                        )}
                        {job.status === 'FAILED' && (
                          <span className="text-[8px] font-mono bg-rose-500/10 text-rose-450 border border-rose-500/20 px-2 py-0.5 rounded-full uppercase font-bold">FAILED</span>
                        )}
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-slate-200 line-clamp-2 mb-2">{job.input.topicHint}</h4>

                    {/* Progress Slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[8px] font-mono text-slate-500">
                        <span>PIPELINE PROGRESS</span>
                        <span>{job.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            job.status === 'FAILED' ? 'bg-rose-500' : 'bg-cyan-400'
                          }`}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono mt-3 pt-2.5 border-t border-white/5">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {(job.duration / 1000).toFixed(1)}s</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(job.id);
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1 opacity-0 group-hover:opacity-100 transition duration-150 cursor-pointer"
                        title="Delete Run Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column (span-2): Active Job Workspace */}
        <div className="lg:col-span-2 space-y-6">
          {activeJob ? (
            <div className="bg-slate-950/40 border border-white/5 p-6 rounded-2xl space-y-6">
              
              {/* Active Header summary */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4.5 bg-transparent">
                <div>
                  <span className="text-[9px] uppercase font-mono text-cyan-400 font-bold block mb-1">PROSECUTING LIVE COMPILATION</span>
                  <h3 className="text-base font-black text-white">{activeJob.input.topicHint}</h3>
                  <div className="flex gap-4 text-[9px] font-mono text-slate-500 mt-2">
                    <span>JOB_ID: <strong className="text-slate-350">{activeJob.id}</strong></span>
                    <span>ELAPSED: <strong className="text-slate-350">{(activeJob.duration / 1000).toFixed(1)}s</strong></span>
                  </div>
                </div>

                {/* Operator Actions for Active Job */}
                <div className="flex items-center gap-2">
                  {activeJob.status === 'FAILED' && (
                    <button 
                      onClick={() => handleRetry(activeJob.id)}
                      className="inline-flex items-center gap-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>RETRY COMPILER</span>
                    </button>
                  )}
                  {(activeJob.status === 'RUNNING' || activeJob.status === 'PENDING') && (
                    <button 
                      onClick={() => handleCancel(activeJob.id)}
                      className="inline-flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-450 text-[10px] font-bold px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>ABORT PIPELINE</span>
                    </button>
                  )}
                  <button 
                    onClick={() => handleDelete(activeJob.id)}
                    className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>PURGE</span>
                  </button>
                </div>
              </div>

              {/* PIPELINE STEPPER VISUALIZATION */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">PIPELINE EXECUTION PIPES</span>
                <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
                  {stepperStages.map((stage, idx) => {
                    const status = getStageStatus(activeJob, stage.key);
                    const Icon = stage.icon;
                    return (
                      <div 
                        key={stage.key}
                        className={`p-2 rounded-xl border flex flex-col items-center text-center justify-between min-h-[75px] transition-all relative ${
                          status === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                          status === 'running' ? 'bg-cyan-500/5 border-cyan-500/35 text-cyan-400 shadow-md shadow-cyan-500/5 scale-102 font-bold animate-pulse' :
                          status === 'failed' ? 'bg-rose-500/5 border-rose-500/20 text-rose-400' :
                          'bg-slate-900/10 border-white/5 text-slate-500'
                        }`}
                      >
                        <div className="absolute top-1 left-1.5 text-[8px] font-mono opacity-50">#{idx+1}</div>
                        <Icon className="w-4 h-4 my-1.5 shrink-0" />
                        <div className="text-[8px] font-bold uppercase tracking-tight leading-none mt-1 line-clamp-2">{stage.name}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PIPELINE ERROR REPORT */}
              {activeJob.error && (
                <div className="bg-rose-500/5 border border-rose-500/20 p-3.5 rounded-xl flex gap-3 text-xs leading-normal text-rose-400">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <span className="font-extrabold block uppercase text-[9px] tracking-wider mb-0.5">Terminal Compilation Error</span>
                    <p className="font-mono text-[11px]">{activeJob.error}</p>
                  </div>
                </div>
              )}

              {/* ASSETS WORKSPACE EXPLORER */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-transparent">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">Generated Asset Explorer</span>
                  
                  {/* Asset Category selectors */}
                  <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-lg border border-white/5">
                    <button 
                      onClick={() => setActiveTab('research')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'research' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Research
                    </button>
                    <button 
                      onClick={() => setActiveTab('concept')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'concept' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                      disabled={!activeJob.output.ideaResult}
                    >
                      Ideas
                    </button>
                    <button 
                      onClick={() => setActiveTab('script')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'script' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                      disabled={!activeJob.output.scriptResult}
                    >
                      Script
                    </button>
                    <button 
                      onClick={() => setActiveTab('seo')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'seo' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                      disabled={!activeJob.output.seoResult}
                    >
                      SEO
                    </button>
                    <button 
                      onClick={() => setActiveTab('narrative')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'narrative' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                      disabled={!activeJob.output.voiceResult && !activeJob.output.subtitleResult}
                    >
                      A/V Suite
                    </button>
                    <button 
                      onClick={() => setActiveTab('manifest')}
                      className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition cursor-pointer ${activeTab === 'manifest' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                      disabled={!activeJob.output.manifestResult}
                    >
                      Render Map
                    </button>
                  </div>
                </div>

                {/* Sub Tab Panel Viewports */}
                <div className="bg-slate-950/70 border border-white/5 p-4 rounded-xl min-h-[220px]">
                  
                  {/* Research Tab */}
                  {activeTab === 'research' && (
                    <div className="space-y-4">
                      {activeJob.output.researchResult ? (
                        <div className="space-y-4 text-xs">
                          <div>
                            <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Research Summary</span>
                            <p className="text-slate-300 leading-relaxed pr-2">{activeJob.output.researchResult.summary}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/5">
                            <div>
                              <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Target Audience</span>
                              <p className="text-slate-300 leading-relaxed">{activeJob.output.researchResult.targetAudience}</p>
                            </div>
                            <div>
                              <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Content Angle</span>
                              <p className="text-slate-300 leading-relaxed font-semibold italic">"{activeJob.output.researchResult.contentAngle}"</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-xs">
                          <Compass className="w-8 h-8 text-slate-700 animate-spin mb-2" />
                          <span>Waiting for Research Stage to complete...</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Ideas Tab */}
                  {activeTab === 'concept' && (
                    <div className="space-y-4 text-xs">
                      {activeJob.output.ideaResult ? (
                        <div className="space-y-4">
                          <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl relative group">
                            <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Primary Video Title (Resolved)</span>
                            <p className="text-sm font-extrabold text-white leading-normal pr-12">{activeJob.output.ideaResult.videoTitle}</p>
                            <button 
                              onClick={() => copyToClipboard(activeJob.output.ideaResult!.videoTitle, 'title')}
                              className="absolute right-3 top-3 p-1 bg-slate-900 border border-white/10 rounded text-slate-400 hover:text-white transition cursor-pointer"
                            >
                              {copiedKey === 'title' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          {activeJob.output.ideaResult.rawIdeas && activeJob.output.ideaResult.rawIdeas.length > 0 && (
                            <div>
                              <span className="text-[9px] uppercase font-mono text-slate-500 block font-bold mb-1.5">Alternative Brainstormed concepts</span>
                              <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
                                {activeJob.output.ideaResult.rawIdeas.map((idea, idx) => (
                                  <li key={idx} className="leading-normal">{idea}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-550">Ideas not generated yet.</div>
                      )}
                    </div>
                  )}

                  {/* Script Tab */}
                  {activeTab === 'script' && (
                    <div className="space-y-3">
                      {activeJob.output.scriptResult ? (
                        <div className="relative group">
                          <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-2">Final Video Script Block</span>
                          <button 
                            onClick={() => copyToClipboard(activeJob.output.scriptResult!.scriptContent, 'script')}
                            className="absolute right-3 top-6 p-1.5 bg-slate-900 border border-white/10 rounded text-slate-400 hover:text-white transition cursor-pointer"
                            title="Copy script"
                          >
                            {copiedKey === 'script' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <pre className="p-4 bg-slate-950 border border-white/5 rounded-xl font-mono text-[10px] text-slate-300 overflow-y-auto max-h-[300px] whitespace-pre-wrap leading-relaxed pr-12 select-all">
                            {activeJob.output.scriptResult.scriptContent}
                          </pre>
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-550 font-mono text-xs">Waiting for Script Composer Stage...</div>
                      )}
                    </div>
                  )}

                  {/* SEO Tab */}
                  {activeTab === 'seo' && (
                    <div className="space-y-4 text-xs">
                      {activeJob.output.seoResult ? (
                        <div className="space-y-4">
                          <div className="relative">
                            <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Optimized Long Description</span>
                            <button 
                              onClick={() => copyToClipboard(activeJob.output.seoResult!.longDescription, 'desc')}
                              className="absolute right-2 top-0 p-1 bg-slate-900 border border-white/10 rounded text-slate-400 hover:text-white transition cursor-pointer"
                            >
                              {copiedKey === 'desc' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                            <textarea 
                              readOnly 
                              value={activeJob.output.seoResult.longDescription}
                              className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 h-24 font-sans text-[11px] text-slate-300 focus:outline-none resize-none mt-1"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/5">
                            <div>
                              <span className="text-[9px] uppercase font-mono text-slate-500 block font-bold mb-1.5">SEO Discover Keywords</span>
                              <div className="flex flex-wrap gap-1.5">
                                {activeJob.output.seoResult.seoKeywords.map((tag, idx) => (
                                  <span key={idx} className="bg-slate-900 border border-white/10 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">{tag}</span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="text-[9px] uppercase font-mono text-slate-500 block font-bold mb-1.5">Social Hashtags</span>
                              <div className="flex flex-wrap gap-1.5">
                                {activeJob.output.seoResult.hashtags.map((hash, idx) => (
                                  <span key={idx} className="bg-cyan-500/5 border border-cyan-500/10 px-2 py-0.5 rounded text-[10px] font-mono text-cyan-400 font-bold">{hash}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-550">SEO optimizing results pending.</div>
                      )}
                    </div>
                  )}

                  {/* A/V Suite (Voice, Subtitles, Thumbnails) */}
                  {activeTab === 'narrative' && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeJob.output.voiceResult ? (
                          <div className="space-y-1.5">
                            <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold">Narration Sheet (Voice Script)</span>
                            <pre className="p-3 bg-slate-950 border border-white/5 rounded-lg font-mono text-[9px] text-slate-300 h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                              {activeJob.output.voiceResult.voiceScript}
                            </pre>
                          </div>
                        ) : (
                          <div className="p-4 bg-slate-900/20 border border-white/5 rounded-lg flex items-center justify-center text-slate-550 h-36">Voice script draft unavailable.</div>
                        )}

                        {activeJob.output.subtitleResult ? (
                          <div className="space-y-1.5">
                            <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold">SRT Subtitles Draft</span>
                            <pre className="p-3 bg-slate-950 border border-white/5 rounded-lg font-mono text-[9px] text-slate-300 h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                              {activeJob.output.subtitleResult.subtitleDraft}
                            </pre>
                          </div>
                        ) : (
                          <div className="p-4 bg-slate-900/20 border border-white/5 rounded-lg flex items-center justify-center text-slate-550 h-36">Subtitles file unavailable.</div>
                        )}
                      </div>

                      {activeJob.output.thumbnailResult && (
                        <div className="pt-3 border-t border-white/5">
                          <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-1">Thumbnail Concept Prompt</span>
                          <p className="text-slate-300 leading-normal bg-slate-950 p-2.5 rounded-lg border border-white/5 italic">
                            "{activeJob.output.thumbnailResult.thumbnailPrompt}"
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Render Manifest JSON Tab */}
                  {activeTab === 'manifest' && (
                    <div className="space-y-3">
                      {activeJob.output.manifestResult ? (
                        <div>
                          <span className="text-[9px] uppercase font-mono text-cyan-400 block font-bold mb-2">Video Render Timeline Manifest</span>
                          <pre className="p-4 bg-slate-950 border border-white/5 rounded-xl font-mono text-[10px] text-cyan-450 text-cyan-300 overflow-y-auto max-h-[220px] select-all">
                            {JSON.stringify(activeJob.output.manifestResult.renderManifest, null, 2)}
                          </pre>
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-550 font-mono text-xs">Timeline configuration uncompiled.</div>
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* TIMELINE AUDIT HISTORY */}
              <div className="space-y-2.5 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] tracking-wider">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Orchestrator Logs & Auditing</span>
                  </div>
                  <span className="text-[9px] font-mono">{activeJob.history.length} Event Loops</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-slate-400 space-y-1.5 max-h-[140px] overflow-y-auto">
                  {activeJob.history.map((entry, idx) => (
                    <div key={idx} className="flex justify-between items-start gap-4">
                      <div className="flex gap-2">
                        <span className="text-slate-500">[{new Date(entry.timestamp).toLocaleTimeString()}]</span>
                        <span className="text-cyan-500 font-bold">{entry.stage}</span>
                        <span className="text-slate-300">{entry.message}</span>
                      </div>
                      <span className={`font-bold ${entry.status === 'SUCCESS' ? 'text-emerald-400' : entry.status === 'FAILED' ? 'text-rose-450' : 'text-slate-500'}`}>{entry.status}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-950/30 border border-white/10 p-12 rounded-2xl flex flex-col justify-center items-center text-center h-[420px] text-slate-400 space-y-3">
              <Workflow className="w-10 h-10 text-slate-700 animate-pulse" />
              <div>
                <h4 className="font-bold text-white text-sm">Select a Compilation Job</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">Select a run record from the history panel on the left to display its active stepper visualization, generated video files, and system logs.</p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
