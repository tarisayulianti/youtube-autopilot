import { GoogleGenAI, Type } from "@google/genai";
import { getDB, saveDB } from "./db";
import { ScriptItem, VideoData, TrendKeyword, CompetitorChannel } from "../src/types";
import { isMockSimulationActive } from "./core/runtime/simulation-mode";
import { buildHistoricalEstimate, backtestEstimate } from "./modules/youtube/prediction-model.js";

// Model Gemini yang valid dan terverifikasi. "gemini-4-hydrogen" TIDAK ADA di
// katalog Gemini — nama itu membuat semua panggilan AI gagal lalu jatuh ke
// fallback tanpa jejak. Satu konstanta untuk semua panggilan, bisa di-override
// lewat env GEMINI_MODEL (tetap harus nama model yang valid).
// Migrasi 28 Nov 2026: default lama "gemini-2.5-flash" PENSIUN Oktober 2026
// (request ke sana di-route ke pengganti sejak 1 Des 2026) — diganti ke
// "gemini-3.5-flash-lite" (GA 21 Juli 2026, paling cepat/murah di keluarga 3.5).
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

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
    // K4: tanpa kunci Gemini tidak ada analisis — tolak secara jujur
    // (dulu: mengarang rekomendasi/tren mock lalu menulisnya ke DB).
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

      PENTING — angka TIDAK boleh dikarang: JANGAN sertakan angka prediksi
      apa pun (tanpa predictedViews, predictedCtr, predictedEngagement,
      score, trendScore, atau searchVolume). Angka performa dihitung
      terpisah dari riwayat video channel (median statistik, model T4),
      bukan dari LLM. LLM hanya mengusulkan IDE (judul, alasan, durasi,
      kategori).

      YOU MUST format the response exactly as a JSON object of this structure (do not add markdown code blocks in the JSON schema itself):
      {
        "patterns": {
          "bestFormat": "string describing formatting guidelines",
          "bestDuration": "string with duration recommendation",
          "hookAdvice": "string with hooking guide",
          "blueprint": "string showing title templates"
        },
        "recommendations": [
          {
            "title": "A highly clickworthy exact video title",
            "reason": "Clear tactical description of why we need this",
            "targetDuration": "MM:SS",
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

    // K4/T4 — angka prediksi TIDAK berasal dari LLM (LLM hanya mengusulkan
    // ide judul/alasan). predictedCtr/Views/Engagement dihitung dari
    // riwayat video channel sendiri (median statistik, buildHistoricalEstimate);
    // bila riwayat kurang dari 3 video → null (belum ada data), bukan angka
    // karangan. score: null — tidak ada model penilaian rekomendasi.
    if (parsed.recommendations && parsed.recommendations.length > 0) {
      db.recommendations = parsed.recommendations.map((rec: any, idx: number) => {
        const estimate = buildHistoricalEstimate(db.videos, rec.category || "Tech");
        const ok = estimate.insufficientData !== true;
        return {
          id: `rec-ai-${Date.now()}-${idx}`,
          title: rec.title,
          reason: rec.reason,
          targetDuration: rec.targetDuration || "12:00",
          predictedCtr: ok ? estimate.predictedCtr : null,
          predictedViews: ok ? estimate.predictedViews : null,
          predictedEngagement: ok ? estimate.predictedEngagement : null,
          score: null,
          category: rec.category || "Tech"
        };
      });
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
    console.warn(`[Gemini] generateContent failed (model: ${GEMINI_MODEL}). Menolak secara jujur (tidak mengarang rekomendasi mock). Error:`, error instanceof Error ? error.message : error);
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

// K4 — DULU fungsi ini mengarang rekomendasi/tren/log ("premiumMocks":
// predictedViews 195.000/132.000/73.000, score 97/92/83, trendScore
// 98/92/81, accuracy 86.8 "Simulated Model retrained") setiap kali kunci
// Gemini tidak ada atau generateContent gagal, lalu MENULISNYA ke DB
// seolah data nyata. Sekarang: JANGAN mengarang dan JANGAN menulis apa
// pun ke DB. Kembalikan penolakan jujur agar UI menampilkan "belum ada
// data" (App.tsx sudah menampilkan data.error/message sebagai banner
// gagal). Dipanggil saat tidak ada klien Gemini dan saat generateContent
// gagal.
function simulateMockAnalysis() {
  return {
    success: false,
    error: "INSUFFICIENT_DATA",
    message:
      "Analisis tidak dapat dijalankan: kunci Gemini (GEMINI_API_KEY) belum terisi atau pemanggilan Gemini gagal, dan tidak ada data rekomendasi sebelumnya. Isi GEMINI_API_KEY di Secrets agar analisis AI berjalan, atau hubungkan channel YouTube agar ada riwayat untuk dianalisis. Tidak ada angka rekomendasi yang dibuat-buat.",
  };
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
