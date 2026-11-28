import React, { useState, useEffect, lazy, Suspense } from "react";
import { dedupedFetch } from "./utils/api-stream";
import { onAuthRequired, clearAuthRequired } from "./utils/auth-required";
import { 
  Sparkles, 
  RefreshCw, 
  Bell, 
  ExternalLink, 
  Brain,
  Video,
  Database,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Flame,
  Info,
  Menu
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import ErrorBoundary from "./components/ErrorBoundary";
import SmartInfoTooltip from "./components/SmartInfoTooltip";
import { SIDEBAR_TOOLTIP_REGISTRY } from "./data/sidebarTooltipRegistry";
import { getTabLabel } from "./data/tabLabels";
import SetupWizard from "./components/SetupWizard";
// S4: SEMUA tab (kecuali tab default OneClickStudioTab yang langsung
// tampil saat halaman pertama dibuka, plus Sidebar/ErrorBoundary/
// SmartInfoTooltip/SetupWizard yang dipakai di luar switch tab)
// dimuat MALAS via React.lazy — chunk tiap tab baru diunduh saat tab
// itu dibuka. Sebelum S4, 88 komponen diimpor statis sehingga chunk
// utama 2,9 MB. ErrorBoundary T1 tetap membungkus: chunk gagal
// dimuat -> pesan error + tombol Retry, bukan layar putih.
const CeoDashboardTab = lazy(() => import("./components/CeoDashboardTab"));
const OverviewTab = lazy(() => import("./components/OverviewTab"));
const ContentIntelligenceTab = lazy(() => import("./components/ContentIntelligenceTab"));
const LearningBrainDashboard = lazy(() => import("./components/LearningBrainDashboard"));
const BrainEvolutionDashboard = lazy(() => import("./components/BrainEvolutionDashboard"));
const KnowledgeGraphDashboard = lazy(() => import("./components/KnowledgeGraphDashboard"));
const ChannelTwinDashboard = lazy(() => import("./components/ChannelTwinDashboard"));
const CeoReadinessDashboard = lazy(() => import("./components/CeoReadinessDashboard"));
const ExecutionCenterDashboard = lazy(() => import("./components/ExecutionCenterDashboard"));
const CertificationDashboard = lazy(() => import("./components/CertificationDashboard"));
const RealityValidationDashboard = lazy(() => import("./components/RealityValidationDashboard"));
const CausalIntelligenceDashboard = lazy(() => import("./components/CausalIntelligenceDashboard"));
const AutonomousPlannerDashboard = lazy(() => import("./components/AutonomousPlannerDashboard"));
const ExecutiveCouncilDashboard = lazy(() => import("./components/ExecutiveCouncilDashboard"));
const ExecutiveGovernanceAuditDashboard = lazy(() => import("./components/ExecutiveGovernanceAuditDashboard"));
const ExperimentGovernanceAuditDashboard = lazy(() => import("./components/ExperimentGovernanceAuditDashboard"));
const RevenueGovernanceReadinessDashboard = lazy(() => import("./components/RevenueGovernanceReadinessDashboard"));
const RevenueIntelligenceDashboard = lazy(() => import("./components/RevenueIntelligenceDashboard"));
const RevenueCapitalAuthorityDashboard = lazy(() => import("./components/RevenueCapitalAuthorityDashboard"));
const EconomicFeedbackCertificationDashboard = lazy(() => import("./components/EconomicFeedbackCertificationDashboard"));
const RevenueCapitalConsensusDashboard = lazy(() => import("./components/RevenueCapitalConsensusDashboard"));
const RevenueCapitalRuntimeTraceDashboard = lazy(() => import("./components/RevenueCapitalRuntimeTraceDashboard"));
const RevenueCapitalFinalCertificationDashboard = lazy(() => import("./components/RevenueCapitalFinalCertificationDashboard"));
const RevenueCapitalMasterGovernanceReconciliationDashboard = lazy(() => import("./components/RevenueCapitalMasterGovernanceReconciliationDashboard"));
const RevenueSelfOptimizationBlueprintDashboard = lazy(() => import("./components/RevenueSelfOptimizationBlueprintDashboard"));
const StrategicDoctrineDashboard = lazy(() => import("./components/StrategicDoctrineDashboard"));
const StrategicPolicyDashboard = lazy(() =>
  import("./components/StrategicPolicyDashboard").then((m) => ({ default: m.StrategicPolicyDashboard }))
);
const StrategicPortfolioDashboard = lazy(() =>
  import("./components/StrategicPortfolioDashboard").then((m) => ({ default: m.StrategicPortfolioDashboard }))
);
const SystemIntegrationAuditDashboard = lazy(() => import("./components/SystemIntegrationAuditDashboard"));
const ExecutiveMemoryDashboard = lazy(() => import("./components/ExecutiveMemoryDashboard"));
const AutonomousExperimentationDashboard = lazy(() => import("./components/AutonomousExperimentationDashboard"));
const EvolutionDashboard = lazy(() => import("./components/EvolutionDashboard"));
const CompanyBrainDashboard = lazy(() => import("./components/CompanyBrainDashboard"));
const SaaSDashboard = lazy(() => import("./components/SaaSDashboard"));
const BillingDashboard = lazy(() => import("./components/BillingDashboard"));
const CustomerPortalDashboard = lazy(() => import("./components/CustomerPortalDashboard"));
const AdminPlatformDashboard = lazy(() => import("./components/AdminPlatformDashboard"));
const OnboardingDashboard = lazy(() => import("./components/OnboardingDashboard"));
const IdentityFederationDashboard = lazy(() => import("./components/IdentityFederationDashboard"));
const OperationsCenterDashboard = lazy(() => import("./components/OperationsCenterDashboard"));
const ProductionCertificationDashboard = lazy(() => import("./components/ProductionCertificationDashboard"));
const ProductionReleaseDashboard = lazy(() => import("./components/ProductionReleaseDashboard"));
const DeveloperPortalDashboard = lazy(() => import("./components/DeveloperPortalDashboard"));
const CloudDeploymentDashboard = lazy(() => import("./components/CloudDeploymentDashboard"));
const ExecutiveIntelligenceDashboard = lazy(() => import("./components/ExecutiveIntelligenceDashboard"));
const HistoricalIntelligenceDashboard = lazy(() => import("./components/HistoricalIntelligenceDashboard"));
const AudienceTab = lazy(() => import("./components/AudienceTab"));
const ThumbnailIntelligenceTab = lazy(() => import("./components/ThumbnailIntelligenceTab"));
const SeoIntelligenceTab = lazy(() => import("./components/SeoIntelligenceTab"));
const PublishingAutopilotTab = lazy(() => import("./components/PublishingAutopilotTab"));
const ContentFactoryTab = lazy(() => import("./components/ContentFactoryTab"));
const MediaAssetsTab = lazy(() => import("./components/MediaAssetsTab"));
const RenderEngineTab = lazy(() => import("./components/RenderEngineTab"));
const TrendsTab = lazy(() => import("./components/TrendsTab"));
const ResearchDashboard = lazy(() => import("./components/ResearchDashboard"));
const CompetitorsTab = lazy(() => import("./components/CompetitorsTab"));
const RecommendationsTab = lazy(() => import("./components/RecommendationsTab"));
const PredictionCenterTab = lazy(() => import("./components/PredictionCenterTab"));
const MonitoringTab = lazy(() => import("./components/MonitoringTab"));
const AlertsTab = lazy(() => import("./components/AlertsTab"));
const GoogleConnectionDashboard = lazy(() => import("./components/GoogleConnectionDashboard"));
const EnterpriseConnectorCenter = lazy(() => import("./components/EnterpriseConnectorCenter"));
const EnterpriseDataReliabilityDashboard = lazy(() => import("./components/EnterpriseDataReliabilityDashboard"));
const EnterpriseReconciliationDashboard = lazy(() => import("./components/EnterpriseReconciliationDashboard"));
const ExecutiveDecisionEngineDashboard = lazy(() => import("./components/ExecutiveDecisionEngineDashboard"));
const ExecutivePilotKpiDashboard = lazy(() =>
  import("./components/ExecutivePilotDashboard").then((m) => ({ default: m.ExecutivePilotKpiDashboard }))
);
const OperationalDashboard = lazy(() =>
  import("./components/OperationalDashboard").then((m) => ({ default: m.OperationalDashboard }))
);
const EnterpriseGapAnalysisDashboard = lazy(() =>
  import("./components/EnterpriseGapAnalysisDashboard").then((m) => ({ default: m.EnterpriseGapAnalysisDashboard }))
);
const ConnectorEvidenceViewer = lazy(() =>
  import("./components/ConnectorEvidenceViewer").then((m) => ({ default: m.ConnectorEvidenceViewer }))
);
const AutonomousCEODashboard = lazy(() =>
  import("./components/AutonomousCEODashboard").then((m) => ({ default: m.AutonomousCEODashboard }))
);
const CEOOperationalCockpitDashboard = lazy(() => import("./components/CEOOperationalCockpitDashboard"));
const SecurityOperationsDashboard = lazy(() => import("./components/SecurityOperationsDashboard"));
const MarketplaceDashboard = lazy(() => import("./components/MarketplaceDashboard"));
const OperationsDashboard = lazy(() => import("./components/OperationsDashboard"));
const WorkspaceDashboard = lazy(() => import("./components/WorkspaceDashboard"));
const ChannelManagementDashboard = lazy(() => import("./components/ChannelManagementDashboard"));
const EnterpriseCollaborationDashboard = lazy(() => import("./components/EnterpriseCollaborationDashboard"));
const WorkflowDashboard = lazy(() => import("./components/WorkflowDashboard"));
const AgentOrchestratorDashboard = lazy(() => import("./components/AgentOrchestratorDashboard"));
const PlanningReasoningDashboard = lazy(() => import("./components/PlanningReasoningDashboard"));
const GoalDiscoveryDashboard = lazy(() => import("./components/GoalDiscoveryDashboard"));
const ExecutionIntelligenceDashboard = lazy(() => import("./components/ExecutionIntelligenceDashboard"));
const OptimizationDashboard = lazy(() => import("./components/OptimizationDashboard"));
import OneClickStudioTab from "./components/OneClickStudioTab";
import { 
  ChannelData, 
  VideoData, 
  CompetitorChannel, 
  TrendKeyword, 
  AiRecommendation, 
  PredictionResult, 
  ModelLog, 
  AlertWebhook,
  ScriptItem 
} from "./types";

// S4: fallback saat chunk tab sedang diunduh.
function TabLoadingFallback({ tabId }: { tabId: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-24 text-slate-400"
      role="status"
      aria-live="polite"
    >
      <div
        className="animate-spin h-8 w-8 rounded-full border-2 border-slate-600 border-t-amber-400 mb-4"
        aria-hidden="true"
      />
      <p className="text-sm">Memuat {getTabLabel(tabId)}&hellip;</p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("one-click-studio");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [simulationMode, setSimulationMode] = useState<{
    mode: "MOCK_LOCAL" | "LIVE_API";
    enabled: boolean;
    label: string;
    description: string;
    forcedByEnv?: boolean;
  }>({
    mode: "MOCK_LOCAL",
    enabled: true,
    label: "Mock (Simulasi Lokal)",
    description: "Aktif tanpa biaya & tanpa kunci API. Hanya menghasilkan data simulasi.",
  });
  const [isTogglingMode, setIsTogglingMode] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'warning' | 'info' | 'error'; text: string } | null>(null);
  // K5: true bila API menjawab 401 (belum login Google) — tampilkan banner
  // login yang jelas, jangan gagal diam-diam / menampilkan data kosong.
  const [loginRequired, setLoginRequired] = useState(false);
  // S3: wizard "Panduan Awal" — dibuka otomatis oleh SetupWizard bila setup
  // belum lengkap, bisa ditutup, dan bisa dibuka lagi dari tombol header.
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupDone, setSetupDone] = useState(0);
  const [setupTotal, setSetupTotal] = useState(4);

  // Core backend states
  // S6: state awal = seed contoh yang SAMA dengan defaultDB (server/db.ts):
  // "Channel Contoh" fiktif, isConnected false (belum login), isSampleData
  // true. Sebelumnya state awal ini menampilkan TechCraft Vanguard
  // (245.300 subs, "terhubung") sesaat sebelum data nyata dimuat — cerita
  // yang berbeda dari DB runtime. loadStateData menimpanya dengan isi DB.
  const [channel, setChannel] = useState<ChannelData>({
    id: "channel-001",
    name: "Channel Contoh",
    handle: "@channel_contoh",
    avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60",
    subscribers: 201,
    subscribersDiff: 12,
    views: 414800,
    viewsDiff: 15400,
    watchTime: 59847,
    watchTimeDiff: 1200,
    ctr: 7.8,
    ctrDiff: 0.3,
    impression: 5317949,
    returningViewers: 70,
    niche: "Tech & AI Software Development",
    isConnected: false,
    isSampleData: true
  });
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorChannel[]>([]);
  const [trends, setTrends] = useState<TrendKeyword[]>([]);
  const [recommendations, setRecommendations] = useState<AiRecommendation[]>([]);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [logs, setLogs] = useState<ModelLog[]>([]);
  const [alerts, setAlerts] = useState<AlertWebhook[]>([]);

  // Fetch all initial data pools (Phase 1 connector extraction)
  const loadStateData = async () => {
    try {
      const [
        resChan, 
        resVids, 
        resComps, 
        resTrends, 
        resRecs, 
        resPreds, 
        resLogs, 
        resAlerts
      ] = await Promise.all([
        dedupedFetch("/api/channel"),
        dedupedFetch("/api/videos"),
        dedupedFetch("/api/competitors"),
        dedupedFetch("/api/trends"),
        dedupedFetch("/api/recommendations"),
        dedupedFetch("/api/predictions"),
        dedupedFetch("/api/logs"),
        dedupedFetch("/api/alerts")
      ]);

      if (resChan && !resChan.error) setChannel(resChan);
      if (resVids && !resVids.error) setVideos(resVids);
      if (resComps && !resComps.error) setCompetitors(resComps);
      if (resTrends && !resTrends.error) setTrends(resTrends);
      if (resRecs && !resRecs.error) setRecommendations(resRecs);
      if (resPreds && !resPreds.error) setPredictions(resPreds);
      if (resLogs && !resLogs.error) setLogs(resLogs);
      if (resAlerts && !resAlerts.error) setAlerts(resAlerts);

    } catch (e) {
      console.error("Express backend failed to load details. Using fallback states.", e);
    }
  };

  const loadSimulationMode = async () => {
    try {
      // K5: kirim cookie session same-origin secara eksplisit.
      const res = await fetch("/api/runtime/simulation-mode", { credentials: "same-origin" });
      const json = await res.json();
      if (json?.success && json?.data) {
        setSimulationMode(json.data);
      }
    } catch {
      // Keep safe local default
    }
  };

  useEffect(() => {
    loadStateData();
    loadSimulationMode();
  }, []);

  // K5: dengarkan sinyal 401 dari fetch helper (dedupedFetch/safeFetch).
  // Bila login Google berhasil (pesan OAUTH_AUTH_SUCCESS dari popup),
  // bersihkan banner dan muat ulang data.
  useEffect(() => {
    const unsubscribe = onAuthRequired(() => setLoginRequired(true));
    const handleOauthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        clearAuthRequired();
        setLoginRequired(false);
        loadStateData();
      }
    };
    window.addEventListener("message", handleOauthMessage);
    return () => {
      unsubscribe();
      window.removeEventListener("message", handleOauthMessage);
    };
  }, []);

  const handleToggleSimulationMode = async () => {
    if (isTogglingMode || simulationMode.forcedByEnv) return;
    setIsTogglingMode(true);
    try {
      const nextEnabled = !simulationMode.enabled;
      const res = await fetch("/api/runtime/simulation-mode", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextEnabled }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setSimulationMode(json.data);
        triggerPushBanner(
          json.data.enabled
            ? "Mock (Simulasi Lokal) aktif: tanpa biaya & tanpa kunci API."
            : "Mode Live API aktif: menggunakan kunci API environment bila tersedia.",
          json.data.enabled ? "success" : "info"
        );
      }
    } catch {
      triggerPushBanner("Gagal mengubah mode simulasi.", "warning");
    } finally {
      setIsTogglingMode(false);
    }
  };

  // Show temporary notifications overlay
  const triggerPushBanner = (text: string, type: 'success' | 'warning' | 'info' | 'error' = 'success') => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Phase 1 Analyze / Connector Sync Engine
  const handleSyncChannel = async () => {
    setIsSyncing(true);
    triggerPushBanner("Initializing deep YouTube Data crawl API connection...", "info");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: channel.niche })
      });
      const data = await res.json();

      if (data && data.success) {
        await loadStateData();
        triggerPushBanner("Autopilot recommendations and current search trends refreshed successfully!", "success");
      } else {
        // K4: sync GAGAL — jangan tampilkan banner sukses dan jangan
        // memuat ulang state seolah recommender sudah ter-update.
        // Tampilkan pesan error yang sebenarnya dari server.
        const reason = (data && (data.error || data.message)) || `server menjawab HTTP ${res.status} tanpa pesan error.`;
        triggerPushBanner(`Sinkronisasi gagal: ${reason} Rekomendasi tidak diperbarui.`, "error");
      }
    } catch (error) {
      // K4: error jaringan/server JANGAN dilaporkan sebagai sukses.
      const reason = error instanceof Error ? error.message : "tidak dapat terhubung ke server.";
      triggerPushBanner(`Sinkronisasi gagal: ${reason} Rekomendasi tidak diperbarui.`, "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Simulator add custom video
  const handleAddVideo = async (newVid: { title: string; category: string; views: number; ctr: number }) => {
    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        // K4: hanya kirim data yang benar-benar ada (dari input pengguna).
        // averagePercentageViewed / likes / comments JANGAN dikarang dari
        // rumus (mis. 45 + random*32, views*0.08) — kirim null agar server
        // menyimpannya sebagai "belum ada data".
        body: JSON.stringify({
          ...newVid,
          averagePercentageViewed: null,
          likes: null,
          comments: null
        })
      });
      if (res.ok) {
        await loadStateData();
        triggerPushBanner(`"${newVid.title}" ditambahkan ke portfolio video. Metrik (likes, retensi, dsb.) masih kosong sampai ada data nyata.`, "success");
      } else {
        const reason = await res.text().catch(() => "");
        triggerPushBanner(`Gagal menambahkan video: ${reason || `server menjawab HTTP ${res.status}`}.`, "error");
      }
    } catch (e) {
      const reason = e instanceof Error ? e.message : "tidak dapat terhubung ke server.";
      triggerPushBanner(`Gagal menambahkan video: ${reason}`, "error");
      console.error(e);
    }
  };

  // Add Competitor
  const handleAddCompetitor = async (name: string, handle: string, topTopics: string[], gap: string) => {
    try {
      const res = await fetch("/api/competitors", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, handle, topTopics, opportunityGap: gap })
      });
      if (res.ok) {
        await loadStateData();
        triggerPushBanner(`"${name}" is added to competitor tracking radar.`, "success");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Phase 6 Script Gen Trigger
  const handleGenerateScript = async (recommendationId: string, title: string, category: string): Promise<ScriptItem | null> => {
    try {
      const res = await fetch("/api/scripts/generate", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recommendationId, title, category })
      });
      if (res.ok) {
        const script = await res.json();
        // Reload recommends metadata to update bullet checks
        dedupedFetch("/api/recommendations", true).then(recs => {
          if (recs && !recs.error) setRecommendations(recs);
        });
        triggerPushBanner("Neural script draft formulated correctly with Gemini 3.5!", "success");
        return script;
      }
    } catch (e) {
       console.error(e);
    }
    return null;
  };

  // Phase 8: estimasi performa dari riwayat video channel (statistik
  // median, T4) — bukan "prediksi AI". Bila data riwayat tidak cukup,
  // server mengembalikan insufficientData dan tidak ada angka yang dibuat.
  const handlePredictPerformance = async (title: string, category: string, duration: number): Promise<any> => {
    setIsPredicting(true);
    triggerPushBanner("Menghitung estimasi dari riwayat video channel (median statistik)...", "info");
    try {
      const res = await fetch("/api/predictions/predict", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, duration })
      });
      if (res.ok) {
        const body = await res.json();
        if (body.insufficientData) {
          triggerPushBanner(`Estimasi tidak bisa dibuat: ${body.reason || "data riwayat belum cukup."}`, "error");
          return null;
        }
        if (!body.recommendation) {
          triggerPushBanner("Evaluasi performa gagal: server tidak mengembalikan estimasi.", "error");
          return null;
        }
        await loadStateData();
        triggerPushBanner(`Estimasi selesai! Median views riwayat: ${body.recommendation.predictedViews.toLocaleString()} (sampel ${body.recommendation.sampleSize ?? "?"} video).`, "success");
        return body;
      }
      triggerPushBanner(`Evaluasi performa gagal: server menjawab HTTP ${res.status}.`, "error");
    } catch (e) {
      const reason = e instanceof Error ? e.message : "tidak dapat terhubung ke server.";
      triggerPushBanner(`Evaluasi performa gagal: ${reason}`, "error");
      console.error(e);
    } finally {
      setIsPredicting(false);
    }
    return null;
  };

  // Phase 9 & 10 Feedback loops: simulated actual stats triggers
  const handleSimulateReality = async (predId: string) => {
    triggerPushBanner("Menjalankan SIMULASI realita untuk prediksi ini (bukan data YouTube nyata)...", "info");
    try {
      const res = await fetch("/api/predictions/simulate-reality", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ predictionId: predId })
      });
      if (res.ok) {
        const data = await res.json();
        await loadStateData();

        if (data.alert) {
          triggerPushBanner("SIMULASI: drift terdeteksi (akurasi simulasi di bawah 85%). Memicu Auto Retraining (simulasi)...", "warning");
        } else {
          triggerPushBanner(`Simulasi selesai. Nilai "actual" yang tampil adalah hasil simulasi, bukan performa YouTube nyata.`, "success");
        }
      } else {
        triggerPushBanner(`Simulasi gagal: server menjawab HTTP ${res.status}.`, "error");
      }
    } catch (e) {
      const reason = e instanceof Error ? e.message : "tidak dapat terhubung ke server.";
      triggerPushBanner(`Simulasi gagal: ${reason}`, "error");
      console.error(e);
    }
  };

  // Manual retraining logs trigger
  const handleRetrainMLModel = async () => {
    triggerPushBanner("Meminta retrain manual...", "info");
    try {
      const res = await fetch("/api/retrain", { method: "POST", credentials: "same-origin" });
      if (res.ok) {
        await loadStateData();
        // K4: tidak ada pipeline training nyata — jangan klaim bobot sudah
        // dibersihkan/di-update dan "100% healthy".
        triggerPushBanner("Permintaan retrain dicatat. Tidak ada pipeline training nyata yang terhubung — akurasi tidak diukur.", "warning");
      } else {
        triggerPushBanner(`Retrain gagal: server menjawab HTTP ${res.status}.`, "error");
      }
    } catch (e) {
      const reason = e instanceof Error ? e.message : "tidak dapat terhubung ke server.";
      triggerPushBanner(`Retrain gagal: ${reason}`, "error");
      console.error(e);
    }
  };

  // Webhooks configurations
  const handleSaveAlert = async (webhookObj: AlertWebhook) => {
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(webhookObj)
      });
      if (res.ok) {
        await loadStateData();
        triggerPushBanner("Notification routing webhooks connected successfully!", "success");
      }
    } catch (e) {
       console.error(e);
    }
  };

  const handleSendTestAlert = (platform: string) => {
    triggerPushBanner(`SIMULATION TEST: Dispatched notification packet to ${platform.toUpperCase()} webhook!`, "success");
  };

  // Find if drift active in logs to show warning indicator
  const hasDriftWarning = logs.some(l => l.status === "warning");

  return (
    <div className="flex h-screen bg-[#020617] text-[#f3f4f6] font-sans antialiased overflow-hidden relative">
      {/* Mesh Gradient Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsMobileSidebarOpen(false);
        }}
        channelName={channel.name}
        channelHandle={channel.handle}
        channelAvatar={channel.avatar}
        onSync={handleSyncChannel}
        isSyncing={isSyncing}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main dashboard viewport spacer */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10 bg-transparent">
        
        {/* Absolute dynamic push notification banner */}
        {notification && (
          <div className="absolute top-4 right-6 z-50 animate-in slide-in-from-top-6 duration-200">
            <div className={`flex items-center gap-3 py-3 px-5 rounded-2xl border font-sans text-xs bg-slate-905/90 shadow-2xl backdrop-blur-xl ${
              notification.type === 'success' 
                ? 'bg-emerald-950/80 text-emerald-300 border-white/10' 
                : notification.type === 'warning'
                ? 'bg-rose-950/80 text-rose-300 border-white/10'
                : notification.type === 'error'
                ? 'bg-red-950/90 text-red-300 border-red-500/30'
                : 'bg-indigo-950/80 text-indigo-300 border-white/10'
            }`}>
              {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              {notification.type === 'warning' && <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />}
              {notification.type === 'error' && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
              {notification.type === 'info' && <RefreshCw className="w-4 h-4 text-indigo-400 shrink-0 animate-spin" />}
              <span className="font-medium select-none">{notification.text}</span>
            </div>
          </div>
        )}

        {/* K5: banner login — tampil terus sampai berhasil login Google.
            API menjawab 401 bila belum login; jangan biarkan dashboard
            menampilkan data kosong / data seed seolah-olah tidak ada data. */}
        {loginRequired && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-xl">
            <div className="flex items-center gap-3 py-3 px-5 rounded-2xl border border-amber-500/40 bg-amber-950/90 text-amber-200 shadow-2xl backdrop-blur-xl font-sans text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-medium flex-1">Login Google dulu untuk melihat data channel — API menolak akses tanpa login.</span>
              <button
                type="button"
                onClick={() => setActiveTab("google-identity")}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition cursor-pointer"
              >
                Hubungkan Google / YouTube
              </button>
            </div>
          </div>
        )}

        {/* S3: wizard onboarding "Panduan Awal" — muncul otomatis bila setup
            belum lengkap; bisa ditutup dan dibuka lagi dari tombol header. */}
        <SetupWizard
          open={setupOpen}
          onClose={() => setSetupOpen(false)}
          onRequestOpen={() => setSetupOpen(true)}
          onNavigateToTab={(tabId) => setActiveTab(tabId)}
          simulationMode={simulationMode}
          onToggleSimulationMode={handleToggleSimulationMode}
          onProgress={(done, total) => {
            setSetupDone(done);
            setSetupTotal(total);
          }}
        />

        {/* Global Control Toolbar */}
        <header className="h-16 bg-white/5 border-b border-white/10 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              title="Open Sidebar Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100 font-mono tracking-tight uppercase">
                {/* S1: judul header dari sumber label yang sama dengan sidebar — dulu id mentah + " Workspace". */}
                {getTabLabel(activeTab)}
              </h2>
              {SIDEBAR_TOOLTIP_REGISTRY[activeTab] && (
                <SmartInfoTooltip
                  detail={{
                    // S1: title dari registry (sudah = label kanonis via loop
                    // TAB_LABELS); fallback ke getTabLabel bila entri tak ada.
                    title: SIDEBAR_TOOLTIP_REGISTRY[activeTab].title ?? getTabLabel(activeTab),
                    description: SIDEBAR_TOOLTIP_REGISTRY[activeTab].description,
                    category: SIDEBAR_TOOLTIP_REGISTRY[activeTab].category,
                    kpis: SIDEBAR_TOOLTIP_REGISTRY[activeTab].keyMetrics,
                    endpoint: SIDEBAR_TOOLTIP_REGISTRY[activeTab].endpoint,
                    badge: SIDEBAR_TOOLTIP_REGISTRY[activeTab].badge,
                    autonomyLevel: SIDEBAR_TOOLTIP_REGISTRY[activeTab].autonomyLevel
                  }}
                />
              )}
            </div>
            <div className="h-4 w-px bg-white/10"></div>
            <button
              type="button"
              onClick={handleToggleSimulationMode}
              disabled={isTogglingMode || simulationMode.forcedByEnv}
              title={simulationMode.description}
              className={`hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-[11px] font-mono transition cursor-pointer disabled:opacity-60 ${
                simulationMode.enabled
                  ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25"
                  : "bg-cyan-500/15 border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  simulationMode.enabled ? "bg-emerald-400" : "bg-cyan-400"
                }`}
              />
              <span className="font-bold">{simulationMode.label}</span>
              <span className="text-[10px] opacity-80 hidden lg:inline">
                {simulationMode.enabled ? "• Tanpa Biaya & Kunci API" : "• API Aktif"}
              </span>
            </button>
            {/* S3: buka lagi wizard "Panduan Awal" — badge = langkah selesai. */}
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              title="Buka panduan langkah pertama"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-white/15 bg-white/5 text-[11px] font-mono text-slate-200 hover:bg-white/10 transition cursor-pointer"
            >
              <span className="font-bold">Panduan Awal</span>
              <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-bold">
                {setupDone}/{setupTotal}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Warning indicator if drift alert is active (Phases 10 & 11) */}
            {hasDriftWarning && (
              <div className="hidden md:flex items-center gap-1.5 py-1 px-3 bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 rounded-full text-[10px] font-semibold animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>DRIFT DETECTED: AUTO RETRAIN TRIGGER CUE</span>
              </div>
            )}

            {/* Current Active Channel Avatar info layout */}
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-bold text-slate-400 font-mono bg-white/5 border border-white/10 py-1.5 px-3 rounded-xl hidden sm:inline-block">
                Subs: <span className="text-white">{(channel.subscribers / 1000).toFixed(0)}k</span>
              </span>
              <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 border border-white/20">
                <img 
                  src={channel.avatar} 
                  alt={channel.name} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
              </div>
            </div>
          </div>
        </header>

        {/* K2: Banner permanen mode simulasi — tidak bisa kelewat. Selama mode
            simulasi aktif, SEMUA angka di dashboard adalah data simulasi. */}
        {simulationMode.enabled && (
          <div
            role="alert"
            className="shrink-0 bg-amber-500 text-slate-950 px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <p className="text-xs font-bold leading-snug">
              MODE SIMULASI AKTIF — Semua angka di dashboard ini (tren, rekomendasi, prediksi, metrik video, subscriber) adalah DATA SIMULASI, bukan data YouTube nyata.
            </p>
            <span className="text-[11px] font-medium leading-snug">
              Hubungkan channel YouTube &amp; matikan mode simulasi untuk data asli.
            </span>
            <button
              type="button"
              onClick={handleToggleSimulationMode}
              disabled={isTogglingMode || simulationMode.forcedByEnv}
              className="ml-auto shrink-0 px-3 py-1 rounded-lg bg-slate-950 text-amber-400 text-[11px] font-bold hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              Matikan Mode Simulasi
            </button>
          </div>
        )}

        {/* Scrollable Viewport workspace */}
        <main className="flex-1 overflow-y-auto p-6 bg-transparent">
          <ErrorBoundary key={activeTab} name={activeTab || "Active Workspace View"}>
          <Suspense fallback={<TabLoadingFallback tabId={activeTab} />}>
          {/* Active View Selector */}
          {activeTab === "one-click-studio" && (
            <OneClickStudioTab 
              onNavigateToTab={(tabId) => setActiveTab(tabId)}
              channelName={channel.name}
              mockModeActive={simulationMode.enabled}
              onToggleMockMode={handleToggleSimulationMode}
            />
          )}

          {activeTab === "ceo-dashboard" && (
            <CeoDashboardTab 
              channel={channel}
              onSync={handleSyncChannel}
              isSyncing={isSyncing}
              onRefreshDashboard={loadStateData}
              videos={videos}
              trends={trends}
              recommendations={recommendations}
              predictions={predictions}
              logs={logs}
            />
          )}

          {activeTab === "company-brain" && (
            <CompanyBrainDashboard />
          )}

          {activeTab === "saas-core" && (
            <SaaSDashboard />
          )}

          {activeTab === "billing" && (
            <BillingDashboard />
          )}

          {activeTab === "customer-portal" && (
            <CustomerPortalDashboard />
          )}

          {activeTab === "admin-platform" && (
            <AdminPlatformDashboard />
          )}

          {activeTab === "tenant-onboarding" && (
            <OnboardingDashboard />
          )}

          {activeTab === "identity-federation" && (
            <IdentityFederationDashboard />
          )}

          {activeTab === "developer-portal" && (
            <DeveloperPortalDashboard />
          )}

          {activeTab === "cloud-deployment" && (
            <CloudDeploymentDashboard />
          )}

          {activeTab === "workflows" && (
            <WorkflowDashboard />
          )}

          {activeTab === "agent-orchestrator" && (
            <AgentOrchestratorDashboard />
          )}

          {activeTab === "planning-reasoning" && (
            <PlanningReasoningDashboard />
          )}

          {activeTab === "goal-discovery" && (
            <GoalDiscoveryDashboard />
          )}

          {activeTab === "execution-intelligence" && (
            <ExecutionIntelligenceDashboard />
          )}

          {activeTab === "optimization-intelligence" && (
            <OptimizationDashboard />
          )}

          {activeTab === "collaboration" && (
            <EnterpriseCollaborationDashboard />
          )}

          {activeTab === "workspaces" && (
            <WorkspaceDashboard />
          )}

          {activeTab === "channels" && (
            <ChannelManagementDashboard />
          )}

          {activeTab === "operations-cockpit" && (
            <OperationsDashboard />
          )}

          {activeTab === "operations-center" && (
            <OperationsCenterDashboard />
          )}

          {activeTab === "production-certification" && (
            <ProductionCertificationDashboard />
          )}

          {activeTab === "production-release" && (
            <ProductionReleaseDashboard />
          )}

          {activeTab === "security-operations" && (
            <SecurityOperationsDashboard />
          )}

          {activeTab === "ceo-operational-cockpit" && (
            <CEOOperationalCockpitDashboard />
          )}

          {activeTab === "executive-intelligence" && (
            <ExecutiveIntelligenceDashboard />
          )}

          {activeTab === "executive-pilot" && (
            <ExecutivePilotKpiDashboard />
          )}

          {activeTab === "live-operations" && (
            <OperationalDashboard />
          )}

          {activeTab === "gap-analysis" && (
            <EnterpriseGapAnalysisDashboard />
          )}

          {activeTab === "connector-evidence" && (
            <ConnectorEvidenceViewer />
          )}

          {activeTab === "autonomous-ceo" && (
            <AutonomousCEODashboard />
          )}

          {activeTab === "historical-intelligence" && (
            <HistoricalIntelligenceDashboard />
          )}

          {activeTab === "overview" && (
            <OverviewTab 
              channel={channel} 
              videos={videos} 
              onAddVideo={handleAddVideo} 
            />
          )}

          {activeTab === "intelligence" && (
            <ContentIntelligenceTab 
              videos={videos} 
            />
          )}

          {activeTab === "learning-brain" && (
            <LearningBrainDashboard />
          )}

          {activeTab === "brain-evolution" && (
            <BrainEvolutionDashboard />
          )}

          {activeTab === "knowledge-graph" && (
            <KnowledgeGraphDashboard />
          )}

          {activeTab === "marketplace" && (
            <MarketplaceDashboard />
          )}

          {activeTab === "autonomous-research" && (
            <ResearchDashboard />
          )}

          {activeTab === "channel-twin" && (
            <ChannelTwinDashboard />
          )}

          {activeTab === "ceo-readiness" && (
            <CeoReadinessDashboard />
          )}

          {activeTab === "execution-engine" && (
            <ExecutionCenterDashboard />
          )}

          {activeTab === "ceo-certification" && (
            <CertificationDashboard />
          )}

          {activeTab === "reality-validation" && (
            <RealityValidationDashboard />
          )}

          {activeTab === "causal-intelligence" && (
            <CausalIntelligenceDashboard />
          )}

          {activeTab === "autonomous-planner" && (
            <AutonomousPlannerDashboard />
          )}

          {activeTab === "executive-council" && (
            <ExecutiveCouncilDashboard />
          )}

          {activeTab === "strategic-doctrine" && (
            <StrategicDoctrineDashboard />
          )}

          {activeTab === "strategic-policy" && (
            <StrategicPolicyDashboard />
          )}

          {activeTab === "strategic-portfolio" && (
            <StrategicPortfolioDashboard />
          )}

          {activeTab === "executive-governance-audit" && (
            <ExecutiveGovernanceAuditDashboard />
          )}

          {activeTab === "system-audit" && (
            <SystemIntegrationAuditDashboard />
          )}

          {activeTab === "executive-memory" && (
            <ExecutiveMemoryDashboard />
          )}

          {activeTab === "autonomous-experimentation" && (
            <AutonomousExperimentationDashboard />
          )}

          {activeTab === "autonomous-evolution" && (
            <EvolutionDashboard />
          )}

          {activeTab === "experiment-governance-audit" && (
            <ExperimentGovernanceAuditDashboard />
          )}
          
          {activeTab === "revenue-governance-audit" && (
            <RevenueGovernanceReadinessDashboard />
          )}

          {activeTab === "revenue-intelligence" && (
            <RevenueIntelligenceDashboard />
          )}

          {activeTab === "revenue-capital" && (
            <RevenueCapitalAuthorityDashboard />
          )}

          {activeTab === "economic-feedback" && (
            <EconomicFeedbackCertificationDashboard />
          )}

          {activeTab === "capital-consensus" && (
            <RevenueCapitalConsensusDashboard />
          )}

          {activeTab === "capital-trace" && (
            <RevenueCapitalRuntimeTraceDashboard />
          )}

          {activeTab === "capital-certification" && (
            <RevenueCapitalFinalCertificationDashboard />
          )}

          {activeTab === "master-reconciliation" && (
            <RevenueCapitalMasterGovernanceReconciliationDashboard />
          )}

          {activeTab === "self-optimization" && (
            <RevenueSelfOptimizationBlueprintDashboard />
          )}

          {activeTab === "audience" && (
            <AudienceTab />
          )}

          {activeTab === "thumbnail-ai" && (
            <ThumbnailIntelligenceTab 
              videos={videos} 
            />
          )}

          {activeTab === "seo-ai" && (
            <SeoIntelligenceTab />
          )}

          {activeTab === "publish-autopilot" && (
            <PublishingAutopilotTab 
              videos={videos}
              onAddVideo={handleAddVideo}
              mockModeActive={simulationMode.enabled}
            />
          )}

          {activeTab === "content-factory" && (
            <ContentFactoryTab 
              videos={videos} 
            />
          )}

          {activeTab === "media-assets" && (
            <MediaAssetsTab />
          )}

          {activeTab === "render-engine" && (
            <RenderEngineTab />
          )}

          {activeTab === "trends" && (
            <TrendsTab 
              trends={trends} 
              onTriggerAnalysis={handleSyncChannel}
              isAnalyzing={isSyncing}
            />
          )}

          {activeTab === "competitors" && (
            <CompetitorsTab 
              competitors={competitors} 
              onAddCompetitor={handleAddCompetitor} 
            />
          )}

          {activeTab === "recommendations" && (
            <RecommendationsTab 
              recommendations={recommendations}
              onGenerateScript={handleGenerateScript}
              loadingScriptId={null} 
            />
          )}

          {activeTab === "prediction" && (
            <PredictionCenterTab 
              predictions={predictions}
              onPredict={handlePredictPerformance}
              onSimulateReality={handleSimulateReality}
              isPredicting={isPredicting}
              onRetrain={handleRetrainMLModel}
            />
          )}

          {activeTab === "monitoring" && (
            <MonitoringTab 
              logs={logs} 
              onRetrain={handleRetrainMLModel} 
            />
          )}

          {activeTab === "alerts" && (
            <AlertsTab 
              alerts={alerts}
              onSaveAlert={handleSaveAlert}
              onSendTestAlert={handleSendTestAlert}
            />
          )}

          {activeTab === "google-identity" && (
            <GoogleConnectionDashboard />
          )}

          {activeTab === "enterprise-connectors" && (
            <EnterpriseConnectorCenter />
          )}

          {activeTab === "data-reliability" && (
            <EnterpriseDataReliabilityDashboard />
          )}

          {activeTab === "reconciliation" && (
            <EnterpriseReconciliationDashboard />
          )}

          {activeTab === "decision-engine" && (
            <ExecutiveDecisionEngineDashboard />
          )}
          </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
