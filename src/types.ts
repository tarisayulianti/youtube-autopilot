export interface ChannelData {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  subscribers: number;
  subscribersDiff: number;
  views: number;
  viewsDiff: number;
  watchTime: number;
  watchTimeDiff: number;
  ctr: number;
  ctrDiff: number;
  impression: number;
  returningViewers: number;
  niche: string;
  isConnected: boolean;
  // S6: true bila channel ini DATA CONTOH (seed) — bukan channel nyata
  // pengguna. Seed memakai identitas fiktif "Channel Contoh" agar tidak
  // meniru channel YouTube yang benar-benar ada (dulu: ngulikpedia,
  // channel YouTube nyata). Angka-angkanya diturunkan dari video contoh.
  isSampleData?: boolean;
}

export interface VideoData {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  // K4: metrik boleh null = "belum ada data nyata" (belum tersinkron dari
  // YouTube Analytics). Jangan pernah mengisi angka karangan (mis. rumus
  // dari views atau Math.random) agar tampil sebagai data nyata.
  views: number | null;
  ctr: number | null;
  averageViewDuration: number | null; // in seconds
  averagePercentageViewed: number | null; // 0 - 100
  likes: number | null;
  comments: number | null;
  shares: number | null;
  category: string;
  tags: string[];
  hookPattern?: string;
  titleBlueprint?: string;
}

export interface CompetitorChannel {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  // K4: null = tidak diketahui (bukan angka default karangan).
  subscribers: number | null;
  views: number | null;
  topTopics: string[];
  // K4: gapScore dihitung deterministik dari cakupan topik vs channel sendiri;
  // null bila tidak bisa dihitung dari data yang ada.
  gapScore: number | null; // 0 - 100
  opportunityGap: string | null;
}

export interface TrendKeyword {
  keyword: string;
  category: string;
  trendScore: number; // 0-100
  momentum: 'up' | 'down' | 'stable';
  searchVolume: string;
  trendingVideos: string[];
}

export interface AiRecommendation {
  id: string;
  title: string;
  reason: string;
  targetDuration: string;
  // K4/T4 — null = belum ada data (tidak ada model penilaian skor dan
  // tidak ada riwayat cukup untuk estimasi). JANGAN isi angka karangan.
  predictedCtr: number | null;
  predictedViews: number | null;
  predictedEngagement: number | null;
  score: number | null;
  category: string;
  scriptGenerated?: boolean;
}

export interface ScriptItem {
  id: string;
  recommendationId: string;
  title: string;
  longForm: {
    hook: string;
    intro: string;
    mainContent: { sectionTitle: string; content: string; visual: string }[];
    cta: string;
  };
  shorts: {
    hook: string;
    mainPoint: string;
    cta: string;
  };
  createdAt: string;
}

export interface PredictionBacktestResult {
  method: "leave-one-out-median";
  sampleSize: number;
  /** Median galat absolut (%) prediksi views vs views nyata. null = tidak terukur. */
  medianAbsPctErrorViews: number | null;
  /** Median galat absolut (%) prediksi CTR vs CTR nyata. null = tidak terukur. */
  medianAbsPctErrorCtr: number | null;
  /** Persentase video yang galat views-nya dalam ±50%. null = tidak terukur. */
  within50PctViews: number | null;
}

