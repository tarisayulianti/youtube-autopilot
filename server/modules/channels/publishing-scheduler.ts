/**
 * @file publishing-scheduler.ts
 * @description Social Media Scheduling & Execution Orchestrator for EAOS v2.
 * Manages due-job detection, atomic claiming, concurrency protection, retry/backoff,
 * provider health awareness, restart recovery, pause/resume, and rescheduling.
 */

import { channelDb } from "./channel-db";
import { providerRegistry } from "./provider-registry";
import { channelProviderService } from "./channel-provider-service";
import { publishingPipelineService } from "./publishing-service";
import {
  PublishingJobRecord,
  PublishingJobStatus,
  PublishingAuditRecord,
  isValidStateTransition,
  redactSecretText
} from "./publishing-job";

export interface SchedulerStatusReport {
  isPaused: boolean;
  pausedChannels: string[];
  activeClaimsCount: number;
  activeClaimJobIds: string[];
  lastTickTime: string | null;
  dueJobsCount: number;
  processedTotal: number;
  recoveredTotal: number;
}

export interface SchedulerAuditRecord {
  auditId: string;
  jobId?: string;
  workspaceId?: string;
  channelId?: string;
  event: string;
  details: string;
  timestamp: string;
}

export class PublishingScheduler {
  private static instance: PublishingScheduler;

  private isGlobalPaused = false;
  private pausedChannels: Set<string> = new Set();
  private activeClaims: Set<string> = new Set();
  private lastTickTime: string | null = null;
  private processedTotal = 0;
  private recoveredTotal = 0;
  private isTickRunning = false;
  private timerHandle: NodeJS.Timeout | null = null;
  public schedulerAuditLogs: SchedulerAuditRecord[] = [];

  private constructor() {
    this.recoverStaleJobs();
  }

  public static getInstance(): PublishingScheduler {
    if (!PublishingScheduler.instance) {
      PublishingScheduler.instance = new PublishingScheduler();
    }
    return PublishingScheduler.instance;
  }

  /**
   * Helper to verify workspace ownership of channel.
   */
  private verifyWorkspaceAccess(workspaceId: string, channelId: string): void {
    const channel = channelDb.channels.get(channelId);
    if (!channel) {
      throw new Error(`Channel '${channelId}' not found`);
    }
    if (channel.workspaceId !== workspaceId) {
      throw new Error(`Cross-workspace access denied: Workspace '${workspaceId}' does not own channel '${channelId}'`);
    }
  }

