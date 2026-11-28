/**
 * @file channel-batch5.test.ts
 * @description Comprehensive Test Suite for Phase 23 Batch 5: Multi-Channel Analytics, Performance Intelligence & Channel Health.
 */

import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { analyticsService } from "../analytics-service";
import { channelDb, ChannelAnalyticsSnapshotRecord } from "../channel-db";
import { channelEngine } from "../channel-engine";
import { channelHealthChecker } from "../channel-health";
import { channelProviderService } from "../channel-provider-service";
import { providerRegistry } from "../provider-registry";
import { publishingPipelineService } from "../publishing-service";

// T2: isolasi — channel-db menulis app_db.json lewat getDB()/saveDB().
// Tanpa override, test ini menulis data/app_db.json ASLI dan balapan
// dengan test lain yang berjalan paralel di worker berbeda. Arahkan ke DB
// temp per proses (resolusi path di server/db.ts lazy; tidak ada
// pemanggilan getDB() di top-level modul yang di-import).
const __t2TestDir = fs.mkdtempSync(path.join(os.tmpdir(), `yt-batch5-${process.pid}-`));
process.env.YT_APP_DB_PATH = path.join(__t2TestDir, 'app_db.json');
afterAll(() => {
  try {
    fs.rmSync(__t2TestDir, { recursive: true, force: true });
  } catch {}
});

