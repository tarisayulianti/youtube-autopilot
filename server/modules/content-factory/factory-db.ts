import { getDB, saveDB } from '../../db.js';

export interface JobHistoryEntry {
  id: string;
  stage: string;
  timestamp: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | string;
  message: string;
}

export interface ContentFactoryJob {
  id: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  progress: number;
  currentStage: string;
  duration: number; // in milliseconds
  createdAt: string;
  updatedAt: string;
  error?: string | null;
  history: JobHistoryEntry[];
  input: {
    topicHint?: string;
    targetKeywords?: string[];
    channelId: string;
    strategy?: string;
  };
  output: {
    trendResult?: {
      trendingScore: number;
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
        assets: Array<{ type: 'audio' | 'video' | 'image' | 'text', src: string, start: number, duration: number }>;
      };
    };
    decisionResult?: any;
  };
}

/**
 * Retrieves the Content Factory Jobs list from database structure.
 * Initializes if empty or missing.
 */
export function getContentFactoryJobs(): ContentFactoryJob[] {
  const db = getDB() as any;
  if (!db.contentFactoryJobs) {
    db.contentFactoryJobs = [];
    saveDB(db);
  }
  return db.contentFactoryJobs;
}

/**
 * Persists the Content Factory Jobs list back to db structure.
 */
export function saveContentFactoryJobs(jobs: ContentFactoryJob[]): void {
  const db = getDB() as any;
  db.contentFactoryJobs = jobs;
  saveDB(db);
}

/**
 * Retrieves a single Job by its ID.
 */
export function getContentFactoryJobById(id: string): ContentFactoryJob | undefined {
  return getContentFactoryJobs().find(job => job.id === id);
}

/**
 * Creates and registers a new Content Factory Job.
 */
export function createContentFactoryJob(params: {
  topicHint?: string;
  targetKeywords?: string[];
  channelId: string;
  strategy?: string;
}): ContentFactoryJob {
  const jobs = getContentFactoryJobs();
  const now = new Date().toISOString();

  const newJob: ContentFactoryJob = {
    id: `cfjob-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    status: 'PENDING',
    progress: 0,
    currentStage: 'PENDING',
    duration: 0,
    createdAt: now,
    updatedAt: now,
    history: [],
    input: {
      topicHint: params.topicHint || 'General Tech Trends',
      targetKeywords: params.targetKeywords || [],
      channelId: params.channelId,
      strategy: params.strategy || 'AUTOMATIC'
    },
    output: {}
  };

  jobs.push(newJob);
  saveContentFactoryJobs(jobs);

  addJobHistory(newJob.id, 'PENDING', 'PENDING', `Content Factory Job initialized for topic: "${newJob.input.topicHint}"`);
  return newJob;
}

/**
 * Updates properties of a job safely.
 */
export function updateContentFactoryJob(id: string, updates: Partial<ContentFactoryJob>): ContentFactoryJob | undefined {
  const jobs = getContentFactoryJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index < 0) return undefined;

  const job = { ...jobs[index], ...updates, updatedAt: new Date().toISOString() };
  jobs[index] = job;
  saveContentFactoryJobs(jobs);
  return job;
}

/**
 * Adds an immutable history logging audit entry to a job.
 */
export function addJobHistory(
  jobId: string,
  stage: string,
  status: string,
  message: string
): void {
  const jobs = getContentFactoryJobs();
  const index = jobs.findIndex(j => j.id === jobId);
  if (index < 0) return;

  const newEntry: JobHistoryEntry = {
    id: `cfhist-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    stage,
    timestamp: new Date().toISOString(),
    status,
    message
  };

  jobs[index].history.push(newEntry);
  jobs[index].updatedAt = new Date().toISOString();
  saveContentFactoryJobs(jobs);
}
