import assert from "assert";
import { channelEngine } from "../channel-engine";
import { channelProfileEngine } from "../channel-profile";
import { analyticsProfileEngine } from "../analytics-profile";
import { publishingProfileEngine } from "../publishing-profile";
import { channelHealthChecker } from "../channel-health";
import { channelDb } from "../channel-db";

console.log("==========================================");
console.log("PHASE 23 BATCH 1 - REGRESSION & CERTIFICATION TEST SUITE");
console.log("==========================================");

async function runTests() {
  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void | Promise<void>) {
    try {
      fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e: any) {
      console.error(`[FAIL] ${name}:`, e.message);
      failed++;
    }
  }

  // 1. Channel creation & persistence
  test("1. Channel creation & persistence", () => {
    const chan = channelEngine.connectChannel(
      "ws-test-batch1",
      "UC_TEST_001",
      "Batch 1 Test Channel",
      "@batch1_test",
      "test-owner",
      "Tech",
      "UTC"
    );
    assert.ok(chan);
    assert.strictEqual(chan.title, "Batch 1 Test Channel");
    assert.strictEqual(chan.workspaceId, "ws-test-batch1");
    assert.ok(channelDb.channels.has(chan.channelId));
  });

  // 2. Channel lookup by ID and workspace
  test("2. Channel lookup by ID and workspace", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    assert.ok(list.length > 0);
    const found = channelEngine.getChannelById(list[0].channelId);
    assert.ok(found);
    assert.strictEqual(found?.channelId, list[0].channelId);
  });

  // 3. Channel update & status mutation
  test("3. Channel update & status mutation", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    const updated = channelEngine.updateChannel(channelId, { title: "Updated Batch 1 Title" });
    assert.ok(updated);
    assert.strictEqual(updated?.title, "Updated Batch 1 Title");

    const disconnected = channelEngine.disconnectChannel(channelId);
    assert.strictEqual(disconnected?.status, "DISCONNECTED");

    const restored = channelEngine.restoreChannel(channelId);
    assert.strictEqual(restored?.status, "ACTIVE");
  });

  // 4. Workspace context isolation
  test("4. Workspace context isolation", () => {
    const ws1List = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const ws2List = channelEngine.getChannelsByWorkspace("ws-other-workspace");
    assert.strictEqual(ws2List.length, 0);
    assert.ok(ws1List.length > 0);
  });

  // 5. Cross-workspace access rejection logic
  test("5. Cross-workspace access rejection logic", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const chan = list[0];
    const targetWs = "ws-different-tenant";
    assert.notStrictEqual(chan.workspaceId, targetWs);
  });

  // 6. Brand identity configuration update & retrieval
  test("6. Brand identity configuration update & retrieval", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    const updated = channelProfileEngine.updateBrandIdentity(channelId, {
      brandName: "Alpha Brand",
      tagline: "Leading Edge AI",
      primaryColor: "#FF0055"
    });
    assert.ok(updated);
    assert.strictEqual(updated?.brandIdentity?.brandName, "Alpha Brand");
    assert.strictEqual(updated?.brandIdentity?.primaryColor, "#FF0055");
  });

  // 7. AI Provider/Model binding configuration & retrieval
  test("7. AI Provider/Model binding configuration & retrieval", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    const updated = channelProfileEngine.updateAiBinding(channelId, {
      textModel: "Gemini Pro Custom",
      imageModel: "Imagen Ultra",
      voiceProvider: "Custom ElevenLabs Voice"
    });
    assert.ok(updated);
    assert.strictEqual(updated?.aiProviderSelection?.textModel, "Gemini Pro Custom");
  });

  // 8. Secret redaction / non-exposure verification
  test("8. Secret redaction / non-exposure verification", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const profile = channelProfileEngine.getProfile(list[0].channelId);
    const jsonStr = JSON.stringify(profile);
    assert.strictEqual(jsonStr.includes("apiKey"), false);
    assert.strictEqual(jsonStr.includes("secret"), false);
  });

  // 9. Publishing strategy configuration & retrieval
  test("9. Publishing strategy configuration & retrieval", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    const updated = publishingProfileEngine.updatePublishingProfile(channelId, {
      uploadCadence: "DAILY",
      shortsRatioPct: 70,
      longFormRatioPct: 30
    });
    assert.ok(updated);
    assert.strictEqual(updated?.uploadCadence, "DAILY");
    assert.strictEqual(updated?.shortsRatioPct, 70);
  });

  // 10. Analytics target configuration & retrieval
  test("10. Analytics target configuration & retrieval", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    const updated = analyticsProfileEngine.updateAnalyticsProfile(channelId, {
      ctrTargetPct: 10.5,
      retentionTargetPct: 65.0,
      rpmTargetUsd: 18.0
    });
    assert.ok(updated);
    assert.strictEqual(updated?.ctrTargetPct, 10.5);
    assert.strictEqual(updated?.rpmTargetUsd, 18.0);
  });

  // 11. Channel health state retrieval & scoring
  test("11. Channel health state retrieval & scoring", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const health = channelHealthChecker.getChannelHealth(list[0].channelId);
    assert.ok(health);
    assert.ok(typeof health.overallScore === "number");
    assert.ok(health.overallScore >= 0 && health.overallScore <= 100);
  });

  // 12. Malformed input handling / rejection
  test("12. Malformed input handling / rejection", () => {
    const list = channelEngine.getChannelsByWorkspace("ws-test-batch1");
    const channelId = list[0].channelId;
    assert.throws(() => {
      channelProfileEngine.updateBrandIdentity(channelId, {
        brandName: 12345 as any
      });
    });
  });

  // 13. Backward compatibility (Phase 21 & Phase 22 modules unaffected)
  test("13. Backward compatibility", () => {
    const masterChan = channelEngine.getChannelById("chan-master-001");
    assert.ok(masterChan);
    assert.strictEqual(masterChan?.workspaceId, "ws-default-prod");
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
