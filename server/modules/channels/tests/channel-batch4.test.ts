/**
 * @file channel-batch4.test.ts
 * @description Suite of tests for Phase 23 Batch 4 — Social Media Scheduling & Execution Orchestrator.
 */

import { channelDb } from "../channel-db";
import { providerRegistry } from "../provider-registry";
import { channelProviderService } from "../channel-provider-service";
import { publishingPipelineService } from "../publishing-service";
import { publishingScheduler } from "../publishing-scheduler";
import {
  ChannelProviderConnector,
  ChannelProviderCapability,
  ChannelProviderHealth,
  ChannelProviderHealthStatus
} from "../channel-provider";

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    testsPassed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    testsFailed++;
  }
}

// Mock test provider
class TestBatch4Provider implements ChannelProviderConnector {
  public providerId = "batch4_mock";
  public displayName = "Batch 4 Mock Provider";
  public platformType: "video" = "video";
  public description = "Mock provider for Batch 4 tests";
  public supportedCapabilities = [
    ChannelProviderCapability.VIDEO_PUBLISH,
    ChannelProviderCapability.SHORT_VIDEO_PUBLISH,
    ChannelProviderCapability.IMAGE_PUBLISH,
    ChannelProviderCapability.TEXT_PUBLISH
  ];
  public authSpec = {
    authType: "API_KEY" as const,
    requiredFields: ["apiKey"],
    description: "API Key Auth"
  };

  public mockHealthStatus: ChannelProviderHealthStatus = "HEALTHY";

  public validateConfig(config: Record<string, any>) {
    return { valid: true };
  }

  public async resolveAccountIdentity(config: Record<string, any>) {
    return { accountId: "acc_b4", accountName: "Batch 4 Account", handle: "@batch4", verified: true };
  }

  public async checkHealth(config: Record<string, any>): Promise<ChannelProviderHealth> {
    return {
      status: this.mockHealthStatus,
      lastChecked: new Date().toISOString(),
      message: `Mock health status is ${this.mockHealthStatus}`
    };
  }

  public async executePublish(job: any, config: Record<string, any>): Promise<any> {
    const payload = job.contentPayload || {};
    if (payload.simulateError) {
      throw new Error(`Simulation error: ${payload.simulateError} with secret api_key=a1b2c3d4e5`);
    }
    return {
      success: true,
      publishId: `pub_b4_${Date.now()}`,
      publishedUrl: "https://mock.platform.com/post/123"
    };
  }
}

