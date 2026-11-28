import assert from "assert";
import { publishingPipelineService } from "../publishing-service";
import { providerRegistry } from "../provider-registry";
import { channelProviderService } from "../channel-provider-service";
import { channelEngine } from "../channel-engine";
import { channelDb } from "../channel-db";
import { ChannelProviderCapability } from "../channel-provider";
import { isValidStateTransition, redactSecretText } from "../publishing-job";

console.log("==========================================");
console.log("PHASE 23 BATCH 3 - PUBLISHING PIPELINE TEST SUITE");
console.log("==========================================");

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => void | Promise<void>) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e: any) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  // Set up test workspace, channel & provider binding
  const testWorkspaceId = "ws-batch3-test";
  const testChan = channelEngine.connectChannel(
    testWorkspaceId,
    "UC_BATCH3_TEST",
    "Batch 3 Publishing Channel",
    "@batch3_pipeline",
    "batch3-owner",
    "Automation & AI Pipeline",
    "UTC"
  );

  // Bind YouTube connector to test channel
  await channelProviderService.bindProviderToChannel(
    testWorkspaceId,
    testChan.channelId,
    "youtube",
    { channelId: "UC_BATCH3_TEST", clientId: "yt_test_client_id" }
  );

  // Bind Twitter connector to test channel for text/image
  await channelProviderService.bindProviderToChannel(
    testWorkspaceId,
    testChan.channelId,
    "twitter",
    { apiKey: "tw_key_123", apiSecret: "tw_sec_456" }
  );

  // 1. Job creation
  let createdJobId = "";
  await test("1. Job creation", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "youtube",
      contentType: "VIDEO",
      contentPayload: {
        title: "Test Video Publishing Job 001",
        body: "Sample description",
        tags: ["test", "eaos"]
      }
    });
    assert.ok(job);
    assert.strictEqual(job.workspaceId, testWorkspaceId);
    assert.strictEqual(job.channelId, testChan.channelId);
    assert.strictEqual(job.providerId, "youtube");
    assert.strictEqual(job.currentStatus, "PUBLISHED");
    createdJobId = job.jobId;
  });

  // 2. Persistence
  await test("2. Persistence", () => {
    channelDb.saveToDisk();
    channelDb.loadFromDisk();
    const fetched = publishingPipelineService.getJobById(testWorkspaceId, testChan.channelId, createdJobId);
    assert.ok(fetched);
    assert.strictEqual(fetched?.jobId, createdJobId);
    assert.strictEqual(fetched?.currentStatus, "PUBLISHED");
  });

  // 3. Workspace isolation
  await test("3. Workspace isolation", () => {
    const jobs = publishingPipelineService.getJobsForChannel(testWorkspaceId, testChan.channelId);
    assert.ok(jobs.length >= 1);
    assert.strictEqual(jobs[0].workspaceId, testWorkspaceId);
  });

  // 4. Cross-workspace rejection
  await test("4. Cross-workspace rejection", async () => {
    assert.throws(() => {
      publishingPipelineService.getJobsForChannel("ws-wrong-tenant", testChan.channelId);
    }, /Cross-workspace access denied/);

    await assert.rejects(async () => {
      await publishingPipelineService.createJob({
        workspaceId: "ws-wrong-tenant",
        channelId: testChan.channelId,
        providerId: "youtube",
        contentType: "VIDEO",
        contentPayload: { title: "Illegal Job" }
      });
    }, /Cross-workspace access denied/);
  });

  // 5. Malformed job rejection
  await test("5. Malformed job rejection", async () => {
    await assert.rejects(async () => {
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChan.channelId,
        providerId: "youtube",
        contentType: "VIDEO",
        contentPayload: { title: "" } // Invalid empty title
      });
    }, /Preflight rejected: Invalid job payload/);
  });

  // 6. Provider binding validation
  await test("6. Provider binding validation", async () => {
    await assert.rejects(async () => {
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChan.channelId,
        providerId: "tiktok", // Not bound yet
        contentType: "SHORT_VIDEO",
        contentPayload: { title: "TikTok Unbound Short" }
      });
    }, /Preflight rejected: No active provider binding found/);
  });

  // 7. Capability validation
  await test("7. Capability validation", async () => {
    // YouTube does not support TEXT_PUBLISH capability
    await assert.rejects(async () => {
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChan.channelId,
        providerId: "youtube",
        contentType: "TEXT", // Requires TEXT_PUBLISH
        contentPayload: { title: "Text Post on YouTube" }
      });
    }, /Preflight rejected: Provider 'youtube' does not support required capability/);
  });

  // 8. Preflight rejection
  await test("8. Preflight rejection", async () => {
    await assert.rejects(async () => {
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChan.channelId,
        providerId: "non_existent_provider",
        contentType: "VIDEO",
        contentPayload: { title: "Invalid Provider Job" }
      });
    }, /Preflight rejected: Provider 'non_existent_provider' is not registered/);
  });

  // 9. Immediate publish
  await test("9. Immediate publish", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: { title: "Immediate Tweet Post" }
    });
    assert.strictEqual(job.currentStatus, "PUBLISHED");
    assert.ok(job.providerResultMetadata?.publishedUrl?.includes("twitter.com"));
  });

  // 10. Scheduled publish
  let scheduledJobId = "";
  await test("10. Scheduled publish", async () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString(); // +1 day
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: { title: "Scheduled Tweet Post" },
      scheduledAt: futureDate
    });
    assert.strictEqual(job.currentStatus, "SCHEDULED");
    scheduledJobId = job.jobId;
  });

  // 11. Cancellation
  await test("11. Cancellation", () => {
    const cancelled = publishingPipelineService.cancelJob(testWorkspaceId, testChan.channelId, scheduledJobId, "User testing cancel");
    assert.strictEqual(cancelled.currentStatus, "CANCELLED");
  });

  // 12. Successful execution
  await test("12. Successful execution", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "youtube",
      contentType: "VIDEO",
      contentPayload: { title: "Success Execution Video" }
    });
    assert.strictEqual(job.currentStatus, "PUBLISHED");
    assert.strictEqual(job.attemptCount, 1);
  });

  // 13. Provider failure
  await test("13. Provider failure", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: {
        title: "Failing Job Test",
        simulateError: "Simulated Permanent Error",
        simulateRetryable: false
      }
    });
    assert.strictEqual(job.currentStatus, "FAILED");
    assert.strictEqual(job.errorInfo?.code, "ERR_INVALID_PAYLOAD");
  });

  // 14. Retryable failure
  await test("14. Retryable failure", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: {
        title: "Retryable Job Test",
        simulateError: "Simulated Rate Limit Error",
        simulateRetryable: true
      },
      maxAttempts: 3
    });
    // Will attempt maxAttempts times before failing
    assert.strictEqual(job.currentStatus, "FAILED");
    assert.strictEqual(job.attemptCount, 3);
  });

  // 15. Max retry enforcement
  await test("15. Max retry enforcement", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: {
        title: "Max Retry Test",
        simulateError: "Simulated Transient Error",
        simulateRetryable: true
      },
      maxAttempts: 2
    });
    assert.strictEqual(job.attemptCount, 2);
    assert.strictEqual(job.currentStatus, "FAILED");
  });

  // 16. Permanent failure
  await test("16. Permanent failure", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: {
        title: "Permanent Failure Test",
        simulateError: "Bad OAuth Scope",
        simulateRetryable: false
      }
    });
    assert.strictEqual(job.attemptCount, 1);
    assert.strictEqual(job.currentStatus, "FAILED");
  });

  // 17. Illegal state transition
  await test("17. Illegal state transition", () => {
    assert.strictEqual(isValidStateTransition("PUBLISHED", "QUEUED"), false);
    assert.strictEqual(isValidStateTransition("CANCELLED", "PUBLISHING"), false);
    assert.strictEqual(isValidStateTransition("QUEUED", "PUBLISHING"), false); // Must go through VALIDATING/READY
  });

  // 18. Duplicate execution protection
  await test("18. Duplicate execution protection", async () => {
    const job = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "youtube",
      contentType: "VIDEO",
      contentPayload: { title: "Single Execution Video" }
    });
    assert.strictEqual(job.currentStatus, "PUBLISHED");
    const previousAttempts = job.attemptCount;

    // Trigger executeJob again on published job
    const rerun = await publishingPipelineService.executeJob(testWorkspaceId, testChan.channelId, job.jobId);
    assert.strictEqual(rerun.currentStatus, "PUBLISHED");
    assert.strictEqual(rerun.attemptCount, previousAttempts); // Didn't increment
  });

  // 19. Idempotency
  await test("19. Idempotency", async () => {
    const key = "idem_key_999";
    const job1 = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: { title: "Idempotent Tweet" },
      idempotencyKey: key
    });

    const job2 = await publishingPipelineService.createJob({
      workspaceId: testWorkspaceId,
      channelId: testChan.channelId,
      providerId: "twitter",
      contentType: "TEXT",
      contentPayload: { title: "Idempotent Tweet Duplicate" },
      idempotencyKey: key
    });

    assert.strictEqual(job1.jobId, job2.jobId);
  });

  // 20. Credential redaction
  await test("20. Credential redaction", () => {
    const rawError = "OAuth failed with api_key='sk_live_secret123456' and bearer='AIzaSy_12345'";
    const redacted = redactSecretText(rawError);
    assert.strictEqual(redacted.includes("sk_live_secret123456"), false);
    assert.strictEqual(redacted.includes("AIzaSy_12345"), false);
    assert.ok(redacted.includes("[REDACTED]"));
  });

  // 21. Audit/history persistence
  await test("21. Audit/history persistence", () => {
    const auditLogs = publishingPipelineService.getJobAuditLogs(testWorkspaceId, testChan.channelId, createdJobId);
    assert.ok(auditLogs.length >= 2);
    assert.strictEqual(auditLogs[0].jobId, createdJobId);
  });

  // 22. Batch 1 regression
  await test("22. Batch 1 regression", () => {
    const masterChan = channelEngine.getChannelById("chan-master-001");
    assert.ok(masterChan);
    assert.strictEqual(masterChan?.title, "Global Tech & AI Automation");
  });

  // 23. Batch 2 regression
  await test("23. Batch 2 regression", () => {
    const ytProvider = providerRegistry.getProvider("youtube");
    assert.ok(ytProvider);
    assert.strictEqual(ytProvider?.displayName, "YouTube");
    const bindings = channelProviderService.getBindingsForChannel("ws-default-prod", "chan-master-001");
    assert.ok(bindings.length >= 1);
  });

  // 24. Build compatibility
  await test("24. Build compatibility", () => {
    const allProviders = providerRegistry.listProviders();
    assert.ok(allProviders.length >= 6);
  });

  console.log("------------------------------------------");
  console.log(`TOTAL PASSED: ${passed}`);
  console.log(`TOTAL FAILED: ${failed}`);
  console.log("==========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
