import { getDB, saveDB } from '../../db.js';

export interface RenderJob {
  id: string;
  status: 'PREPARING' | 'BUILD_TIMELINE' | 'COMPOSING' | 'RENDERING' | 'VERIFYING' | 'READY' | 'FAILED' | 'CANCELLED';
  progress: number;
  eta: number; // seconds remaining
  duration: number; // compile time in ms
  renderer: string;
  outputResolution: string;
  fps: number;
  createdAt: string;
  updatedAt: string;
  ownerJob: string; // associated Content Factory Job ID or manual reference
  retryCount?: number;
  workerId?: string;
  currentFrame?: number;
  totalFrames?: number;
  encodingSpeed?: string;
  cpuUsage?: number;
  memoryUsage?: number;
  error?: string | null;
  history: Array<{
    timestamp: string;
    stage: string;
    message: string;
  }>;
  consoleLogs?: string[];
  outputMetadata?: {
    outputPath: string;
    thumbnailPath?: string;
    resolution: string;
    codec: string;
    bitrate: string;
    duration: number; // video length in seconds
    fileSize: string;
  };
  timeline?: any;
  sceneComposition?: any;
}

export interface RenderOutput {
  id: string;
  jobId: string;
  outputPath: string;
  thumbnailPath: string;
  resolution: string;
  codec: string;
  durationSec: number;
  fileSizeBytes: number;
  fileSizeMb: string;
  createdAt: string;
}

export interface RenderLogEntry {
  id: string;
  jobId: string;
  timestamp: string;
  stage: string;
  level: 'INFO' | 'WARN' | 'SUCCESS';
  message: string;
}

/**
 * Retrieves the full list of render orchestration jobs.
 */
export function getRenderJobs(): RenderJob[] {
  const db = getDB() as any;
  if (!db.renderJobs) {
    db.renderJobs = [];
    saveDB(db);
  }
  return db.renderJobs;
}

/**
 * Saves the render jobs array back to the DB.
 */
export function saveRenderJobs(jobs: RenderJob[]): void {
  const db = getDB() as any;
  db.renderJobs = jobs;
  saveDB(db);
}

/**
 * Retrieves an individual render job by ID.
 */
export function getRenderJobById(id: string): RenderJob | undefined {
  return getRenderJobs().find(job => job.id === id);
}

/**
 * Registers a new render job.
 */
export function createRenderJob(job: Omit<RenderJob, 'createdAt' | 'updatedAt' | 'history'>): RenderJob {
  const jobs = getRenderJobs();
  const timestamp = new Date().toISOString();
  const newJob: RenderJob = {
    ...job,
    retryCount: job.retryCount ?? 0,
    consoleLogs: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    history: [
      {
        timestamp,
        stage: 'PREPARING',
        message: 'Render orchestration task successfully registered in database queue.'
      }
    ]
  };
  jobs.push(newJob);
  saveRenderJobs(jobs);
  return newJob;
}

const MAX_JOB_HISTORY_ENTRIES = 80;
const MAX_JOB_CONSOLE_LOGS = 100;
const MAX_RENDER_LOGS_TOTAL = 200;

function trimJobHistory(history: RenderJob['history']): RenderJob['history'] {
  if (history.length <= MAX_JOB_HISTORY_ENTRIES) return history;
  return [history[0], ...history.slice(-(MAX_JOB_HISTORY_ENTRIES - 1))];
}

/**
 * Updates properties of an existing render job.
 */
export function updateRenderJob(id: string, updates: Partial<RenderJob>): RenderJob | undefined {
  const jobs = getRenderJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index < 0) return undefined;

  const timestamp = new Date().toISOString();
  const currentJob = jobs[index];

  let newHistory = currentJob.history || [];
  if (updates.status && updates.status !== currentJob.status) {
    newHistory.push({
      timestamp,
      stage: updates.status,
      message: `Render status updated to ${updates.status}.`
    });
    newHistory = trimJobHistory(newHistory);
  }

  let consoleLogs = currentJob.consoleLogs || [];
  if (updates.consoleLogs) {
    consoleLogs = [...consoleLogs, ...updates.consoleLogs].slice(-MAX_JOB_CONSOLE_LOGS);
  }

  jobs[index] = {
    ...currentJob,
    ...updates,
    history: newHistory,
    consoleLogs,
    updatedAt: timestamp
  };

  saveRenderJobs(jobs);
  return jobs[index];
}

/**
 * Appends a custom log audit entry to a render job.
 */
export function addRenderLog(id: string, stage: string, message: string, level: 'INFO' | 'WARN' | 'SUCCESS' = 'INFO'): void {
  const jobs = getRenderJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index >= 0) {
    jobs[index].history.push({
      timestamp: new Date().toISOString(),
      stage,
      message: `[${level}] ${message}`
    });
    jobs[index].history = trimJobHistory(jobs[index].history);

    const db = getDB() as any;
    if (!db.renderLogs) db.renderLogs = [];
    db.renderLogs.push({
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      jobId: id,
      timestamp: new Date().toISOString(),
      stage,
      level,
      message
    });
    if (db.renderLogs.length > MAX_RENDER_LOGS_TOTAL) {
      db.renderLogs = db.renderLogs.slice(-MAX_RENDER_LOGS_TOTAL);
    }

    saveRenderJobs(jobs);
  }
}

/**
 * Saves a render output record.
 */
export function saveRenderOutput(output: Omit<RenderOutput, 'id' | 'createdAt'>): RenderOutput {
  const db = getDB() as any;
  if (!db.renderOutputs) db.renderOutputs = [];

  const newOutput: RenderOutput = {
    ...output,
    id: `out-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString()
  };

  db.renderOutputs.push(newOutput);
  saveDB(db);
  return newOutput;
}

/**
 * Purges a render job record.
 */
export function deleteRenderJob(id: string): boolean {
  const jobs = getRenderJobs();
  const index = jobs.findIndex(j => j.id === id);
  if (index < 0) return false;

  jobs.splice(index, 1);
  saveRenderJobs(jobs);
  return true;
}