describe("Phase 23 Batch 5: Multi-Channel Analytics, Performance Intelligence & Channel Health", () => {
  const testWorkspaceId = "ws-default-prod";
  let testChannelId = "chan-batch5-test-001";
  const foreignWorkspaceId = "ws-unauthorized-hacker";

  beforeEach(async () => {
    // Reset database state for testing
    channelDb.channels.clear();
    channelDb.profiles.clear();
    channelDb.analyticsProfiles.clear();
    channelDb.publishingProfiles.clear();
    channelDb.providerBindings.clear();
    channelDb.publishingJobs.clear();
    channelDb.analyticsSnapshots.clear();

    // Create test channel under testWorkspaceId
    const createdChan = channelEngine.connectChannel(
      testWorkspaceId,
      "UC_batch5_test_001",
      "Batch 5 Analytics Master Channel",
      "@Batch5Master",
      "test-user-b5@eaos.internal",
      "AI & Data Intelligence"
    );
    testChannelId = createdChan.channelId;

    // Bind YouTube and Twitter providers to test channel
    await channelProviderService.bindProviderToChannel(
      testWorkspaceId,
      testChannelId,
      "youtube",
      { mockViews: 50000, mockLikes: 4200, mockComments: 850, mockShares: 320 }
    );

    await channelProviderService.bindProviderToChannel(
      testWorkspaceId,
      testChannelId,
      "twitter",
      { mockViews: 18000, mockLikes: 950, mockComments: 120, mockShares: 450 }
    );
  });

  describe("1. Metric Normalization Layer", () => {
    it("should correctly normalize raw numeric metrics from provider payloads", () => {
      const raw = {
        views: "12500",
        likes: 1420,
        comments: 184,
        shares: "95.5",
        engagement: 1699,
        watchTime: 820,
        followers: 5400,
        subscribers: 12500
      };

      const normalized = analyticsService.normalizeProviderMetrics(raw);

      expect(normalized.views).toBe(12500);
      expect(normalized.likes).toBe(1420);
      expect(normalized.comments).toBe(184);
      expect(normalized.shares).toBe(95.5);
      expect(normalized.engagement).toBe(1699);
      expect(normalized.watchTime).toBe(820);
      expect(normalized.followers).toBe(5400);
      expect(normalized.subscribers).toBe(12500);
    });

    it("should set missing or invalid metrics to null without fabricating values", () => {
      const raw = {
        views: -50, // invalid negative number
        likes: undefined,
        comments: null,
        shares: "invalid_string"
      };

      const normalized = analyticsService.normalizeProviderMetrics(raw);

      expect(normalized.views).toBeNull();
      expect(normalized.likes).toBeNull();
      expect(normalized.comments).toBeNull();
      expect(normalized.shares).toBeNull();
    });
  });

  describe("2. Provider Analytics Collection & Persistence", () => {
    it("should collect analytics snapshots for all bound providers of a channel", async () => {
      const snapshots = await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId);

      expect(snapshots).toHaveLength(2);
      expect(snapshots.map(s => s.providerId)).toContain("youtube");
      expect(snapshots.map(s => s.providerId)).toContain("twitter");

      for (const s of snapshots) {
        expect(s.workspaceId).toBe(testWorkspaceId);
        expect(s.channelId).toBe(testChannelId);
        expect(s.collectionStatus).toBe("SUCCESS");
        expect(s.snapshotId).toBeDefined();
        expect(channelDb.analyticsSnapshots.has(s.snapshotId)).toBe(true);
      }
    });

    it("should collect analytics snapshot for a specific target provider", async () => {
      const snapshots = await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId, "youtube");

      expect(snapshots).toHaveLength(1);
      expect(snapshots[0].providerId).toBe("youtube");
      expect(snapshots[0].metrics.views).toBe(50000);
    });

    it("should handle provider errors gracefully and record FAILED collection status", async () => {
      // Rebind YouTube with simulateAnalyticsError
      await channelProviderService.bindProviderToChannel(
        testWorkspaceId,
        testChannelId,
        "youtube",
        { simulateAnalyticsError: "YouTube Analytics API Rate Limited (429)" }
      );

      const snapshots = await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId, "youtube");

      expect(snapshots).toHaveLength(1);
      expect(snapshots[0].collectionStatus).toBe("FAILED");
      expect(snapshots[0].errorMessage).toContain("YouTube Analytics API Rate Limited");
      expect(snapshots[0].metrics.views).toBeNull();
    });

    it("should enforce cross-workspace security isolation during analytics collection", async () => {
      await expect(
        analyticsService.collectAnalyticsSnapshot(foreignWorkspaceId, testChannelId)
      ).rejects.toThrow("Cross-workspace access denied");
    });
  });

  describe("3. Aggregation & Historical Retrieval Engine", () => {
    it("should retrieve historical snapshots sorted by timestamp descending", async () => {
      await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId, "youtube");
      
      // Wait briefly to ensure distinct timestamps
      await new Promise(r => setTimeout(r, 10));
      await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId, "youtube");

      const history = analyticsService.getHistoricalSnapshots(testWorkspaceId, testChannelId, { providerId: "youtube" });

      expect(history.length).toBeGreaterThanOrEqual(2);
      expect(new Date(history[0].timestamp).getTime()).toBeGreaterThanOrEqual(new Date(history[1].timestamp).getTime());
    });

    it("should aggregate snapshots into daily, weekly, and monthly metric windows", async () => {
      await analyticsService.collectAnalyticsSnapshot(testWorkspaceId, testChannelId, "youtube");

      const summary = analyticsService.getAnalyticsSummary(testWorkspaceId, testChannelId);

      expect(summary.channelId).toBe(testChannelId);
      expect(summary.workspaceId).toBe(testWorkspaceId);
      expect(summary.latestSnapshot).not.toBeNull();
      expect(summary.daily.snapshotCount).toBeGreaterThanOrEqual(1);
      expect(summary.weekly.snapshotCount).toBeGreaterThanOrEqual(1);
      expect(summary.monthly.snapshotCount).toBeGreaterThanOrEqual(1);
      expect(summary.daily.metrics.views).toBe(50000);
    });

    it("should enforce cross-workspace security during historical retrieval and summary generation", () => {
      expect(() => {
        analyticsService.getHistoricalSnapshots(foreignWorkspaceId, testChannelId);
      }).toThrow("Cross-workspace access denied");

      expect(() => {
        analyticsService.getAnalyticsSummary(foreignWorkspaceId, testChannelId);
      }).toThrow("Cross-workspace access denied");
    });
  });

  describe("4. Publishing Performance Intelligence", () => {
    it("should calculate correct publishing performance stats and success rates", async () => {
      // Submit job 1 scheduled in future (pending)
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChannelId,
        providerId: "youtube",
        contentType: "VIDEO",
        contentPayload: { title: "Test Job 1", body: "Body 1" },
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      });

      // Submit job 2 for immediate execution (will publish)
      await publishingPipelineService.createJob({
        workspaceId: testWorkspaceId,
        channelId: testChannelId,
        providerId: "youtube",
        contentType: "VIDEO",
        contentPayload: { title: "Test Job 2", body: "Body 2" }
      });

      const perf = analyticsService.getPublishingPerformance(testWorkspaceId, testChannelId);

      expect(perf.totalJobs).toBe(2);
      expect(perf.successfulJobs).toBe(1);
      expect(perf.scheduledJobs).toBe(1);
      expect(perf.successRatePct).toBe(50);
      expect(perf.providerPerformance.youtube).toBeDefined();
      expect(perf.providerPerformance.youtube.totalJobs).toBe(2);
    });
  });

  describe("5. Channel Health Architecture Integration", () => {
    it("should evaluate channel health status accurately as HEALTHY for active connected channels", () => {
      const healthReport = channelHealthChecker.getChannelHealth(testChannelId);

      expect(healthReport.channelId).toBe(testChannelId);
      expect(healthReport.status).toBe("HEALTHY");
      expect(healthReport.overallScore).toBeGreaterThanOrEqual(90);
      expect(healthReport.subsystems.publishing).toBeDefined();
      expect(healthReport.subsystems.analytics).toBeDefined();
    });

    it("should report UNKNOWN health status for non-existent channel records", () => {
      const healthReport = channelHealthChecker.getChannelHealth("chan-non-existent-999");

      expect(healthReport.status).toBe("UNKNOWN");
      expect(healthReport.overallScore).toBe(0);
    });

    it("should report UNAVAILABLE health status for disconnected channels", () => {
      channelEngine.disconnectChannel(testChannelId);

      const healthReport = channelHealthChecker.getChannelHealth(testChannelId);

      expect(healthReport.status).toBe("UNAVAILABLE");
    });
  });
});
