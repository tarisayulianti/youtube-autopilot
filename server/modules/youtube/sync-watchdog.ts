import { getYouTubeDB, saveYouTubeDB, getSyncJobs, updateSyncJob } from './db.js';
import { YouTubeSyncJob } from './types.js';

/**
 * Sync Watchdog
 * Scans active jobs on application startup and marks running jobs older than 15 minutes as failed.
 */
export function initializeSyncWatchdog(): void {
  console.log('[YouTube Watchdog] Initializing startup recovery scanner...');
  try {
    const db = getYouTubeDB();
    const now = Date.now();
    const fifteenMinutesMs = 15 * 60 * 1000;
    let recoveredCount = 0;

    db.youtube_sync_jobs = db.youtube_sync_jobs.map((job) => {
      if (job.status === 'running') {
        // Use updatedAt, fallback to startedAt
        const refTimeStr = job.updatedAt || job.startedAt;
        const refTime = new Date(refTimeStr).getTime();
        
        if (now - refTime > fifteenMinutesMs) {
          recoveredCount++;
          return {
            ...job,
            status: 'failed',
            completedAt: new Date().toISOString(),
            error: 'stale_sync_recovered',
            updatedAt: new Date().toISOString()
          };
        }
      }
      return job;
    });

    if (recoveredCount > 0) {
      saveYouTubeDB(db);
      console.log(`[YouTube Watchdog] Successfully recovered and failed ${recoveredCount} stale running sync jobs.`);
    } else {
      console.log('[YouTube Watchdog] No stale sync jobs detected during startup scan.');
    }
  } catch (error) {
    console.warn('[YouTube Watchdog] Error running startup watchdog scan:', error);
  }
}

/**
 * SyncHealthService
 * Analyzes stored synchronization jobs and groups them into live health reports.
 */
export const SyncHealthService = {
  getJobHealthReport() {
    const jobs = getSyncJobs();
    const now = Date.now();
    const fifteenMinutesMs = 15 * 60 * 1000;

    const report = {
      summary: {
        totalJobs: jobs.length,
        activeCount: 0,
        staleRunningCount: 0,
        failedCount: 0,
        completedCount: 0
      },
      jobs: {
        active: [] as YouTubeSyncJob[],
        stale: [] as YouTubeSyncJob[],
        failed: [] as YouTubeSyncJob[],
        completed: [] as YouTubeSyncJob[]
      },
      lastSystemScan: new Date().toISOString()
    };

    jobs.forEach((job) => {
      if (job.status === 'completed') {
        report.summary.completedCount++;
        report.jobs.completed.push(job);
      } else if (job.status === 'failed') {
        report.summary.failedCount++;
        report.jobs.failed.push(job);
      } else {
        // Job has status 'running' or 'pending'
        const refTimeStr = job.updatedAt || job.startedAt;
        const refTime = new Date(refTimeStr).getTime();

        if (now - refTime > fifteenMinutesMs) {
          report.summary.staleRunningCount++;
          report.jobs.stale.push(job);
        } else {
          report.summary.activeCount++;
          report.jobs.active.push(job);
        }
      }
    });

    return report;
  }
};
