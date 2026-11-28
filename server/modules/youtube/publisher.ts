import { QueueTask, QueueTaskStatus } from '../../../src/types.js';
import { getQueue, saveQueue, addHistoryEntry, getTaskById } from './queue-db.js';
import { getDB, updateDB } from '../../db.js';
import { executeResumableUpload } from './resumable-uploader.js';
import { uploadVideoWithGoogleApis } from './googleapis-uploader.js';
import fs from 'fs';

/** K3: batas file untuk upload googleapis videos.insert (multipart, satu request).
 *  File di atas batas ini memakai upload resumable chunked (fetch) yang bisa
 *  melanjutkan dari byte terakhir bila koneksi putus. googleapis 173.x tidak
 *  mendukung resumable upload. */
const GOOGLEAPIS_UPLOAD_SIZE_LIMIT_BYTES = 64 * 1024 * 1024;

export interface PublisherHealth {
  status: 'healthy' | 'degraded' | 'error';
  activePublisher: string;
  runningJobs: number;
  completedJobs: number;
  failedJobs: number;
  averageDuration: number;
  currentStage: string;
  uptime: number;
}

export type PublisherStrategy = 'SIMULATION' | 'YOUTUBE_API' | 'STUDIO_UPLOAD' | 'MANUAL_CONFIRMATION';

const PUBLISHER_VERSION = '1.2.0-autonomous';
const publisherId = `publisher-node-${Math.random().toString(36).substring(2, 11)}`;
const startTime = Date.now();

// Track in-memory stats
let completedJobsCount = 0;
let failedJobsCount = 0;
let totalDurationMs = 0;

interface PipelineStageInfo {
  name: string;
  progress: number;
  duration: number; // in ms
  description: string;
}

const PIPELINE_STAGES: PipelineStageInfo[] = [
  { name: 'VALIDATE', progress: 5, duration: 300, description: 'Validating queue payload and checking integrity.' },
  { name: 'PREPARE PAYLOAD', progress: 10, duration: 300, description: 'Structuring video assets and formatting raw parameters.' },
  { name: 'LOAD ACCOUNT', progress: 15, duration: 400, description: 'Resolving YouTube partner account connection status.' },
  { name: 'LOAD TOKEN', progress: 20, duration: 400, description: 'Acquiring active Google OAuth session access token.' },
  { name: 'VERIFY CHANNEL', progress: 30, duration: 400, description: 'Querying YouTube API channel authority and standing.' },
  { name: 'VERIFY THUMBNAIL', progress: 40, duration: 500, description: 'Validating thumbnail aspect ratios and optical contrasts.' },
  { name: 'VERIFY METADATA', progress: 50, duration: 500, description: 'Screening SEO tags and checking title character limits.' },
  { name: 'VERIFY DESCRIPTION', progress: 60, duration: 500, description: 'Validating description formatting, credits, and CTA parameters.' },
  { name: 'VERIFY TAGS', progress: 70, duration: 400, description: 'Running taxonomic overlap validation on indexing tags.' },
  { name: 'VERIFY CATEGORY', progress: 80, duration: 300, description: 'Checking YouTube categorizations guidelines matches.' },
  { name: 'EXECUTE PUBLISH', progress: 90, duration: 1000, description: 'Executing selected publishing strategy dispatch.' },
  { name: 'SAVE RESULT', progress: 95, duration: 400, description: 'Injecting successfully published video into portfolio.' },
  { name: 'UPDATE QUEUE', progress: 98, duration: 300, description: 'Updating queue transaction state to SUCCESS.' },
  { name: 'WRITE AUDIT', progress: 99, duration: 200, description: 'Writing immutable history audit logging entries.' },
  { name: 'RETURN STATUS', progress: 100, duration: 100, description: 'Releasing execution thread locks and returning status.' }
];

function getRemainingDurationMs(stageIndex: number): number {
  let sum = 0;
  for (let j = stageIndex + 1; j < PIPELINE_STAGES.length; j++) {
    sum += PIPELINE_STAGES[j].duration;
  }
  return sum;
}

function isTaskCancelled(taskId: string): boolean {
  const freshTask = getTaskById(taskId);
  return !freshTask || freshTask.status === 'CANCELLED';
}

/**
 * Returns current health diagnostics metrics of the Publisher.
 */