export interface PredictionResult {
  id: string;
  title: string;
  category: string;
  duration: number; // in seconds
  predictedCtr: number;
  predictedViews: number;
  // T4: predictedEngagement kini % penonton yang berinteraksi
  // ((likes+comments+shares)/views, median riwayat) — BUKAN skor 50–95
  // karangan seperti sebelumnya. null = tidak ada data interaksi riwayat.
  predictedEngagement: number | null;
  // T4: predictedWatchTime kini predictedViews x median averageViewDuration
  // riwayat (detik). null = tidak ada data durasi tonton riwayat.
  predictedWatchTime: number | null; // in seconds
  actualCtr?: number;
  actualViews?: number;
  actualEngagement?: number;
  // K4: true bila nilai "actual" di atas berasal dari endpoint
  // /api/predictions/simulate-reality (simulasi), bukan data YouTube nyata.
  actualSimulated?: boolean;
  // T4: bukti bahwa ini estimasi statistik dari riwayat channel, bukan
  // prediksi AI — median + rentang antarkuartil + hasil backtest.
  sampleSize?: number;
  sampleScope?: "category" | "channel";
  viewsRangeLow?: number;
  viewsRangeHigh?: number;
  ctrRangeLow?: number;
  ctrRangeHigh?: number;
  method?: string;
  backtest?: PredictionBacktestResult;
  status: 'pending' | 'success' | 'drifted';
  createdAt: string;
}

export interface ModelLog {
  id: string;
  timestamp: string;
  // K4: null = tidak diukur (mis. retrain manual tanpa pipeline training
  // nyata). Jangan mengarang angka akurasi dengan Math.random().
  accuracy: number | null; // 0-100
  predictionError: number | null; // percentage
  status: 'healthy' | 'warning' | 'retraining';
  details: string;
}

export interface AlertWebhook {
  id: string;
  platform: 'email' | 'discord' | 'slack' | 'telegram';
  endpoint: string;
  enabled: boolean;
  events: {
    ctrDrop: boolean;
    retentionDrop: boolean;
    accuracyDrop: boolean;
    newTrend: boolean;
  };
}

export type QueueTaskStatus = 'PENDING' | 'WAITING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'RETRYING';
export type QueueTaskPriority = 'low' | 'medium' | 'high';

export interface QueueTask {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: QueueTaskStatus;
  priority: QueueTaskPriority;
  channelId: string;
  videoId: string | null;
  taskType: string;
  createdBy: string;
  attempts: number;
  lastError: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  workerId?: string | null;
  executionTime?: number | null;
  progress?: number | null;
  lockTimestamp?: string | null;
  currentStage?: string | null;
  elapsedTime?: number | null;
  estimatedRemaining?: number | null;
  publisherId?: string | null;
  executionId?: string | null;
  stageDurations?: Record<string, number> | null;
  validationResult?: { valid: boolean; errors: string[]; warnings: string[] } | null;
  warnings?: string[] | null;
  errors?: string[] | null;
  publisherVersion?: string | null;
  strategyUsed?: string | null;
  /** K3: true bila task dieksekusi sebagai simulasi (strategi SIMULATION /
   *  mode Mock) — tidak ada upload nyata ke YouTube; videoId berprefix "sim-". */
  simulated?: boolean;
  payload: {
    title: string;
    description?: string;
    category?: string;
    views?: number;
    ctr?: number;
    [key: string]: any;
  };
}

export interface QueueHistoryEntry {
  id: string;
  taskId: string;
  timestamp: string;
  action: 'Queue Created' | 'Queue Started' | 'Queue Cancelled' | 'Queue Failed' | 'Queue Retried' | 'Queue Completed' | string;
  operator: string;
  details: string;
}

export type RepeatType = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM_INTERVAL';

export interface PublishSchedule {
  id: string;
  scheduleId: string;
  title: string;
  description?: string;
  channelId: string;
  publishDate: string; // YYYY-MM-DD
  publishTime: string; // HH:MM
  timezone: string;
  priority: QueueTaskPriority;
  enabled: boolean;
  repeatType: RepeatType;
  repeatInterval?: number;
  lastExecution: string | null;
  nextExecution: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SchedulerAuditLog {
  id: string;
  timestamp: string;
  event: 'Scheduler Started' | 'Schedule Loaded' | 'Schedule Triggered' | 'Queue Created' | 'Schedule Skipped' | 'Duplicate Prevented' | 'Recovery Executed' | 'Schedule Disabled' | 'Schedule Enabled' | string;
  scheduleId?: string | null;
  taskId?: string | null;
  operator: string;
  details: string;
}