  /**
   * Records an immutable scheduler audit log entry.
   */
  public recordSchedulerAudit(
    event: string,
    details: string,
    workspaceId?: string,
    channelId?: string,
    jobId?: string
  ): SchedulerAuditRecord {
    const audit: SchedulerAuditRecord = {
      auditId: `schaud_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      jobId,
      workspaceId,
      channelId,
      event,
      details: redactSecretText(details),
      timestamp: new Date().toISOString()
    };
    this.schedulerAuditLogs.push(audit);
    if (this.schedulerAuditLogs.length > 500) {
      this.schedulerAuditLogs.shift();
    }
    return audit;
  }

  /**
   * Retrieves scheduler audit logs filtered by workspace/channel if supplied.
   */
  public getSchedulerAuditLogs(workspaceId?: string, channelId?: string): SchedulerAuditRecord[] {
    return this.schedulerAuditLogs.filter(log => {
      if (workspaceId && log.workspaceId && log.workspaceId !== workspaceId) return false;
      if (channelId && log.channelId && log.channelId !== channelId) return false;
      return true;
    });
  }

  /**
   * Starts automatic scheduler background execution loop.
   */
  public start(intervalMs = 5000): void {
    if (this.timerHandle) return;
    this.recoverStaleJobs();
    this.timerHandle = setInterval(() => {
      this.tick().catch(err => {
        console.error("[PublishingScheduler] Error during tick execution:", err);
      });
    }, intervalMs);
    this.recordSchedulerAudit("SCHEDULER_STARTED", `Scheduler started with interval ${intervalMs}ms`);
  }

  /**
   * Stops background execution loop.
   */
  public stop(): void {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
      this.recordSchedulerAudit("SCHEDULER_STOPPED", "Scheduler background loop stopped");
    }
  }

  /**
   * Pauses scheduler globally or for a specific channel.
   */
  public pauseScheduler(workspaceId?: string, channelId?: string): SchedulerStatusReport {
    if (channelId && workspaceId) {
      this.verifyWorkspaceAccess(workspaceId, channelId);
      this.pausedChannels.add(channelId);
      this.recordSchedulerAudit("SCHEDULER_PAUSED_CHANNEL", `Channel ${channelId} paused`, workspaceId, channelId);
    } else {
      this.isGlobalPaused = true;
      this.recordSchedulerAudit("SCHEDULER_PAUSED_GLOBAL", "Global scheduler paused");
    }
    return this.getStatus(workspaceId, channelId);
  }

  /**
   * Resumes scheduler globally or for a specific channel.
   */
  public resumeScheduler(workspaceId?: string, channelId?: string): SchedulerStatusReport {
    if (channelId && workspaceId) {
      this.verifyWorkspaceAccess(workspaceId, channelId);
      this.pausedChannels.delete(channelId);
      this.recordSchedulerAudit("SCHEDULER_RESUMED_CHANNEL", `Channel ${channelId} resumed`, workspaceId, channelId);
    } else {
      this.isGlobalPaused = false;
      this.recordSchedulerAudit("SCHEDULER_RESUMED_GLOBAL", "Global scheduler resumed");
    }
    return this.getStatus(workspaceId, channelId);
  }

  /**
   * Checks if a channel or global scheduler is paused.
   */
  public isChannelPaused(workspaceId: string, channelId: string): boolean {
    if (this.isGlobalPaused) return true;
    return this.pausedChannels.has(channelId);
  }

  /**
   * Atomically claims a job for execution. Prevents duplicate execution and race conditions.
   */
  public claimJob(jobId: string): boolean {
    if (this.activeClaims.has(jobId)) {
      return false; // Already claimed by another worker or tick cycle
    }
    this.activeClaims.add(jobId);
    return true;
  }

  /**
   * Releases an atomic job claim.
   */
  public releaseJobClaim(jobId: string): void {
    this.activeClaims.delete(jobId);
  }

  /**
   * Finds all jobs due for publishing (`SCHEDULED` and `scheduledAt` <= now).
   */
  public findDueJobs(): PublishingJobRecord[] {
    const nowMs = Date.now();
    return Array.from(channelDb.publishingJobs.values())
      .filter(j => {
        if (j.currentStatus !== "SCHEDULED") return false;
        if (!j.scheduledAt) return false;
        const schedMs = new Date(j.scheduledAt).getTime();
        return !isNaN(schedMs) && schedMs <= nowMs;
      })
      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime());
  }

  /**
   * Scans for stale or missed jobs after server restart and recovers them.
   */
  public recoverStaleJobs(): number {
    let recovered = 0;
    const nowMs = Date.now();

    for (const job of channelDb.publishingJobs.values()) {
      // 1. Recover interrupted jobs stuck in PUBLISHING / RETRYING
      if (job.currentStatus === "PUBLISHING" || job.currentStatus === "RETRYING") {
        if (!this.activeClaims.has(job.jobId)) {
          job.currentStatus = "READY";
          job.updatedAt = new Date().toISOString();
          this.recordSchedulerAudit(
            "RESTART_RECOVERY_STALE_JOB",
            `Stale job '${job.jobId}' reset from ${job.currentStatus} to READY during restart recovery`,
            job.workspaceId,
            job.channelId,
            job.jobId
          );
          recovered++;
        }
      }

      // 2. Recover missed scheduled jobs (past scheduledAt)
      if (job.currentStatus === "SCHEDULED" && job.scheduledAt) {
        const schedMs = new Date(job.scheduledAt).getTime();
        if (!isNaN(schedMs) && schedMs < nowMs - 60000) {
          // Missed by over a minute during downtime
          this.recordSchedulerAudit(
            "RESTART_RECOVERY_MISSED_SCHEDULE",
            `Missed scheduled job '${job.jobId}' (scheduled at ${job.scheduledAt}) detected during restart recovery`,
            job.workspaceId,
            job.channelId,
            job.jobId
          );
          recovered++;
        }
      }
    }

    if (recovered > 0) {
      this.recoveredTotal += recovered;
      channelDb.saveToDisk();
    }
    return recovered;
  }

  /**
   * Reschedules a publishing job to a new time.
   */
  public rescheduleJob(params: {
    workspaceId: string;
    channelId: string;
    jobId: string;
    newScheduledAt: string;
  }): PublishingJobRecord {
    const { workspaceId, channelId, jobId, newScheduledAt } = params;

    this.verifyWorkspaceAccess(workspaceId, channelId);

    const job = channelDb.publishingJobs.get(jobId);
    if (!job) {
      throw new Error(`Publishing job '${jobId}' not found`);
    }

    if (job.workspaceId !== workspaceId || job.channelId !== channelId) {
      throw new Error(`Cross-workspace access denied: Workspace '${workspaceId}' does not own job '${jobId}'`);
    }

    if (job.currentStatus === "PUBLISHED") {
      throw new Error("Cannot reschedule a job that has already been published");
    }

    const newTime = new Date(newScheduledAt).getTime();
    if (isNaN(newTime)) {
      throw new Error("Invalid newScheduledAt timestamp date format");
    }

    const oldScheduledAt = job.scheduledAt;
    const oldStatus = job.currentStatus;

    if (!isValidStateTransition(oldStatus, "SCHEDULED")) {
      throw new Error(`Illegal state transition: Cannot transition job from '${oldStatus}' to 'SCHEDULED'`);
    }

    job.scheduledAt = new Date(newScheduledAt).toISOString();
    job.currentStatus = "SCHEDULED";
    job.updatedAt = new Date().toISOString();

    this.recordSchedulerAudit(
      "JOB_RESCHEDULED",
      `Job '${jobId}' rescheduled from ${oldScheduledAt || 'immediate'} to ${job.scheduledAt}`,
      workspaceId,
      channelId,
      jobId
    );

    const audits = channelDb.publishingAuditLogs.get(jobId) || [];
    audits.push({
      auditId: `aud_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      jobId,
      workspaceId,
      channelId,
      fromStatus: oldStatus,
      toStatus: "SCHEDULED",
      reason: `Rescheduled to ${job.scheduledAt} by scheduler orchestrator`,
      timestamp: new Date().toISOString(),
      actor: "scheduler"
    });
    channelDb.publishingAuditLogs.set(jobId, audits);

