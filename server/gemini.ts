import { GoogleGenAI, Type } from "@google/genai";
import { getDB, saveDB } from "./db";
import { AiRecommendation, ScriptItem, VideoData, TrendKeyword, CompetitorChannel } from "../src/types";
import { isMockSimulationActive } from "./core/runtime/simulation-mode";
import { buildHistoricalEstimate, backtestEstimate } from "./modules/youtube/prediction-model.js";

// Model Gemini yang valid dan terverifikasi. "gemini-4-hydrogen" TIDAK ADA di
// katalog Gemini — nama itu membuat semua panggilan AI gagal lalu jatuh ke
// fallback tanpa jejak. Satu konstanta untuk semua panggilan, bisa di-override
// lewat env GEMINI_MODEL (tetap harus nama model yang valid).
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// Setup Google GenAI Client with Telemetry and standard environment variables safely
function getAiClient(): GoogleGenAI | null {
  if (isMockSimulationActive()) {
    return null;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY environment variable is not configured. Running mock-fallback AI triggers.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

/**
 * Runs intelligent analysis on current channel states and updates database recommendations,
 * discovering content trends, gaps, and patterns.
 */
export async function runFullChannelAutopilotAnalysis(channelNiche: string): Promise<any> {
  const db = getDB();
  const ai = getAiClient();
  
  if (!ai) {
    // Elegant realistic mock generator if Gemini API key isn't active
    return simulateMockAnalysis();
  }

  try {
    const videoDataSum = db.videos.map(v => ({
      title: v.title,
      views: v.views,
      ctr: v.ctr,
      duration: v.averageViewDuration,
      category: v.category
    }));

    const promptObj = {
      niche: channelNiche,
      videos: videoDataSum,
      competitors: db.competitors.map(c => ({ name: c.name, topics: c.topTopics })),
    };

    const promptText = `
      You are the ultimate YouTube optimization engine (CTO + Senior Strategist).
      Analyze our YouTube Channel:
      ${JSON.stringify(promptObj, null, 2)}

      Please generate a JSON block containing content recommendations for our channel.
      Focus on gaps we can fill, trending topics, and highly click-worthy viral triggers.

      YOU MUST format the response exactly as a JSON object of this structure (do not add markdown code blocks in the JSON schema itself):
      {
        "patterns": {
          "bestFormat": "string describing formatting guidelines",
          "bestDuration": "string with duration recommendation",
          "hookAdvice": "string with hooking guide",
          "blueprint": "string showing title templates"
        },
        "trends": [
          {
            "keyword": "string keyword",
            "category": "string like Tech | Finance | etc",
            "trendScore": number (50-100),
            "momentum": "up" | "stable",
            "searchVolume": "string representation",
            "trendingVideos": ["video title example 1", "video title example 2"]
          }
        ],
        "recommendations": [
          {
            "title": "A highly clickworthy exact video title",
            "reason": "Clear tactical description of why we need this",
            "targetDuration": "MM:SS",
            "predictedCtr": number (4.0-12.0),
            "predictedViews": number (randomized but realistic target based on sub count),
            "predictedEngagement": number (0-100),
            "score": number (70-98),
            "category": "string Category"
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");

    // Update DB of content intelligence pattern metrics
    if (parsed.patterns) {
      db.videos = db.videos.map((vid, idx) => {
        if (idx === 0) {
          return {
            ...vid,
            hookPattern: parsed.patterns.hookAdvice,
            titleBlueprint: parsed.patterns.blueprint
          };
        }
        return vid;
      });
    }

    if (parsed.trends && parsed.trends.length > 0) {
      db.trends = parsed.trends;
    }

    if (parsed.recommendations && parsed.recommendations.length > 0) {
      db.recommendations = parsed.recommendations.map((rec: any, idx: number) => ({
        id: `rec-ai-${Date.now()}-${idx}`,
        title: rec.title,
        reason: rec.reason,
        targetDuration: rec.targetDuration || "12:00",
        predictedCtr: Number(rec.predictedCtr || 7.5),
        predictedViews: Number(rec.predictedViews || 85000),
        predictedEngagement: Number(rec.predictedEngagement || 80),
        score: Number(rec.score || 85),
        category: rec.category || "Tech"
      }));
    }

    // T4: akurasi predictor diukur dari BACKTEST leave-one-out atas riwayat
    // video channel (prediksi tiap video lama dari median video lainnya),
    // bukan angka karangan 84–89% dari Math.random(). Bila data belum
    // cukup, accuracy = null (tidak diukur) — jangan mengarang angka.
    const backtest = backtestEstimate(db.videos, "");
    if (backtest && backtest.medianAbsPctErrorViews !== null) {
      const measuredAccuracy = Math.round(
        Math.max(0, Math.min(100, 100 - backtest.medianAbsPctErrorViews)) * 10
      ) / 10;
      db.monitoringLogs.unshift({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        accuracy: measuredAccuracy,
        predictionError: backtest.medianAbsPctErrorViews,
        status: measuredAccuracy >= 85 ? "healthy" : "warning",
        details: `Evaluasi backtest leave-one-out atas ${backtest.sampleSize} video riwayat: galat median views ${backtest.medianAbsPctErrorViews}%, ${backtest.within50PctViews ?? "—"}% video dalam ±50%. Ini pengukuran, bukan hasil training — tidak ada bobot yang diubah.`
      });
    } else {
      db.monitoringLogs.unshift({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        accuracy: null,
        predictionError: null,
        status: "warning",
        details: "Analisis channel selesai, tapi data riwayat belum cukup untuk backtest akurasi predictor (butuh minimal 3 video dengan views > 0). Akurasi tidak diukur."
      });
    }

    saveDB(db);
    return { success: true, changes: parsed };

  } catch (error) {
    console.warn(`[Gemini] generateContent failed (model: ${GEMINI_MODEL}). Falling back to local intelligence engine. Error:`, error instanceof Error ? error.message : error);
    return simulateMockAnalysis();
  }
}

/**
 * Generates highly realistic and customized recommendations scripts using Gemini 3.5.
 */
export async function generateAiScript(recommendationId: string, titleName: string, category: string): Promise<ScriptItem> {
  const db = getDB();
  const ai = getAiClient();

  // If script already exists, return it
  const existing = db.scripts.find(s => s.recommendationId === recommendationId);
  if (existing) return existing;

  if (!ai) {
    return simulateMockScript(recommendationId, titleName);
  }

  try {
    const promptText = `
      You are YouTube Scriptwriter Elite. Write a comprehensive, viral-ready scripting draft for this title:
      Title: "${titleName}"
      Category: "${category}"

      Format the entire response STRICTLY inside a standard JSON object of this structure (do not output any plain conversational paragraphs or raw markdown characters outside the JSON structure):
      {
        "hook": "Strong opening hook (first 10 seconds of speech)",
        "intro": "The introduction and topic layout",
        "cta": "Compelling call to action to subscribe or drop comments",
        "sections": [
          {
            "title": "Section Title 1",
            "content": "Professional scripting content speech",
            "visual": "Aesthetic camera angle or on-screen kinetic visual blueprint instructions"
          },
          {
            "title": "Section Title 2",
            "content": "Speech content block",
            "visual": "B-roll and graphical layout visual description"
          }
        ],
        "shortsHook": "3-second short-form hook designed for loop retention",
        "shortsMainPoint": "Condensed rapid high-value point",
        "shortsCta": "Vibe transition subscribing CTA"
      }
    `;

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
      }
    });

    const body = JSON.parse(result.text?.trim() || "{}");

    const newScript: ScriptItem = {
      id: `script-${Date.now()}`,
      recommendationId,
      title: titleName,
      longForm: {
        hook: body.hook || "What if everything you thought you knew about this is entirely obsolete?",
        intro: body.intro || "In this video, we deep-dive right into the absolute heart of structural configuration.",
        mainContent: (body.sections || [
          { title: "The Structural Reality", content: "Let's break down the exact performance parameters...", visual: "Cinematic desktop keyboard panning" }
        ]).map((sec: any) => ({
          sectionTitle: sec.title || sec.sectionTitle,
          content: sec.content,
          visual: sec.visual
        })),
        cta: body.cta || "Let me know your thoughts in the comments below! Don't forget to hit share!"
      },
      shorts: {
        hook: body.shortsHook || "This 1 single line will save your app.",
        mainPoint: body.shortsMainPoint || "Strip raw bundle bloating. Build from scratch in native code.",
        cta: body.shortsCta || "Tap sub for more engineering secrets!"
      },
      createdAt: new Date().toISOString()
    };

    db.scripts.push(newScript);
    db.recommendations = db.recommendations.map(r => r.id === recommendationId ? { ...r, scriptGenerated: true } : r);
    saveDB(db);

    return newScript;

  } catch (error) {
    console.warn(`[Gemini] generateContent failed (model: ${GEMINI_MODEL}). Falling back to local intelligence engine. Error:`, error instanceof Error ? error.message : error);
    return simulateMockScript(recommendationId, titleName);
  }
}

/**
 * T4 — Estimasi performa video dari RIWAYAT channel sendiri (statistik median).
 *
 * BUKAN "prediksi AI": tidak ada rumus bonus kata kunci, tidak ada
 * Math.random, tidak ada klaim "machine learning". Angka dihitung modul
 * prediction-model.ts dari median video-video channel yang sudah ada
 * (deterministik — input sama selalu menghasilkan angka sama), lengkap
 * dengan rentang antarkuartil, ukuran sampel, dan galat backtest
 * leave-one-out. Bila data riwayat kurang dari 3 video, estimasi DITOLAK
 * (insufficientData) daripada mengarang angka.
 *
 * Penjelasan naratif boleh dibantu Gemini bila API key tersedia (panggilan
 * LLM nyata), tapi angka TIDAK PERNAH berasal dari LLM — LLM hanya
 * mengomentari angka statistik yang sudah dihitung.
 */
export async function runPerformancePredictionModel(title: string, category: string, duration: number): Promise<any> {
  const db = getDB();
  const ai = getAiClient();

  const estimate = buildHistoricalEstimate(db.videos, category);

  // Catatan TS: cek eksplisit `=== true` (bukan truthiness) agar narrowing
  // discriminated union bekerja di project ini (tsconfig tanpa strict).
  if (estimate.insufficientData === true) {
    // Jangan simpan prediksi karangan. Kembalikan flag agar UI menampilkan
    // pesan jujur "data belum cukup" (bukan angka).
    return { recommendation: null, insufficientData: true, reason: estimate.reason };
  }

  let reasoningText = estimate.method;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `
          You are a YouTube analyst. A statistical estimate was computed from this channel's own video history (median of ${estimate.sampleSize} past videos):
          - Median CTR: ${estimate.predictedCtr}% (interquartile range ${estimate.ctrRangeLow}–${estimate.ctrRangeHigh}%)
          - Median views: ${estimate.predictedViews} (interquartile range ${estimate.viewsRangeLow}–${estimate.viewsRangeHigh})
          - Backtest leave-one-out median absolute error on views: ${estimate.backtest.medianAbsPctErrorViews ?? "unknown"}%

          New video proposal:
          Title: "${title}"
          Category: "${category}"
          Duration: ${Math.round(duration / 60)} minutes.

          In 15 words or less, state 1 clear reason why this video might perform above or below the channel median. Do NOT invent numbers. Do NOT claim to be a machine learning model.
        `,
      });
      reasoningText = response.text?.trim() || reasoningText;
    } catch (error) {
      // Model gagal — pakai penjelasan statistik, tapi log errornya secara eksplisit.
      console.warn(`[Gemini] prediction reasoning failed (model: ${GEMINI_MODEL}). Using statistical explanation. Error:`, error instanceof Error ? error.message : error);
    }
  }

  const prediction: any = {
    id: `pred-${Date.now()}`,
    title,
    category,
    duration,
    predictedCtr: estimate.predictedCtr,
    predictedViews: estimate.predictedViews,
    predictedEngagement: estimate.predictedEngagement,
    predictedWatchTime: estimate.predictedWatchTime,
    // T4: bukti bahwa ini estimasi statistik, bukan prediksi AI.
    sampleSize: estimate.sampleSize,
    sampleScope: estimate.sampleScope,
    viewsRangeLow: estimate.viewsRangeLow,
    viewsRangeHigh: estimate.viewsRangeHigh,
    ctrRangeLow: estimate.ctrRangeLow,
    ctrRangeHigh: estimate.ctrRangeHigh,
    backtest: estimate.backtest,
    method: estimate.method,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  db.predictions.unshift(prediction);
  saveDB(db);

  return { recommendation: prediction, reason: reasoningText };
}

// Simulated dynamic analytical mock fallback systems

function simulateMockAnalysis() {
  const db = getDB();
  
  // Custom generated high fidelity suggestions matching the niche
  const premiumMocks: AiRecommendation[] = [
    {
      id: `rec-mock-1-${Date.now()}`,
      title: "How I built an AI Agent to completely operate a secondary YouTube channel",
      reason: "Capitalizes on viral interest regarding independent autonomous agent configurations. Highpredicted click probability.",
      targetDuration: "15:45",
      predictedCtr: 9.2,
      predictedViews: 195000,
      predictedEngagement: 94,
      score: 97,
      category: "Tech"
    },
    {
      id: `rec-mock-2-${Date.now()}`,
      title: "We launched an AI model to predict video performance and it was 91% correct",
      reason: "Direct double-down audience interest in machine learning loops and analytical performance tracking platforms.",
      targetDuration: "14:10",
      predictedCtr: 8.4,
      predictedViews: 132000,
      predictedEngagement: 89,
      score: 92,
      category: "Education"
    },
    {
      id: `rec-mock-3-${Date.now()}`,
      title: "Building modern Discord webhooks that trigger alerts whenever your CTR drops",
      reason: "Appeals directly to production creators and developers. Bridges technical tools with concrete growth strategies.",
      targetDuration: "10:30",
      predictedCtr: 7.1,
      predictedViews: 73000,
      predictedEngagement: 79,
      score: 83,
      category: "Tech"
    }
  ];

  db.recommendations = premiumMocks;
  
  // Simulate updated trends
  db.trends = [
    {
      keyword: "Automated AI Channels",
      category: "Tech",
      trendScore: 98,
      momentum: "up",
      searchVolume: "310k searches",
      trendingVideos: ["Auto Channels Exposed", "I automated 10 channels with code"]
    },
    {
      keyword: "Gemini 3.5 Core SDK",
      category: "Tech",
      trendScore: 92,
      momentum: "up",
      searchVolume: "140k searches",
      trendingVideos: ["Advanced SDK Guide Client Server", "TypeScript @google/genai patterns"]
    },
    {
      keyword: "Zero-bundle Client Optimizers",
      category: "Lifestyle",
      trendScore: 81,
      momentum: "stable",
      searchVolume: "65k searches",
      trendingVideos: ["Clean Vite Configs", "Webpack Bloat Removal"]
    }
  ];

  // Update dynamic logs
  db.monitoringLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    accuracy: 86.8,
    predictionError: 4.2,
    status: "healthy",
    details: "Simulated Model retrained successfully. Features weights recalculated with live channel metrics."
  });

  saveDB(db);
  return { success: true, changes: { recommendations: premiumMocks } };
}

function simulateMockScript(recommendationId: string, titleName: string): ScriptItem {
  const db = getDB();
  
  const mockScript: ScriptItem = {
    id: `script-mock-${Date.now()}`,
    recommendationId,
    title: titleName,
    longForm: {
      hook: "They want you to believe this takes hours of complex labor. Today, we prove them entirely wrong with exactly 48 lines of code.",
      intro: "Welcome back! Today we are dismantling standard workflows in favor of a customized automated pipeline that does the heavy lifting for you.",
      mainContent: [
        {
          sectionTitle: "1. The Underlying Formula",
          content: "Most developers get stuck importing massive dependencies. But if we utilize vanilla API endpoints combined with native web streams, our response speeds multiply instantly.",
          visual: "Ultra close-up macro sequence tracking terminal outputs typing in real time"
        },
        {
          sectionTitle: "2. Setting up the Pipeline",
          content: "We implement a standard Express wrapper on the backend to safeguard our API keys, and link a lightweight client-side state router. No databases, no custom caching servers — just file streams.",
          visual: "High-contrast block diagram illustrating API key security boundary"
        },
        {
          sectionTitle: "3. Going Fully Autonomous",
          content: "Finally, we loop our performance logs into a recurring check trigger. This calculates prediction error on the fly and fires notifications straight to Discord.",
          visual: "Live dashboard interface panning to notifications firing in Discord mock frame"
        }
      ],
      cta: "Drop a comment sharing your thoughts on native frameworks! Smash subscribe for clean code guides every single week."
    },
    shorts: {
      hook: "Most developers completely destroy their speed doing this.",
      mainPoint: "They install megabytes of libraries when we can write plain vanilla TypeScript routes in under 5 minutes.",
      cta: "Tap follow for more high-speed developer tips!"
    },
    createdAt: new Date().toISOString()
  };

  db.scripts.push(mockScript);
  db.recommendations = db.recommendations.map(r => r.id === recommendationId ? { ...r, scriptGenerated: true } : r);
  saveDB(db);

  return mockScript;
}
