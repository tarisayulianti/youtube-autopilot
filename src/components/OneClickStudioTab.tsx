import React, { useState } from "react";
import { 
  Sparkles, 
  Play, 
  CheckCircle2, 
  Clock, 
  Video, 
  FileText, 
  Mic, 
  Image as ImageIcon, 
  Send, 
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Sliders,
  Youtube,
  Settings,
  Flame,
  Check,
  Layers,
  Calendar,
  AlertCircle
} from "lucide-react";

interface OneClickStudioTabProps {
  onNavigateToTab?: (tabId: string) => void;
  channelName?: string;
  mockModeActive?: boolean;
  onToggleMockMode?: () => void;
}

export default function OneClickStudioTab({
  onNavigateToTab,
  channelName = "Automated Creator Channel",
  mockModeActive = true,
  onToggleMockMode
}: OneClickStudioTabProps) {
  // State for generator
  const [topic, setTopic] = useState("");
  const [videoStyle, setVideoStyle] = useState("educational");
  const [duration, setDuration] = useState("short"); // 'short' (60s) or 'long' (8-10m)
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [generatedVideo, setGeneratedVideo] = useState<{
    title: string;
    description: string;
    tags: string[];
    hook: string;
    scriptOutline: string[];
    thumbnailPrompt: string;
    audioVoice: string;
    estimatedCTR: string;
    scheduleTime: string;
  } | null>(null);

  const [autopilotActive, setAutopilotActive] = useState(true);
  const [frequency, setFrequency] = useState("1_per_day");
  const [googleConnected, setGoogleConnected] = useState<boolean>(false);
  const [channelEmail, setChannelEmail] = useState<string>("");

  React.useEffect(() => {
    // Check Google Auth Status
    fetch("/api/connectors/google/status")
      .then(res => res.json())
      .then(data => {
        if (data?.connected) {
          setGoogleConnected(true);
        }
      })
      .catch(() => {});

    fetch("/api/connectors/google/profile")
      .then(res => res.json())
      .then(prof => {
        if (prof?.email) {
          setChannelEmail(prof.email);
        }
      })
      .catch(() => {});
  }, []);

  // Popular Trending Topics for 1-Click Select
  const suggestedTrends = [
    { title: "5 AI Tools Yang Bikin Kerjaan Beres Dalam 5 Menit", category: "Tech & AI", viralScore: "98% Viral" },
    { title: "Cara Mengatur Keuangan Gaji 5 Juta Agar Punya Rumah", category: "Finance", viralScore: "95% Viral" },
    { title: "Rahasia Produktivitas Orang Sukses Tanpa Burnout", category: "Self Growth", viralScore: "92% Viral" },
    { title: "Review Lengkap Gadget Paling Ditunggu Tahun Ini", category: "Gadgets", viralScore: "89% Viral" },
  ];

  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderedJobId, setRenderedJobId] = useState<string | null>(null);
  const [createdFactoryJobId, setCreatedFactoryJobId] = useState<string | null>(null);
  const [publishNotice, setPublishNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isQueueingPublish, setIsQueueingPublish] = useState<boolean>(false);
  const pollTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, []);

  const handleStartAutoGenerate = async () => {
    const selectedTopic = topic.trim() || "5 AI Tools Yang Bikin Kerjaan Beres Dalam 5 Menit";
    if (!topic.trim()) {
      setTopic(selectedTopic);
    }

    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }

    setPublishNotice(null);
    setIsGenerating(true);
    setCurrentStep(1);
    setGenerationLogs(["[1/5] Inisialisasi pipeline AI Content Factory & Riset Tren..."]);

    try {
      // 1. Trigger real backend Content Factory job
      const res = await fetch("/api/content-factory/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicHint: selectedTopic,
          channelId: "channel-001",
          targetKeywords: [selectedTopic, videoStyle, duration, "AI", "Tutorial"],
          strategy: (!mockModeActive && googleConnected) ? "YOUTUBE_API" : "SIMULATION"
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const jobId = data?.job?.id || data?.jobId;
      if (!jobId) {
        throw new Error("Job ID tidak dikembalikan oleh Content Factory.");
      }

      setCreatedFactoryJobId(jobId);

      // 2. Poll real singular endpoint until completion (up to 120s)
      let attempts = 0;
      pollTimerRef.current = setInterval(async () => {
        attempts++;
        if (attempts > 120) {
          if (pollTimerRef.current) clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          setGenerationLogs(prev => [
            ...prev,
            "[Info] Eksekusi Content Factory masih berjalan di background. Cek detail di tab Content Factory."
          ]);
          setIsGenerating(false);
          return;
        }

        try {
          const checkRes = await fetch(`/api/content-factory/job/${encodeURIComponent(jobId)}`);
          if (!checkRes.ok) return;
          const checkData = await checkRes.json();
          const job = checkData?.job;

          if (job) {
            if (job.progress < 25) {
              setCurrentStep(1);
              setGenerationLogs(prev => [...prev.slice(-3), `[1/5] Riset Pasar & Tren: ${job.currentStage}`]);
            } else if (job.progress < 50) {
              setCurrentStep(2);
              setGenerationLogs(prev => [...prev.slice(-3), `[2/5] Pembuatan Judul & Naskah Narasi: ${job.currentStage}`]);
            } else if (job.progress < 75) {
              setCurrentStep(3);
              setGenerationLogs(prev => [...prev.slice(-3), `[3/5] Optimasi SEO & Prompt Visual Thumbnail: ${job.currentStage}`]);
            } else if (job.progress < 100) {
              setCurrentStep(4);
              setGenerationLogs(prev => [...prev.slice(-3), `[4/5] Registrasi Media Assets & Subtitle Cues: ${job.currentStage}`]);
            }

            if (job.status === "SUCCESS" || job.progress >= 100) {
              if (pollTimerRef.current) clearInterval(pollTimerRef.current);
              pollTimerRef.current = null;
              setCurrentStep(5);
              setGenerationLogs(prev => [...prev, "[5/5] Selesai! Paket konten & media assets siap di-render."]);

              const out = job.output || {};
              const ideaRes = out.ideaResult || out.idea || {};
              const seoRes = out.seoResult || out.seo || {};
              const scriptRes = out.scriptResult || out.script || {};
              const thumbRes = out.thumbnailResult || out.thumbnail || {};
              const voiceRes = out.voiceResult || {};

              const rawSections: string[] = Array.isArray(scriptRes.sections) && scriptRes.sections.length > 0
                ? scriptRes.sections.map((s: any, idx: number) => `Babak ${idx + 1}: ${s.title || s.sectionTitle || 'Segmen'} — ${s.content || ''}`.slice(0, 160))
                : [
                    "Babak 1: Hook pembuka & Problem statement yang mengikat perhatian penonton.",
                    "Babak 2: Solusi praktis, arsitektur sistem, dan implementasi step-by-step.",
                    "Babak 3: Kesimpulan, demo hasil langsung, dan Call to Action subscribe."
                  ];

              setGeneratedVideo({
                title: ideaRes.videoTitle || selectedTopic,
                description: seoRes.longDescription || `Dalam video ini kita akan membahas tuntas ${selectedTopic}.`,
                tags: Array.isArray(seoRes.seoKeywords) && seoRes.seoKeywords.length > 0 ? seoRes.seoKeywords : ["AI Tools", "Tutorial", "Produktivitas"],
                hook: scriptRes.hook || (voiceRes.voiceScript ? String(voiceRes.voiceScript).slice(0, 180) + "..." : `"Pembahasan lengkap: ${selectedTopic}"`),
                scriptOutline: rawSections,
                thumbnailPrompt: thumbRes.thumbnailPrompt || "High contrast cinematic modern studio view, 3D render style.",
                audioVoice: mockModeActive ? "Mock Local Synth Voice (Tanpa Biaya)" : "Gemini 3.8 Flash Lite TTS / ElevenLabs Ready",
                estimatedCTR: ideaRes.predictedCtr != null ? `${ideaRes.predictedCtr}% (Estimasi AI)` : "—",
                scheduleTime: frequency === "2_per_day" ? "Hari Ini 18:30 & Besok 09:00 WIB" : "Besok, Pukul 18:30 WIB (Prime Time)"
              });
              setIsGenerating(false);
            } else if (job.status === "FAILED") {
              if (pollTimerRef.current) clearInterval(pollTimerRef.current);
              pollTimerRef.current = null;
              setGenerationLogs(prev => [...prev, `[Error] Pipeline gagal: ${job.error || 'Unknown error'}`]);
              setPublishNotice({ type: 'error', message: job.error || 'Content Factory job gagal diproses.' });
              setIsGenerating(false);
            }
          }
        } catch {
          // Continue polling
        }
      }, 1000);

    } catch (err: any) {
      setGenerationLogs(prev => [...prev, `[Error] Gagal memulai Content Factory: ${err?.message || 'Koneksi server gagal'}`]);
      setPublishNotice({ type: 'error', message: `Gagal memulai pipeline: ${err?.message || 'Error jaringan'}` });
      setIsGenerating(false);
    }
  };

  const handleQueueAutoPublish = async () => {
    if (!generatedVideo) return;
    setIsQueueingPublish(true);
    setPublishNotice(null);
    try {
      const res = await fetch("/api/publishing/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId: "channel-001",
          taskType: "publish_video",
          priority: "high",
          createdBy: "1-Click Autopilot Studio",
          payload: {
            title: generatedVideo.title,
            description: generatedVideo.description,
            tags: generatedVideo.tags,
            strategy: (!mockModeActive && googleConnected) ? "YOUTUBE_API" : "SIMULATION",
            visibility: "private",
            jobSourceId: createdFactoryJobId || undefined,
            renderJobId: renderedJobId || undefined
          }
        })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setPublishNotice({
        type: 'success',
        message: `Video berhasil dimasukkan ke Publishing Queue (ID: ${json.task?.id || 'antrean aktif'}).`
      });
    } catch (err: any) {
      setPublishNotice({
        type: 'error',
        message: `Gagal memasukkan ke jadwal tayang: ${err?.message || 'Server error'}`
      });
    } finally {
      setIsQueueingPublish(false);
    }
  };

  const handleInstantRender = async () => {
    setIsRendering(true);
    setPublishNotice(null);
    try {
      const res = await fetch("/api/render/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: createdFactoryJobId,
          contentFactoryJobId: createdFactoryJobId,
          resolution: duration === "short" ? "1080x1920" : "1280x720",
          fps: 30,
          duration: duration === "short" ? 30 : 45,
          exportFormat: "MP4"
        })
      });
      const data = await res.json();
      if (data?.jobId || data?.job?.id) {
        const rJobId = data.jobId || data.job.id;
        setRenderedJobId(rJobId);
        if (onNavigateToTab) {
          onNavigateToTab("render-engine");
        }
      } else {
        setPublishNotice({ type: 'error', message: data?.error || 'Gagal memulai job render.' });
      }
    } catch (err: any) {
      setPublishNotice({ type: 'error', message: err?.message || 'Gagal menghubungi Render Engine.' });
    } finally {
      setIsRendering(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* Header Banner - Super Simple & Direct */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" /> 1-Click Autopilot Studio
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Pusat Pembuatan Video Otomatis
            </h1>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
              Cukup masukkan ide atau pilih tren yang sedang viral. AI akan otomatis membuat judul click-worthy, naskah narasi, instruksi visual, hingga jadwal upload YouTube tanpa ribet.
            </p>
          </div>

          {/* Autopilot Master Switch */}
          <div className="bg-slate-800/80 backdrop-blur-md p-4 rounded-xl border border-slate-700/80 shrink-0 flex flex-col gap-3 min-w-[240px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" /> Mode Autopilot Otomatis
              </span>
              <button
                onClick={() => setAutopilotActive(!autopilotActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  autopilotActive ? 'bg-emerald-500' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    autopilotActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <div className="text-[11px] text-slate-400">
              Status: <span className={autopilotActive ? "text-emerald-400 font-bold" : "text-slate-400 font-bold"}>
                {autopilotActive ? "AKTIF (Jadwal otomatis berjalan)" : "JEDA (Manual saja)"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Area: 1-Click Generator Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Form Input */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Video className="w-5 h-5 text-indigo-600" />
              Langkah 1: Tentukan Topik / Ide Video
            </h2>

            {/* Topic Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Topik atau Judul yang Anda Inginkan:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: 5 Kebiasaan Pagi Orang Sukses yang Jarang Diketahui..."
                  className="w-full px-4 py-3.5 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-slate-800"
                />
                {topic && (
                  <button 
                    onClick={() => setTopic("")}
                    className="absolute right-3 top-3.5 text-xs text-slate-400 hover:text-slate-600"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            {/* Quick Pick Trending Topics */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500" /> Atau Pilih dari Rekomendasi Tren Viral Hari Ini:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {suggestedTrends.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTopic(t.title)}
                    className={`p-3 rounded-xl border text-left text-xs transition flex flex-col justify-between gap-1.5 ${
                      topic === t.title
                        ? "bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-500/20 text-indigo-950 font-semibold"
                        : "bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 text-slate-700"
                    }`}
                  >
                    <span className="line-clamp-2">{t.title}</span>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                      <span className="bg-slate-200/70 px-2 py-0.5 rounded text-slate-700 font-medium">{t.category}</span>
                      <span className="text-emerald-600 font-bold">{t.viralScore}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Video Format & Duration Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Format Durasi:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDuration("short")}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      duration === "short"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    ⚡ Shorts (60 Detik)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDuration("long")}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      duration === "long"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    🎬 Panjang (8-10 Mnt)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Gaya Konten:
                </label>
                <select
                  value={videoStyle}
                  onChange={(e) => setVideoStyle(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="educational">💡 Edukasi & Fakta Menarik</option>
                  <option value="storytelling">📖 Storytelling & Emosional</option>
                  <option value="top5">🏆 Top 5 / Listicle Cepat</option>
                  <option value="finance">💰 Keuangan & Bisnis</option>
                </select>
              </div>
            </div>

            {/* BIG ACTION BUTTON */}
            <div className="pt-4">
              <button
                type="button"
                onClick={handleStartAutoGenerate}
                disabled={isGenerating}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base rounded-xl shadow-lg shadow-emerald-950/20 hover:shadow-emerald-950/30 transition-all flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Sedang Memproses Video Otomatis...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    🚀 Buat Video Otomatis Sekarang (1-Click)
                  </>
                )}
              </button>
              <p className="text-center text-xs text-slate-500 mt-2">
                AI akan menyusun Judul Viral, Naskah Narasi, Prompt Thumbnail, dan Jadwal Tayang dalam hitungan detik.
              </p>
            </div>
          </div>

          {/* Progress Logs (Visible when generating or done) */}
          {(isGenerating || currentStep > 0) && (
            <div className="bg-slate-900 text-slate-200 p-5 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs shadow-md">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-emerald-400 flex items-center gap-2">
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  Status Eksekusi Pipeline Otomatis
                </span>
                <span className="text-[10px] text-slate-400">
                  {currentStep >= 5 ? "SELESAI (100%)" : `PROSES (${Math.min(95, currentStep * 20)}%)`}
                </span>
              </div>
              <div className="space-y-1.5">
                {generationLogs.map((log, index) => (
                  <div key={index} className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Autopilot Settings & Quick Links */}
        <div className="space-y-6">
          {/* Runtime Execution Mode Card: Mock (Simulasi Lokal) */}
          <div className={`p-5 rounded-2xl border shadow-sm space-y-3 ${
            mockModeActive
              ? "bg-emerald-50/80 border-emerald-200"
              : "bg-indigo-50/70 border-indigo-200"
          }`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {mockModeActive ? "Mock (Simulasi Lokal)" : "Live API Mode"}
                </h3>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {mockModeActive
                    ? "Aktif tanpa biaya & tanpa kunci API. Hanya menghasilkan data simulasi."
                    : "Menggunakan kunci API eksternal bila tersedia dengan fallback lokal."}
                </p>
              </div>
              {onToggleMockMode && (
                <button
                  type="button"
                  onClick={onToggleMockMode}
                  aria-label="Toggle Mock (Simulasi Lokal)"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    mockModeActive ? "bg-emerald-600" : "bg-slate-500"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      mockModeActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          {/* YouTube Connection & Login Box */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            googleConnected 
              ? "bg-emerald-50/70 border-emerald-200" 
              : "bg-white border-red-200 ring-2 ring-red-500/10"
          }`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Youtube className="w-5 h-5 text-red-600" />
                Status Akun YouTube
              </h3>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                googleConnected 
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300" 
                  : "bg-red-50 text-red-700 border-red-200"
              }`}>
                {googleConnected ? "TERHUBUNG" : "BELUM LOGIN"}
              </span>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              {googleConnected ? (
                <>
                  <p className="font-medium text-emerald-950">
                    Akun Google / YouTube Anda terhubung. Upload otomatis membutuhkan izin upload YouTube — bila upload gagal karena izin, hubungkan ulang akun Anda.
                  </p>
                  {channelEmail && (
                    <div className="p-2.5 bg-white/80 border border-emerald-200 rounded-xl font-mono text-[11px] text-emerald-900 truncate">
                      {channelEmail}
                    </div>
                  )}
                  <button
                    onClick={() => onNavigateToTab && onNavigateToTab("google-identity")}
                    className="w-full py-2 px-3 bg-white hover:bg-slate-50 border border-emerald-300 rounded-xl text-emerald-800 font-semibold transition text-xs flex items-center justify-center gap-2"
                  >
                    Kelola Koneksi Google
                  </button>
                </>
              ) : (
                <>
                  <p className="text-slate-600">
                    Hubungkan akun YouTube Anda untuk mengaktifkan sinkronisasi views, subscriber, dan publikasi otomatis tanpa upload manual.
                  </p>
                  <button
                    onClick={() => onNavigateToTab && onNavigateToTab("google-identity")}
                    className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Youtube className="w-4 h-4 fill-current" />
                    🔑 Login & Hubungkan YouTube
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Channel Autopilot Schedule Status */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Jadwal Tayang Otomatis
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-600 font-medium">Frekuensi Upload:</span>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="1_per_day">1 Video / Hari</option>
                  <option value="2_per_day">2 Video / Hari</option>
                  <option value="3_per_week">3x Seminggu</option>
                </select>
              </div>

              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-600 font-medium">Target Channel:</span>
                <span className="font-bold text-indigo-700 truncate max-w-[140px]">{channelName}</span>
              </div>

              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-600 font-medium">Waktu Optimal:</span>
                <span className="font-bold text-slate-800">18:30 WIB (Prime Time)</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200/60 rounded-xl text-emerald-800 text-xs flex items-start gap-2">
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <strong className="block font-semibold">Autopilot Standby</strong>
                Sistem akan otomatis meriset dan mengantrekan konten baru tanpa Anda harus membuka web setiap saat.
              </div>
            </div>
          </div>

          {/* Quick Shortcuts for Power Users */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Butuh Fitur Mendalam?
            </h4>
            <div className="space-y-2">
              <button
                onClick={() => onNavigateToTab && onNavigateToTab("publish-autopilot")}
                className="w-full text-left p-2.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl text-xs font-medium text-slate-700 flex items-center justify-between group transition"
              >
                <span>📅 Buka Kalender & Antrean Publish</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("content-factory")}
                className="w-full text-left p-2.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl text-xs font-medium text-slate-700 flex items-center justify-between group transition"
              >
                <span>✂️ Editor Skrip & Storyboard Lanjutan</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("ceo-dashboard")}
                className="w-full text-left p-2.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl text-xs font-medium text-slate-700 flex items-center justify-between group transition"
              >
                <span>📊 Analitik & Performa Keseluruhan</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RESULT SECTION: Once Generated */}
      {generatedVideo && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-full text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" /> Paket Konten Berhasil Dibuat
              </div>
              <h2 className="text-xl font-bold text-slate-900">{generatedVideo.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-3 py-1.5 rounded-lg border border-indigo-100">
                Estimasi CTR: {generatedVideo.estimatedCTR}
              </span>
              <button
                onClick={handleQueueAutoPublish}
                disabled={isQueueingPublish}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" /> {isQueueingPublish ? "Mengantrekan..." : "Publish Otomatis"}
              </button>
            </div>
          </div>

          {publishNotice && (
            <div className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              publishNotice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{publishNotice.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hook & Script Outline */}
            <div className="space-y-4">
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600" /> Hook Pembuka Video (5 Detik Pertama)
                </span>
                <p className="text-xs font-semibold text-slate-800 italic">
                  {generatedVideo.hook}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" /> Struktur Babak Narasi
                </span>
                <div className="space-y-2">
                  {generatedVideo.scriptOutline.map((part, i) => (
                    <div key={i} className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100 font-medium">
                      {part}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Thumbnail Prompt & Metadata */}
            <div className="space-y-4">
              <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-600" /> Konsep & Prompt Thumbnail AI
                </span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed bg-white p-3 rounded-lg border border-indigo-100">
                  {generatedVideo.thumbnailPrompt}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" /> Pengaturan Jadwal
                </span>
                <div className="text-xs space-y-1.5 text-slate-700 font-medium">
                  <div><strong>Jadwal Tayang:</strong> {generatedVideo.scheduleTime}</div>
                  <div><strong>Suara Narator:</strong> {generatedVideo.audioVoice}</div>
                  <div>
                    <strong>Tags Terpasang:</strong>{" "}
                    {generatedVideo.tags.map((t, idx) => (
                      <span key={idx} className="inline-block bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[10px] mr-1 mt-1">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row: Direct Render & View in Render Engine */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-xs font-bold text-emerald-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Pipeline Siap Di-Render Menjadi Video MP4
              </div>
              <p className="text-[11px] text-slate-300">
                Media assets, voice narration, thumbnail banner, dan subtitle timing telah terintegrasi di sistem.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={handleInstantRender}
                disabled={isRendering}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {isRendering ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Memproses Render...
                  </>
                ) : (
                  <>
                    <Video className="w-3.5 h-3.5" /> ⚡ Render Video Sekarang
                  </>
                )}
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("render-engine")}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <span>🎬 Buka Render Engine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
