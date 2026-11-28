/**
 * @file publishing-service.ts
 * @description Publishing Pipeline Service for EAOS v2 multi-channel publishing orchestration, validation, execution, retry, and auditing.
 */

import { channelDb } from "./channel-db";
import { providerRegistry } from "./provider-registry";
import { channelProviderService } from "./channel-provider-service";
import { ChannelProviderCapability } from "./channel-provider";
import {
  PublishingJobRecord,
  PublishingJobStatus,
  PublishingContentType,
  PublishingContentPayload,
  PublishingAuditRecord,
  isValidStateTransition,
  redactSecretText
} from "./publishing-job";

export class PublishingPipelineService {
  /**
   * Helper to append an immutable audit log record.
   */
  private recordAudit(
    jobId: string,
    workspaceId: string,
    channelId: string,
    fromStatus: PublishingJobStatus,
    toStatus: PublishingJobStatus,
    reason: string,
    actor = "publishing_engine"
  ): PublishingAuditRecord {
    const audit: PublishingAuditRecord = {
      auditId: `aud_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      jobId,
      workspaceId,
      channelId,
      fromStatus,
      toStatus,
      reason,
      timestamp: new Date().toISOString(),
      actor
    };
    const logs = channelDb.publishingAuditLogs.get(jobId) || [];
    logs.push(audit);
    channelDb.publishingAuditLogs.set(jobId, logs);
    return audit;
  }

  /**
   * Verifies workspace ownership of channel and binding.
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
   * Maps content type to required ChannelProviderCapability.
   */
  private getRequiredCapability(contentType: PublishingContentType): ChannelProviderCapability {
    switch (contentType) {
      case "VIDEO":
        return ChannelProviderCapability.VIDEO_PUBLISH;
      case "SHORT_VIDEO":
        return ChannelProviderCapability.SHORT_VIDEO_PUBLISH;
      case "IMAGE":
        return ChannelProviderCapability.IMAGE_PUBLISH;
      case "TEXT":
        return ChannelProviderCapability.TEXT_PUBLISH;
      default:
        throw new Error(`Unsupported content type '${contentType}'`);
    }
  }

  /**
   * Creates and submits a new publishing job with preflight validation.
   */
  public async createJob(params: {
    workspaceId: string;
    channelId: string;
    providerId: string;
    contentType: PublishingContentType;
    contentPayload: PublishingContentPayload;
    scheduledAt?: string | null;
    maxAttempts?: number;
    idempotencyKey?: string;
  }): Promise<PublishingJobRecord> {
    const { workspaceId, channelId, providerId, contentType, contentPayload, scheduledAt, idempotencyKey } = params;

    // 1. Workspace and channel validation
    this.verifyWorkspaceAccess(workspaceId, channelId);

    // 2. Check idempotency
    if (idempotencyKey) {
      const existing = Array.from(channelDb.publishingJobs.values()).find(
        j => j.workspaceId === workspaceId && j.channelId === channelId && j.idempotencyKey === idempotencyKey
      );
      if (existing) {
        if (existing.currentStatus === "PUBLISHED") {
          return existing; // Return existing without duplicate execution
        }
      }
    }

    // 3. Provider and Binding validation
    const provider = providerRegistry.getProvider(providerId);
    if (!provider) {
      throw new Error(`Preflight rejected: Provider '${providerId}' is not registered`);
    }

    const binding = channelProviderService.getBinding(workspaceId, channelId, providerId);
    if (!binding || binding.status !== "ACTIVE") {
      throw new Error(`Preflight rejected: No active provider binding found for workspace '${workspaceId}', channel '${channelId}', provider '${providerId}'`);
    }

    // 4. Capability validation
    const requiredCap = this.getRequiredCapability(contentType);
    if (!provider.supportedCapabilities.includes(requiredCap)) {
      throw new Error(`Preflight rejected: Provider '${providerId}' does not support required capability '${requiredCap}' for content type '${contentType}'`);
    }

    // 5. Payload validation
    if (!contentPayload || typeof contentPayload !== "object" || !contentPayload.title || typeof contentPayload.title !== "string" || contentPayload.title.trim() === "") {
      throw new Error("Preflight rejected: Invalid job payload, 'title' is required");
    }

    // Determine max attempts
    const channelPubProfile = channelDb.publishingProfiles.get(channelId);
    const maxAttempts = params.maxAttempts || channelPubProfile?.retryPolicy?.maxAttempts || 3;

    // Create job record
    const jobId = `job_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const job: PublishingJobRecord = {
      jobId,
      workspaceId,
      channelId,
      providerId: providerId.toLowerCase(),
      contentType,
      contentPayload: {
        title: contentPayload.title.trim(),
        body: contentPayload.body || "",
        mediaUrl: contentPayload.mediaUrl || "",
        tags: Array.isArray(contentPayload.tags) ? contentPayload.tags : [],
        metadata: contentPayload.metadata || {},
        simulateError: contentPayload.simulateError,
        simulateRetryable: contentPayload.simulateRetryable
      },
      scheduledAt: scheduledAt || null,
      createdAt: nowIso,
      updatedAt: nowIso,
      attemptCount: 0,
      maxAttempts,
      currentStatus: "QUEUED",
      errorInfo: null,
      providerResultMetadata: null,
      idempotencyKey
    };

    channelDb.publishingJobs.set(jobId, job);
    this.recordAudit(jobId, workspaceId, channelId, "QUEUED", "QUEUED", "Job created and queued", "user");

    // Preflight transition: QUEUED -> VALIDATING
    this.updateJobStatus(job, "VALIDATING", "Preflight validation passed");

    // Check scheduling
    if (scheduledAt) {
      const scheduledTime = new Date(scheduledAt).getTime();
      const nowTime = Date.now();
      if (isNaN(scheduledTime)) {
        this.updateJobStatus(job, "FAILED", "Invalid scheduledAt date format");
        job.errorInfo = { message: "Invalid scheduledAt timestamp", code: "ERR_INVALID_SCHEDULE", timestamp: new Date().toISOString() };
        channelDb.saveToDisk();
        return job;
      }

      if (scheduledTime > nowTime + 5000) {
        this.updateJobStatus(job, "SCHEDULED", `Job scheduled for ${scheduledAt}`);
        channelDb.saveToDisk();
        return job;
      }
    }

    // Immediate publish: VALIDATING -> READY -> PUBLISHING
    this.updateJobStatus(job, "READY", "Ready for immediate execution");
    channelDb.saveToDisk();

    // Trigger execution
    await this.executeJob(workspaceId, channelId, jobId);
    return channelDb.publishingJobs.get(jobId)!;
  }

  /**
   * Internal helper to update job state safely with state machine enforcement.
   */
  private updateJobStatus(job: PublishingJobRecord, newStatus: PublishingJobStatus, reason: string, actor = "publishing_engine"): void {
    const oldStatus = job.currentStatus;
    if (!isValidStateTransition(oldStatus, newStatus)) {
      throw new Error(`Illegal state transition rejected: Cannot transition publishing job '${job.jobId}' from '${oldStatus}' to '${newStatus}'`);
    }
    job.currentStatus = newStatus;
    job.updatedAt = new Date().toISOString();
    this.recordAudit(job.jobId, job.workspaceId, job.channelId, oldStatus, newStatus, reason, actor);
  }

  /**
   * Executes a publishing job.
   */
  public async executeJob(workspaceId: string, channelId: string, jobId: string): Promise<PublishingJobRecord> {
    this.verifyWorkspaceAccess(workspaceId, channelId);

    const job = channelDb.publishingJobs.get(jobId);
    if (!job) {
      throw new Error(`Publishing job '${jobId}' not found`);
    }

    if (job.workspaceId !== workspaceId || job.channelId !== channelId) {
      throw new Error(`Cross-workspace access denied: Workspace '${workspaceId}' does not own job '${jobId}'`);
    }

    // Idempotency boundary checks
    if (job.currentStatus === "PUBLISHED") {
      return job; // Already published, return without duplicate execution
    }

    if (job.currentStatus === "PUBLISHING") {
      return job; // Currently publishing, avoid race condition
    }

    if (job.currentStatus === "CANCELLED") {
      throw new Error(`Cannot execute cancelled job '${jobId}'`);
    }

    // Pre-flight state check
    if (job.currentStatus === "SCHEDULED") {
      this.updateJobStatus(job, "READY", "Scheduled time arrived, preparing for execution");
    }

    if (job.currentStatus !== "READY") {
      // Transition if allowed
      this.updateJobStatus(job, "READY", "Preparing for execution");
    }

    const binding = channelProviderService.getBinding(workspaceId, channelId, job.providerId);
    if (!binding || binding.status !== "ACTIVE") {
      throw new Error(`Provider binding for '${job.providerId}' is inactive or unconfigured`);
    }

    const provider = providerRegistry.getProvider(job.providerId);
    if (!provider) {
      throw new Error(`Provider '${job.providerId}' connector is missing from registry`);
    }

    while (true) {
      if ((job.currentStatus as string) !== "PUBLISHING") {
        this.updateJobStatus(job, "PUBLISHING", `Execution attempt #${job.attemptCount + 1}`);
      }
      job.attemptCount += 1;

      try {
        let result;
        if (typeof provider.executePublish === "function") {
          result = await provider.executePublish(job, binding.config);
        } else {
          const pubId = `${job.providerId}_pub_${Date.now().toString(36)}`;
          result = {
            success: true,
            publishId: pubId,
            publishedUrl: `https://${job.providerId}.com/p/${pubId}`,
            rawMetadata: { platform: provider.displayName, status: "SUCCESS" }
          };
        }

        if (result.success) {
          job.errorInfo = null;
          job.providerResultMetadata = {
            publishId: result.publishId,
            publishedUrl: result.publishedUrl,
            timestamp: new Date().toISOString(),
            raw: result.rawMetadata
          };
          this.updateJobStatus(job, "PUBLISHED", `Published successfully to ${provider.displayName}`);
          break;
        } else {
          const isRetryable = result.retryable !== false;
          const errMessage = redactSecretText(result.error || "Provider execution failed");
          job.errorInfo = {
            message: errMessage,
            code: result.errorCode || "ERR_PUBLISH_FAILED",
            timestamp: new Date().toISOString()
          };

          if (isRetryable && job.attemptCount < job.maxAttempts) {
            this.updateJobStatus(job, "RETRYING", `Execution failed (retryable): ${errMessage}. Attempt ${job.attemptCount}/${job.maxAttempts}`);
            this.updateJobStatus(job, "READY", "Queued for retry execution");
            // Loop for next attempt
          } else {
            this.updateJobStatus(job, "FAILED", `Execution failed permanently: ${errMessage}. Max attempts reached (${job.attemptCount}/${job.maxAttempts})`);
            break;
          }
        }
      } catch (err: any) {
        const errMessage = redactSecretText(err.message || "Execution exception");
        job.errorInfo = {
          message: errMessage,
          code: "ERR_UNHANDLED_EXCEPTION",
          timestamp: new Date().toISOString()
        };

        if (job.attemptCount < job.maxAttempts) {
          this.updateJobStatus(job, "RETRYING", `Execution exception: ${errMessage}. Attempt ${job.attemptCount}/${job.maxAttempts}`);
          this.updateJobStatus(job, "READY", "Queued for retry execution");
          // Loop for next attempt
        } else {
          this.updateJobStatus(job, "FAILED", `Execution failed permanently: ${errMessage}`);
          break;
        }
      }
    }

    channelDb.saveToDisk();
    return job;
  }

  /**
   * Cancels a pending or scheduled publishing job.
   */
  public cancelJob(workspaceId: string, channelId: string, jobId: string, reason = "User requested cancellation"): PublishingJobRecord {
    this.verifyWorkspaceAccess(workspaceId, channelId);

    const job = channelDb.publishingJobs.get(jobId);
    if (!job) {
      throw new Error(`Publishing job '${jobId}' not found`);
    }

    if (job.workspaceId !== workspaceId || job.channelId !== channelId) {
      throw new Error(`Cross-workspace access denied: Workspace '${workspaceId}' does not own job '${jobId}'`);
    }

    if (job.currentStatus === "PUBLISHED") {
      throw new Error("Cannot cancel a job that has already been published");
    }

    if (job.currentStatus === "CANCELLED") {
      return job;
    }

    this.updateJobStatus(job, "CANCELLED", reason, "user");
    channelDb.saveToDisk();
    return job;
  }

  /**
   * Retries a failed or cancelled publishing job.
   */
  public async retryJob(workspaceId: string, channelId: string, jobId: string): Promise<PublishingJobRecord> {
    this.verifyWorkspaceAccess(workspaceId, channelId);

    const job = channelDb.publishingJobs.get(jobId);
    if (!job) {
      throw new Error(`Publishing job '${jobId}' not found`);
    }

    if (job.workspaceId !== workspaceId || job.channelId !== channelId) {
      throw new Error(`Cross-workspace access denied: Workspace '${workspaceId}' does not own job '${jobId}'`);
    }

    if (job.currentStatus === "PUBLISHED") {
      throw new Error("Cannot retry a job that is already published");
    }

    // Transition FAILED/CANCELLED -> QUEUED -> VALIDATING -> READY
    this.updateJobStatus(job, "QUEUED", "Manual retry initiated by user", "user");
    this.updateJobStatus(job, "VALIDATING", "Validating retry configuration");
    this.updateJobStatus(job, "READY", "Ready for retry execution");

    channelDb.saveToDisk();

    await this.executeJob(workspaceId, channelId, jobId);
    return channelDb.publishingJobs.get(jobId)!;
  }

  /**
   * Retrieves all jobs for a channel in a workspace.
   */
  public getJobsForChannel(workspaceId: string, channelId: string): PublishingJobRecord[] {
    this.verifyWorkspaceAccess(workspaceId, channelId);
    return Array.from(channelDb.publishingJobs.values())
      .filter(j => j.workspaceId === workspaceId && j.channelId === channelId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Retrieves a single publishing job.
   */
  public getJobById(workspaceId: string, channelId: string, jobId: string): PublishingJobRecord | undefined {
    this.verifyWorkspaceAccess(workspaceId, channelId);
    const job = channelDb.publishingJobs.get(jobId);
    if (!job || job.workspaceId !== workspaceId || job.channelId !== channelId) {
      return undefined;
    }
    return job;
  }

  /**
   * Retrieves audit logs for a publishing job.
   */
  public getJobAuditLogs(workspaceId: string, channelId: string, jobId: string): PublishingAuditRecord[] {
    this.verifyWorkspaceAccess(workspaceId, channelId);
    const job = channelDb.publishingJobs.get(jobId);
    if (!job || job.workspaceId !== workspaceId || job.channelId !== channelId) {
      return [];
    }
    return channelDb.publishingAuditLogs.get(jobId) || [];
  }
}

export const publishingPipelineService = new PublishingPipelineService();