async function runBatch4Tests() {
  console.log("\n=======================================================");
  console.log(" RUNNING PHASE 23 BATCH 4 SCHEDULER & ORCHESTRATOR TESTS");
  console.log("=======================================================\n");

  const mockProvider = new TestBatch4Provider();
  providerRegistry.registerProvider(mockProvider);

  // Setup Test Channel & Workspace
  const workspaceId = "ws_b4_test";
  const channelId = "chan_b4_001";
  const otherWorkspaceId = "ws_b4_unauthorized";

  channelDb.channels.set(channelId, {
    channelId,
    workspaceId,
    title: "Batch 4 Test Channel",
    handle: "@batch4chan",
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  } as any);

  // Bind Mock Provider
  await channelProviderService.bindProviderToChannel(workspaceId, channelId, mockProvider.providerId, {
    apiKey: "secret_api_key_12345"
  });

  // -------------------------------------------------------------
  // Test 1: Scheduled Job Creation & Due Detection
  // -------------------------------------------------------------
  console.log("\n--- Test 1: Scheduled Job Creation & Due Detection ---");
  const nearFutureIso = new Date(Date.now() + 15000).toISOString();
  const farFutureIso = new Date(Date.now() + 3600000).toISOString();

  const jobPast = await publishingPipelineService.createJob({
    workspaceId,
    channelId,
    providerId: mockProvider.providerId,
    contentType: "TEXT",
    contentPayload: { title: "Past Scheduled Post" },
    scheduledAt: nearFutureIso
  });

  const jobFuture = await publishingPipelineService.createJob({
    workspaceId,
    channelId,
    providerId: mockProvider.providerId,
    contentType: "TEXT",
    contentPayload: { title: "Future Scheduled Post" },
    scheduledAt: farFutureIso
  });

  assert(jobPast.currentStatus === "SCHEDULED", "Job created with future timestamp is in SCHEDULED status");
  assert(jobFuture.currentStatus === "SCHEDULED", "Future job is in SCHEDULED status");

  // Advance scheduledAt of jobPast to simulate time elapsed
  jobPast.scheduledAt = new Date(Date.now() - 1000).toISOString();

  const dueJobs = publishingScheduler.findDueJobs();
  const dueJobIds = dueJobs.map(j => j.jobId);

  assert(dueJobIds.includes(jobPast.jobId), "findDueJobs includes past scheduled job");
  assert(!dueJobIds.includes(jobFuture.jobId), "findDueJobs excludes future scheduled job");

  // -------------------------------------------------------------
  // Test 2: Atomic Claiming & Concurrency Protection
  // -------------------------------------------------------------
  console.log("\n--- Test 2: Atomic Claiming & Concurrency Protection ---");
  const claim1 = publishingScheduler.claimJob(jobPast.jobId);
  const claim2 = publishingScheduler.claimJob(jobPast.jobId);

  assert(claim1 === true, "First claimJob call succeeds");
  assert(claim2 === false, "Second claimJob call on same jobId is rejected (duplicate claim prevented)");

  publishingScheduler.releaseJobClaim(jobPast.jobId);
  const claim3 = publishingScheduler.claimJob(jobPast.jobId);
  assert(claim3 === true, "claimJob succeeds after release");
  publishingScheduler.releaseJobClaim(jobPast.jobId);

  // -------------------------------------------------------------
  // Test 3: Due Job Processing & State Transitions
  // -------------------------------------------------------------
  console.log("\n--- Test 3: Due Job Processing & Execution ---");
  const processedSuccess = await publishingScheduler.processJob(jobPast);
  assert(processedSuccess === true, "processJob returns true for successful execution");

  const executedJobRecord = channelDb.publishingJobs.get(jobPast.jobId);
  assert(executedJobRecord?.currentStatus === "PUBLISHED", "Executed job status updated to PUBLISHED");
  assert(executedJobRecord?.providerResultMetadata?.publishedUrl !== undefined, "Provider result metadata populated");

  // -------------------------------------------------------------
  // Test 4: Provider Health Awareness
  // -------------------------------------------------------------
  console.log("\n--- Test 4: Provider Health Awareness & Deferral ---");
  mockProvider.mockHealthStatus = "UNAVAILABLE";

  const jobHealthCheck = await publishingPipelineService.createJob({
    workspaceId,
    channelId,
    providerId: mockProvider.providerId,
    contentType: "TEXT",
    contentPayload: { title: "Job when Provider Unavailable" },
    scheduledAt: new Date(Date.now() + 15000).toISOString()
  });

  jobHealthCheck.scheduledAt = new Date(Date.now() - 1000).toISOString();

  const healthProcessResult = await publishingScheduler.processJob(jobHealthCheck);
  assert(healthProcessResult === false, "processJob defers execution when provider health is UNAVAILABLE");

  const auditLogsHealth = publishingScheduler.getSchedulerAuditLogs(workspaceId, channelId);
  const healthAudit = auditLogsHealth.find(l => l.event === "PROVIDER_HEALTH_DEGRADED");
  assert(healthAudit !== undefined, "PROVIDER_HEALTH_DEGRADED event recorded in audit log");

  // Reset provider health back to HEALTHY
  mockProvider.mockHealthStatus = "HEALTHY";

  // -------------------------------------------------------------
  // Test 5: Pause & Resume Scheduler
  // -------------------------------------------------------------
  console.log("\n--- Test 5: Pause & Resume Scheduler ---");
  publishingScheduler.pauseScheduler(workspaceId, channelId);
  assert(publishingScheduler.isChannelPaused(workspaceId, channelId) === true, "Channel scheduler is paused");

  const tickWhilePaused = await publishingScheduler.tick();
  assert(tickWhilePaused.processed === 0, "tick processes 0 jobs while channel is paused");

  publishingScheduler.resumeScheduler(workspaceId, channelId);
  assert(publishingScheduler.isChannelPaused(workspaceId, channelId) === false, "Channel scheduler is resumed");

  // -------------------------------------------------------------
  // Test 6: Reschedule Job Capabilities
  // -------------------------------------------------------------
  console.log("\n--- Test 6: Reschedule Job Capabilities ---");
  const newTimeIso = new Date(Date.now() + 7200000).toISOString();
  const rescheduledJob = publishingScheduler.rescheduleJob({
    workspaceId,
    channelId,
    jobId: jobFuture.jobId,
    newScheduledAt: newTimeIso
  });

  assert(rescheduledJob.scheduledAt === newTimeIso, "Job scheduledAt timestamp updated");
  assert(rescheduledJob.currentStatus === "SCHEDULED", "Rescheduled job status set to SCHEDULED");

  let crossWsRescheduleError = false;
  try {
    publishingScheduler.rescheduleJob({
      workspaceId: otherWorkspaceId,
      channelId,
      jobId: jobFuture.jobId,
      newScheduledAt: newTimeIso
    });
  } catch (e) {
    crossWsRescheduleError = true;
  }
  assert(crossWsRescheduleError === true, "Cross-workspace reschedule request is rejected");

  // -------------------------------------------------------------
  // Test 7: Restart Recovery
  // -------------------------------------------------------------
  console.log("\n--- Test 7: Restart Recovery ---");
  const staleJobId = "job_stale_001";
  channelDb.publishingJobs.set(staleJobId, {
    jobId: staleJobId,
    workspaceId,
    channelId,
    providerId: mockProvider.providerId,
    contentType: "TEXT",
    contentPayload: { title: "Stale Job" },
    scheduledAt: null,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    attemptCount: 1,
    maxAttempts: 3,
    currentStatus: "PUBLISHING", // Crashed while publishing
    errorInfo: null,
    providerResultMetadata: null
  });

  const recoveredCount = publishingScheduler.recoverStaleJobs();
  assert(recoveredCount > 0, "recoverStaleJobs detects and resets stale PUBLISHING job");

  const recoveredJob = channelDb.publishingJobs.get(staleJobId);
  assert(recoveredJob?.currentStatus === "READY", "Stale PUBLISHING job reset to READY status");

  // -------------------------------------------------------------
  // Test 8: Secret Redaction & Audit Trail
  // -------------------------------------------------------------
  console.log("\n--- Test 8: Secret Redaction & Audit Trail ---");
  const auditRec = publishingScheduler.recordSchedulerAudit(
    "TEST_SECRET_REDACTION",
    "Failed with secret api_key=a1b2c3d4e5 and token=ghp_secretToken123",
    workspaceId,
    channelId
  );

  assert(!auditRec.details.includes("a1b2c3d4e5"), "Secret api_key value is redacted from audit log");
  assert(!auditRec.details.includes("ghp_secretToken123"), "Token value is redacted from audit log");

  // -------------------------------------------------------------
  // Test Summary
  // -------------------------------------------------------------
  console.log("\n-------------------------------------------------------");
  console.log(` BATCH 4 TEST SUMMARY: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log("-------------------------------------------------------\n");

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runBatch4Tests().catch(err => {
  console.error("Batch 4 tests crashed:", err);
  process.exit(1);
});