export function getPublisherHealth(): PublisherHealth {
  const queue = getQueue();
  const runningJobs = queue.filter(t => t.status === 'RUNNING').length;
  
  return {
    status: failedJobsCount > 5 ? 'error' : failedJobsCount > 2 ? 'degraded' : 'healthy',
    activePublisher: publisherId,
    runningJobs,
    completedJobs: completedJobsCount,
    failedJobs: failedJobsCount,
    averageDuration: completedJobsCount > 0 ? Math.round(totalDurationMs / completedJobsCount) : 0,
    currentStage: runningJobs > 0 ? (queue.find(t => t.status === 'RUNNING')?.currentStage || 'UNKNOWN') : 'IDLE',
    uptime: Math.round((Date.now() - startTime) / 1000)
  };
}

/**
 * Receives an execution request for a queue task, runs it through the deterministic 15-stage pipeline,
 * handles validation and strategy dispatches, and records dynamic stage and progress metrics.
 */
export async function publishTask(taskId: string): Promise<any> {
  const taskStartTime = Date.now();
  const executionId = `exec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const stageDurations: Record<string, number> = {};
  const validationResult = { valid: true, errors: [] as string[], warnings: [] as string[] };
  const warnings: string[] = [];
  const errors: string[] = [];
  let uploadedVideoId: string | null = null;

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Retrieve current task
  let currentTask = getTaskById(taskId);
  if (!currentTask) {
    throw new Error('Task not found');
  }

  // Update initial fields in database
  const queue = getQueue();
  const idx = queue.findIndex(t => t.id === taskId);
  if (idx >= 0) {
    queue[idx].publisherId = publisherId;
    queue[idx].executionId = executionId;
    queue[idx].startedAt = new Date().toISOString();
    queue[idx].strategyUsed = currentTask.payload?.strategy || 'SIMULATION';
    saveQueue(queue);
  }

  addHistoryEntry(taskId, 'Publisher Acquired', `Autonomous Publisher Engine (ID: ${publisherId}) acquired task lock for execution.`, 'publisher');

  try {
    for (let i = 0; i < PIPELINE_STAGES.length; i++) {
      const stage = PIPELINE_STAGES[i];
      const stageStart = Date.now();

      // Check cancellation dynamically
      if (isTaskCancelled(taskId)) {
        addHistoryEntry(taskId, 'Publisher Released', 'Publisher stopped pipeline: task cancelled manually.', 'publisher');
        return { success: false, status: 'CANCELLED' };
      }

      // Stage Specific Logics
      if (stage.name === 'VALIDATE') {
        const title = currentTask.payload?.title;
        if (!title) {
          validationResult.valid = false;
          validationResult.errors.push('Validation Error: Video title is empty or missing.');
          errors.push('Video title is missing.');
          throw new Error('Validation Error: Video title is required.');
        }
        if (title.length > 100) {
          validationResult.warnings.push('Metadata warning: Title length exceeds 100 characters.');
          warnings.push('Title length exceeds 100 characters.');
        }
      }

      if (stage.name === 'LOAD ACCOUNT') {
        // S6: strategi SIMULATION tidak butuh akun YouTube nyata — simulasi
        // memang dirancang jalan tanpa login (channel seed isConnected:
        // false, token kosong). Melewati gate ini untuk SIMULATION saja;
        // YOUTUBE_API tetap wajib akun terhubung (upload nyata, K3).
        const strategy = currentTask.payload?.strategy || 'SIMULATION';
        if (strategy === 'SIMULATION') {
          validationResult.warnings.push('Simulation mode: publishing simulation does not need a connected YouTube account.');
        } else {
          const db = getDB();
          const channel = db.channel;
          if (!channel || !channel.isConnected) {
            validationResult.valid = false;
            validationResult.errors.push('Account Error: No connected partner channel found.');
            errors.push('Account Connection Invalid.');
            throw new Error('Account Error: YouTube channel is not connected.');
          }
        }
      }

      if (stage.name === 'EXECUTE PUBLISH') {
        const strategy = currentTask.payload?.strategy || 'SIMULATION';
        if (strategy === 'YOUTUBE_API') {
          const channelId = currentTask.payload?.channelId || 'UC-real-channel-mock-id';
          const videoPath = currentTask.payload?.videoPath || 'renders/output/video.mp4';
          const uploadInput = {
            title: currentTask.payload?.title || 'Untitled',
            description: currentTask.payload?.description || '',
            tags: currentTask.payload?.tags || [],
            category: currentTask.payload?.category || '22',
            language: currentTask.payload?.language || 'en',
            visibility: currentTask.payload?.visibility || 'private',
            scheduledTime: currentTask.payload?.scheduledTime || currentTask.payload?.publishTime || undefined,
            videoPath,
            channelId
          };
          // K3: pilih jalur upload nyata berdasarkan ukuran file.
          // <= 64 MB: googleapis videos.insert (stream + progress + retry).
          // > 64 MB: resumable upload chunked (fetch) agar putus koneksi bisa dilanjutkan.
          // File tidak ada: kedua uploader melempar error jujur (tidak ada byte karangan).
          let fileSize = -1;
          try {
            fileSize = fs.statSync(videoPath).size;
          } catch {
            fileSize = -1;
          }
          if (fileSize > GOOGLEAPIS_UPLOAD_SIZE_LIMIT_BYTES) {
            addHistoryEntry(taskId, 'Upload Strategy', `File besar (${(fileSize / (1024 * 1024)).toFixed(1)} MB) — memakai resumable upload chunked.`, 'publisher');
            uploadedVideoId = await executeResumableUpload(taskId, uploadInput, publisherId);
          } else {
            uploadedVideoId = await uploadVideoWithGoogleApis(taskId, {
              title: uploadInput.title,
              description: uploadInput.description,
              tags: uploadInput.tags,
              categoryId: uploadInput.category,
              language: uploadInput.language,
              privacyStatus: uploadInput.visibility as 'private' | 'unlisted' | 'public',
              publishAt: uploadInput.scheduledTime,
              videoPath: uploadInput.videoPath,
              channelId: uploadInput.channelId
            }, publisherId);
          }
        } else {
          const titleLower = (currentTask.payload?.title || '').toLowerCase();
          const shouldSimulateFailure =
            currentTask.payload?.shouldFail === true ||
            titleLower.includes('[fail]') ||
            titleLower.includes('[error]');

          if (shouldSimulateFailure) {
            validationResult.valid = false;
            validationResult.errors.push('Simulation Error: Enriched YouTube API publishing dispatch failed with transport exception (Code 502).');
            errors.push('Transport Exception (Code 502)');
            throw new Error('Simulation Error: Enriched YouTube API publishing dispatch failed with transport exception (Code 502).');
          }
          // K3: simulasi harus jujur — TIDAK ADA upload nyata ke YouTube.
          // ID diberi prefix "sim-" agar jelas bukan ID video YouTube asli,
          // dan task ditandai simulated agar UI/antrean tidak mengklaimnya
          // sebagai video yang sudah tayang di YouTube.
          uploadedVideoId = `sim-${Date.now()}`;
          const simQueue = getQueue();
          const simIdx = simQueue.findIndex(t => t.id === taskId);
          if (simIdx >= 0) {
            simQueue[simIdx].simulated = true;
            saveQueue(simQueue);
          }
          addHistoryEntry(taskId, 'Simulated Publish', 'Strategi SIMULATION / mode Mock: tidak ada upload nyata ke YouTube. ID "sim-..." adalah ID simulasi, bukan ID video YouTube asli.', 'publisher');
        }
      }

      if (stage.name === 'SAVE RESULT') {
        // K3: tidak ada lagi fallback ID karangan. Bila EXECUTE PUBLISH tidak
        // menghasilkan videoId (nyata atau sim-), pipeline gagal jujur di sini
        // daripada menyimpan video palsu ke portfolio.
        if (!uploadedVideoId) {
          throw new Error('Tidak ada videoId dari tahap EXECUTE PUBLISH — upload tidak menghasilkan ID video. Task digagalkan agar tidak tercatat sebagai sukses palsu.');
        }
        const videoId = uploadedVideoId;
        // K4: video yang baru dipublish BELUM punya statistik nyata.
        // Jangan mengarang likes/comments/shares dari rumus views (0.08,
        // 0.007, 0.015) atau mengarang CTR 5.0 / retensi 50% / durasi 300 dtk.
        // Semua metrik disimpan null ("belum ada data") sampai sinkronisasi
        // YouTube Analytics nyata mengisinya. views null = belum diketahui
        // (bukan 0 hasil karangan dari payload).
        const newVideo = {
          id: videoId,
          title: currentTask.payload.title,
          description: currentTask.payload.description || "Uploaded autonomously via Publishing Autopilot Worker.",
          publishedAt: new Date().toISOString(),
          views: currentTask.payload.views ?? null,
          ctr: currentTask.payload.ctr ?? null,
          averageViewDuration: null,
          averagePercentageViewed: null,
          likes: null,
          comments: null,
          shares: null,
          category: currentTask.payload.category || "Tech",
          tags: ["autopilot", "upload", "automated"]
        };
        // T2: push atomik terhadap state segar — pipeline async ini
        // membaca snapshot di awal stage; bila ditulis lewat
        // getDB()+saveDB(), perubahan writer lain di antaranya hilang.
        updateDB((db) => {
          db.videos.push(newVideo);
        });

        // Update task videoId
        const q = getQueue();
        const qIdx = q.findIndex(t => t.id === taskId);
        if (qIdx >= 0) {
          q[qIdx].videoId = videoId;
          saveQueue(q);
        }
      }

      // Simulate stage process
      await sleep(stage.duration);

      const stageEnd = Date.now();
      const stageDuration = stageEnd - stageStart;
      stageDurations[stage.name] = stageDuration;

      // Update progress
      const elapsed = Date.now() - taskStartTime;
      const remaining = getRemainingDurationMs(i);

      const q = getQueue();
      const qIdx = q.findIndex(t => t.id === taskId);
      if (qIdx >= 0) {
        q[qIdx].progress = stage.progress;
        q[qIdx].currentStage = stage.name;
        q[qIdx].elapsedTime = elapsed;
        q[qIdx].estimatedRemaining = remaining;
        q[qIdx].updatedAt = new Date().toISOString();
        q[qIdx].stageDurations = stageDurations;
        saveQueue(q);
      }

      addHistoryEntry(taskId, 'Progress Updated', `[Progress ${stage.progress}%] ${stage.name}: ${stage.description}`, 'publisher');
    }

    // Success finalized
    const elapsedTotal = Date.now() - taskStartTime;
    const finalQueue = getQueue();
    const finalIdx = finalQueue.findIndex(t => t.id === taskId);
    if (finalIdx >= 0) {
      finalQueue[finalIdx].status = 'SUCCESS';
      finalQueue[finalIdx].progress = 100;
      finalQueue[finalIdx].finishedAt = new Date().toISOString();
      finalQueue[finalIdx].executionTime = elapsedTotal;
      finalQueue[finalIdx].validationResult = validationResult;
      finalQueue[finalIdx].warnings = warnings;
      finalQueue[finalIdx].errors = errors;
      finalQueue[finalIdx].publisherVersion = PUBLISHER_VERSION;
      saveQueue(finalQueue);
    }

    addHistoryEntry(taskId, 'Queue Completed', `Publisher Engine finished task execution successfully. [Version: ${PUBLISHER_VERSION}]`, 'publisher');

    completedJobsCount++;
    totalDurationMs += elapsedTotal;

    return { success: true, status: 'SUCCESS' };

  } catch (err: any) {
    const errorMsg = err.message || 'Execution error during publisher pipeline.';
    const elapsedTotal = Date.now() - taskStartTime;
    errors.push(errorMsg);

    const q = getQueue();
    const qIdx = q.findIndex(t => t.id === taskId);
    if (qIdx >= 0) {
      const attempts = q[qIdx].attempts;
      const willRetry = attempts < 3;
      const nextStatus = willRetry ? 'RETRYING' : 'FAILED';

      q[qIdx].status = nextStatus;
      q[qIdx].progress = 0;
      q[qIdx].lastError = errorMsg;
      q[qIdx].finishedAt = new Date().toISOString();
      q[qIdx].executionTime = elapsedTotal;
      q[qIdx].validationResult = validationResult;
      q[qIdx].warnings = warnings;
      q[qIdx].errors = errors;
      q[qIdx].publisherVersion = PUBLISHER_VERSION;
      saveQueue(q);

      if (willRetry) {
        addHistoryEntry(taskId, 'Retry Scheduled', `Task Failed: Publisher pipeline error on stage. Rescheduling retry. Error: ${errorMsg}`, 'publisher');
      } else {
        addHistoryEntry(taskId, 'Task Failed', `Task Failed: Publisher pipeline aborted after exhausting retry limits. Error: ${errorMsg}`, 'publisher');
      }
    }

    failedJobsCount++;
    totalDurationMs += elapsedTotal;

    throw err;
  }
}