    channelDb.saveToDisk();
    return job;
  }

  /**
   * Processes a single due publishing job through atomic claiming, health validation, and execution.
   */
  public async processJob(job: PublishingJobRecord): Promise<boolean> {
    // 1. Verify cross-workspace ownership
    try {
      this.verifyWorkspaceAccess(job.workspaceId, job.channelId);
    } catch (e: any) {
      this.recordSchedulerAudit(
        "EXECUTION_SECURITY_REJECTED",
        `Security check failed for job '${job.jobId}': ${e.message}`,
        job.workspaceId,
        job.channelId,
        job.jobId
      );
      return false;
    }

    // 2. Check channel pause state
    if (this.isChannelPaused(job.workspaceId, job.channelId)) {
      return false;
    }

    // 3. Atomic claiming
    if (!this.claimJob(job.jobId)) {
      // Concurrency protection: Already claimed
      return false;
    }

    try {
      // 4. Provider health awareness check
      const binding = channelProviderService.getBinding(job.workspaceId, job.channelId, job.providerId);
      if (!binding || binding.status !== "ACTIVE") {
        this.recordSchedulerAudit(
          "PROVIDER_BINDING_INACTIVE",
          `Provider binding '${job.providerId}' is inactive or missing for channel '${job.channelId}', deferring job execution`,
          job.workspaceId,
          job.channelId,
          job.jobId
        );
        // Reschedule slightly in future for retry
        job.scheduledAt = new Date(Date.now() + 10000).toISOString();
        channelDb.saveToDisk();
        return false;
      }

      const health = await channelProviderService.checkBindingHealth(job.workspaceId, job.channelId, job.providerId);
      if (health.status === "UNAVAILABLE") {
        this.recordSchedulerAudit(
          "PROVIDER_HEALTH_DEGRADED",
          `Provider '${job.providerId}' health is ${health.status} (${health.message || 'No health detail'}). Deferring execution.`,
          job.workspaceId,
          job.channelId,
          job.jobId
        );

        // Calculate backoff delay based on attempts
        const delayMs = Math.min(Math.pow(2, job.attemptCount) * 5000, 300000); // Max 5 mins
        job.scheduledAt = new Date(Date.now() + delayMs).toISOString();
        channelDb.saveToDisk();
        return false;
      }

      // 5. Execute Job via PublishingPipelineService Batch 3
      this.recordSchedulerAudit(
        "EXECUTING_DUE_JOB",
        `Executing due job '${job.jobId}' on provider '${job.providerId}'`,
        job.workspaceId,
        job.channelId,
        job.jobId
      );

      const executedJob = await publishingPipelineService.executeJob(job.workspaceId, job.channelId, job.jobId);
      this.processedTotal++;

      this.recordSchedulerAudit(
        "JOB_EXECUTION_RESULT",
        `Job '${job.jobId}' execution finished with status '${executedJob.currentStatus}'`,
        job.workspaceId,
        job.channelId,
        job.jobId
      );

      return executedJob.currentStatus === "PUBLISHED";
    } catch (err: any) {
      const redactedErr = redactSecretText(err.message || "Scheduler execution exception");
      this.recordSchedulerAudit(
        "JOB_EXECUTION_EXCEPTION",
        `Exception during execution of job '${job.jobId}': ${redactedErr}`,
        job.workspaceId,
        job.channelId,
        job.jobId
      );
      return false;
    } finally {
      this.releaseJobClaim(job.jobId);
    }
  }

  /**
   * Main scheduler tick cycle. Finds due jobs and executes them sequentially or concurrently.
   */
  public async tick(): Promise<{ processed: number; dueCount: number }> {
    if (this.isTickRunning) {
      return { processed: 0, dueCount: 0 }; // Prevents overlapping tick cycles
    }

    this.isTickRunning = true;
    this.lastTickTime = new Date().toISOString();
    let processed = 0;

    try {
      if (this.isGlobalPaused) {
        return { processed: 0, dueCount: 0 };
      }

      const dueJobs = this.findDueJobs();

      for (const job of dueJobs) {
        if (this.isGlobalPaused) break;
        const success = await this.processJob(job);
        if (success) processed++;
      }

      return { processed, dueCount: dueJobs.length };
    } finally {
      this.isTickRunning = false;
    }
  }

  /**
   * Returns current scheduler status report.
   */
  public getStatus(workspaceId?: string, channelId?: string): SchedulerStatusReport {
    const dueJobs = this.findDueJobs().filter(j => {
      if (workspaceId && j.workspaceId !== workspaceId) return false;
      if (channelId && j.channelId !== channelId) return false;
      return true;
    });

    const activeClaimsForContext = Array.from(this.activeClaims).filter(jobId => {
      if (!workspaceId && !channelId) return true;
      const j = channelDb.publishingJobs.get(jobId);
      if (!j) return false;
      if (workspaceId && j.workspaceId !== workspaceId) return false;
      if (channelId && j.channelId !== channelId) return false;
      return true;
    });

    const isPaused = channelId && workspaceId ? this.isChannelPaused(workspaceId, channelId) : this.isGlobalPaused;

    return {
      isPaused,
      pausedChannels: Array.from(this.pausedChannels),
      activeClaimsCount: activeClaimsForContext.length,
      activeClaimJobIds: activeClaimsForContext,
      lastTickTime: this.lastTickTime,
      dueJobsCount: dueJobs.length,
      processedTotal: this.processedTotal,
      recoveredTotal: this.recoveredTotal
    };
  }
}

export const publishingScheduler = PublishingScheduler.getInstance();
