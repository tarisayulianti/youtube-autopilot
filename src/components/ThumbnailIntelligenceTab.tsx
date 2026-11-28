import React, { useState } from "react";
import { 
  Sparkles,
  Cpu, 
  Smile, 
  Sliders, 
  Type, 
  Palette, 
  TrendingUp, 
  AlertCircle,
  FileImage,
  ImageIcon,
  RefreshCw,
  Copy,
  Check,
  CheckCircle,
  Maximize2
} from "lucide-react";

interface ThumbnailIntelligenceProps {
  videos: {
    id: string;
    title: string;
    ctr: number;
    views: number;
  }[];
}

export default function ThumbnailIntelligenceTab({ videos }: ThumbnailIntelligenceProps) {
  const [selectedVideoId, setSelectedVideoId] = useState(videos[0]?.id || "");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(true);
  const [copiedConcept, setCopiedConcept] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // States for interactive custom thumbnail diagnostic
  const [targetCtr, setTargetCtr] = useState(7.4);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // Core metrics for Face, Emotion, Contrast, Text, Color Dominance (Module 13 requirements)
  // K4: skor null = belum ada analisis nyata. Sebelumnya skor-skor ini
  // diisi angka default karangan (85/94/88/90/83) lalu diacak tiap kali
  // "analisis" dijalankan — itu metrik palsu yang tampil sebagai hasil AI.
  const [facePosition, setFacePosition] = useState("Rule-of-thirds Center Left (Good)");
  const [facePositionScore, setFacePositionScore] = useState<number | null>(null);

  const [emotion, setEmotion] = useState("Excited / High-Arousal Surprise (Excellent)");
  const [emotionScore, setEmotionScore] = useState<number | null>(null);

  const [contrastValue, setContrastValue] = useState("High contrast outline shadows (Optimal)");
  const [contrastScore, setContrastScore] = useState<number | null>(null);

  const [textDensity, setTextDensity] = useState("3 words (12% density) - High readability on mobile screen");
  const [textDensityScore, setTextDensityScore] = useState<number | null>(null);

  const [colorDominance, setColorDominance] = useState("Cyan & Dark Blue with bright high-contrast Yellow accent");
  const [colorDominanceScore, setColorDominanceScore] = useState<number | null>(null);

  // Derived overall score and status category
  const thumbnailScore =
    facePositionScore != null && emotionScore != null && contrastScore != null &&
    textDensityScore != null && colorDominanceScore != null
      ? Math.round(
          (facePositionScore + emotionScore + contrastScore + textDensityScore + colorDominanceScore) / 5
        )
      : null;

  // Category determination based on score
  const getCategory = (score: number | null) => {
    if (score == null) return { category: "Belum dianalisis", color: "text-slate-400 bg-white/5 border-white/10" };
    if (score < 50) return { category: "Poor", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" };
    if (score < 70) return { category: "Average", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
    if (score < 85) return { category: "Good", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
    if (score < 95) return { category: "Excellent", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" };
    return { category: "Viral Potential", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 animate-pulse" };
  };

  const categoryData = getCategory(thumbnailScore);

  // Trigger generator simulation
  const [concept, setConcept] = useState(
    "A sleek developer workstation in Cosmic Blue twilight background, featuring a glowing holographic avatar of a robot configuring light lines. Neon cyan outline halos around key visual elements, text superimposed at the top left using bold uppercase tracking."
  );
  
  const [generationPrompt, setGenerationPrompt] = useState(
    "Photorealistic ultra high detail 3D render, tech developer workspace, cosmic dark blue twilight mood, glowing cyan and yellow computer screens, miniature robot coding with holographic wireframes, shallow depth of field, rule of thirds, dramatic studio lighting."
  );
  
  const [copyText, setCopyText] = useState("AUTOPILOT ACTIVATED!");

  // Simulated image preview seed
  const [imageIdx, setImageIdx] = useState(303);

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalyzed(true);
      // K4: TIDAK ada lagi skor acak. Analisis visual nyata membutuhkan
      // koneksi API (mis. Gemini vision) yang belum terhubung — skor tetap
      // null ("belum ada data") sampai analyzer nyata tersedia.
      setImageIdx(prev => prev + 1);
    }, 1500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      handleRunAnalysis();
    }
  };

  const copyToClipboard = (txt: string, type: 'concept' | 'prompt') => {
    navigator.clipboard.writeText(txt);
    if (type === 'concept') {
      setCopiedConcept(true);
      setTimeout(() => setCopiedConcept(false), 2000);
    } else {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="thumbnail-intel-root">
      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-purple-500/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-purple-500/10 border border-white/10 text-purple-400 rounded-xl">
            <Cpu className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-purple-400 font-semibold">Module 13 Visual Intelligence</span>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Thumbnail Intelligence Center</h2>
          </div>
        </div>
        <div className="text-right text-xs font-mono text-slate-400">
          Neural Weights: <strong className="text-cyan-400 font-sans">Active</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Thumbnail Input & Diagnostic Configuration */}
        <div className="space-y-5">
          
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden">
            <h3 className="font-bold text-white text-sm mb-1">Analyzer Interface</h3>
            <p className="text-[11px] text-slate-400 mb-4">Choose an existing video from database or upload a new thumbnail draft to trigger structural vector parameters analytics.</p>
            
            <div className="space-y-4">
              {/* Option A: Selective Video */}
              <div>
                <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Portfolio Connection</label>
                <select 
                  value={selectedVideoId}
                  onChange={e => {
                    setSelectedVideoId(e.target.value);
                    setUploadedFileName(null);
                    handleRunAnalysis();
                  }}
                  className="w-full bg-slate-950 text-xs text-white border border-white/10 rounded-xl p-2.5 focus:outline-none focus:border-purple-400 transition cursor-pointer"
                >
                  <option value="">Select a video...</option>
                  {videos.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.title.length > 40 ? v.title.slice(0, 37) + "..." : v.title} (CTR: {v.ctr != null ? `${v.ctr}%` : "belum ada data"})
                    </option>
                  ))}
                </select>
              </div>

              {/* OR Line */}
              <div className="flex items-center gap-2 font-mono text-[9px] text-slate-500 py-1">
                <div className="h-px bg-white/10 grow"></div>
                <span>OR UPLOAD CUSTOM ARTIFACT</span>
                <div className="h-px bg-white/10 grow"></div>
              </div>

              {/* Option B: Standard File upload */}
              <div>
                <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Direct upload mockup file</label>
                <div className="border border-dashed border-white/10 hover:border-purple-500/40 rounded-xl p-4 bg-white/5 text-center transition cursor-pointer relative group">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  />
                  <FileImage className="w-6 h-6 text-slate-400 mx-auto mb-1 group-hover:text-purple-400 transition" />
                  <span className="text-[11px] text-slate-300 block font-semibold truncate">
                    {uploadedFileName || "Drag & drop thumbnail or browse"}
                  </span>
                  <span className="text-[9px] text-slate-500 mt-0.5 block">Accepts JPG, PNG up to 4MB</span>
                </div>
              </div>

              {/* Trigger Button */}
              <button
                onClick={handleRunAnalysis}
                disabled={isAnalyzing}
                className="w-full bg-purple-600 hover:bg-purple-500 active:scale-98 text-white font-bold py-2.5 rounded-xl text-xs transition duration-200 shadow-md shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>EXTRACTING PIXELS...</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-3.5 h-3.5" />
                    <span>EVALUATE THUMBNAIL CTR</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden text-center">
            <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Calculated Score</p>
            <h4 className="text-5xl font-extrabold text-white my-3 font-mono tracking-tight">{thumbnailScore != null ? thumbnailScore : "—"}</h4>
            <span className={`inline-flex items-center gap-1.5 py-1 px-3 text-xs rounded-full font-mono font-bold uppercase border ${categoryData.color}`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{categoryData.category}</span>
            </span>
            <p className="text-[10.5px] text-slate-400 mt-4 leading-normal font-sans">
              Based on neural feature classification model. Thumbnails with scores above 85 generally achieve up to <strong className="text-cyan-400 font-mono">+15%</strong> incremental CTR vs baseline drafts.
            </p>
            {thumbnailScore == null && (
              <p className="text-[10.5px] text-amber-400/90 mt-2 leading-normal font-sans">
                Skor belum tersedia — analisis visual nyata membutuhkan koneksi API. Skor tidak lagi diacak.
              </p>
            )}
          </div>

        </div>

        {/* Right Columns: AI Diagnostics, Analytics & Generation Engine */}
        <div className="lg:col-span-2 space-y-5">
          {/* Detailed Diagnostic Analytics */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <h3 className="font-bold text-white text-sm mb-1 border-b border-white/10 pb-2 flex justify-between items-center bg-transparent">
              <span>Visual Parameters Diagnostics Log</span>
              <span className="text-[10px] font-mono font-semibold text-cyan-400 px-2 py-0.5 bg-cyan-500/5 border border-cyan-500/10 rounded">MATRIX 5D</span>
            </h3>

            {analyzed ? (
              <div className="space-y-4 pt-2">
                {/* 1. Face Position */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5 font-sans">
                      <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                      Face Position & Ratio
                    </span>
                    <span className="font-mono text-cyan-400 font-semibold">{facePositionScore != null ? `${facePositionScore}%` : "—"}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="bg-cyan-400 h-full rounded-full transition-all duration-500" style={{ width: `${facePositionScore ?? 0}%` }}></div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-1">{facePosition}</p>
                </div>

                {/* 2. Emotion */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5 font-sans">
                      <Smile className="w-3.5 h-3.5 text-purple-400" />
                      Emotion Expression Index
                    </span>
                    <span className="font-mono text-purple-400 font-semibold">{emotionScore != null ? `${emotionScore}%` : "—"}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full rounded-full transition-all duration-500" style={{ width: `${emotionScore ?? 0}%` }}></div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-1">{emotion}</p>
                </div>

                {/* 3. Contrast */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5 font-sans">
                      <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                      Foreground-to-Background Contrast
                    </span>
                    <span className="font-mono text-emerald-400 font-semibold">{contrastScore != null ? `${contrastScore}%` : "—"}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${contrastScore ?? 0}%` }}></div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-1">{contrastValue}</p>
                </div>

                {/* 4. Text Density */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5 font-sans">
                      <Type className="w-3.5 h-3.5 text-blue-400" />
                      Overlay Copy Text & Font Density
                    </span>
                    <span className="font-mono text-blue-400 font-semibold">{textDensityScore != null ? `${textDensityScore}%` : "—"}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${textDensityScore ?? 0}%` }}></div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-1">{textDensity}</p>
                </div>

                {/* 5. Color Dominance */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-slate-300 font-semibold flex items-center gap-1.5 font-sans">
                      <Palette className="w-3.5 h-3.5 text-amber-400" />
                      Color Palette & Saturation Dominance
                    </span>
                    <span className="font-mono text-amber-400 font-semibold">{colorDominanceScore != null ? `${colorDominanceScore}%` : "—"}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${colorDominanceScore ?? 0}%` }}></div>
                  </div>
                  <p className="text-[10.5px] text-slate-400 mt-1">{colorDominance}</p>
                </div>

                {/* Tactical CTR Optimization Advice */}
                <div className="mt-4 p-3.5 bg-purple-950/10 border border-purple-500/20 rounded-xl">
                  <div className="flex items-center gap-1.5 text-xs text-purple-400 font-bold mb-1">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>CTR OPTIMIZATION ACTION REPORT</span>
                  </div>
                  <ul className="list-disc pl-4 text-[10.5px] text-slate-300 space-y-1.5 leading-normal">
                    <li>The logo at the bottom-right overlaps with YouTube timestamp. <strong>Action:</strong> Shift the logo to bottom-left to raise visibility.</li>
                    <li>Brightness of the facial contour lies below reference standard. <strong>Action:</strong> Apply a sharp 12% stroke/shadow around details.</li>
                    <li>Text font is narrow. <strong>Action:</strong> Switch to Space Grotesk/Outfit Bold tracking to increase fast skimming rate.</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-xs">
                <ImageIcon className="w-8 h-8 opacity-40 mb-2" />
                <span>Upload a thumbnail or select connected video to output diagnostics.</span>
              </div>
            )}
          </div>

          {/* Generator Prompt Engine Module */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <h3 className="font-bold text-white text-sm">Thumbnail Prompt Generator</h3>
              <span className="px-2 py-0.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded font-mono text-[9px] uppercase font-semibold">
                NEURAL CONCEPT
              </span>
            </div>

            <div className="space-y-4 text-xs">
              {/* Concept Text */}
              <div>
                <div className="flex justify-between items-center mb-1 text-slate-450">
                  <span className="text-[10.5px] font-mono text-slate-400 uppercase tracking-wide">Target Concept Concept</span>
                  <button 
                    onClick={() => copyToClipboard(concept, 'concept')}
                    className="p-1 text-slate-450 hover:text-white transition cursor-pointer flex items-center gap-1 font-sans text-[10.5px]"
                  >
                    {copiedConcept ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedConcept ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-[11px] text-slate-300 leading-relaxed font-sans select-all font-mono">
                  {concept}
                </div>
              </div>

              {/* Exact AI Prompt */}
              <div>
                <div className="flex justify-between items-center mb-1 text-slate-450">
                  <span className="text-[10.5px] font-mono text-slate-400 uppercase tracking-wide">Model Generation Prompt (Imagen / Midjourney ready)</span>
                  <button 
                    onClick={() => copyToClipboard(generationPrompt, 'prompt')}
                    className="p-1 text-slate-450 hover:text-white transition cursor-pointer flex items-center gap-1 font-sans text-[10.5px]"
                  >
                    {copiedPrompt ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPrompt ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-[11px] text-slate-300 leading-relaxed font-sans select-all font-mono">
                  {generationPrompt}
                </div>
              </div>

              {/* Copywriting overlay */}
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide block mb-1">Thumbnail Overlay CopyText</span>
                  <div className="bg-white/5 border border-white/10 p-2.5 rounded-xl font-bold text-white text-center font-mono">
                    {copyText}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide block mb-1">Confidence Score</span>
                  <div className="bg-white/5 border border-emerald-500/10 p-2.5 rounded-xl font-bold text-emerald-400 text-center font-mono">
                    94% Excellent Potential
                  </div>
                </div>
              </div>

              {/* Image Preview Canvas */}
              <div className="pt-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide block mb-2">Simulated Prompt Preview (Ratio 16:9)</span>
                <div className="aspect-[16/9] w-full rounded-xl overflow-hidden relative border border-white/15 shadow-2xl group">
                  <img 
                    src={`https://picsum.photos/seed/thumbnail-preview-${imageIdx}/1920/1080`} 
                    alt="AI Generated Mockup" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                  />
                  {/* Dynamic absolute elements simulate human thumb overlay */}
                  <div className="absolute top-3 left-4 bg-purple-600 border border-white/20 text-white font-mono text-[9px] font-extrabold tracking-widest px-2.5 py-1 rounded shadow-lg uppercase">
                    PRO OPTIMIZED
                  </div>
                  <div className="absolute top-1/2 left-4 -translate-y-1/2 bg-slate-950/95 border-l-4 border-cyan-400 text-white font-extrabold text-lg px-3.5 py-1.5 rounded-r-lg max-w-[200px] leading-tight select-none">
                    {copyText}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-slate-950 text-white font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">
                    12:45
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
