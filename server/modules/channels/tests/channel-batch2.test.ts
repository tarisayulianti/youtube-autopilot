import assert from "assert";
import { providerRegistry, ChannelProviderRegistry } from "../provider-registry";
import { channelProviderService } from "../channel-provider-service";
import { channelEngine } from "../channel-engine";
import { channelDb } from "../channel-db";
import { redactProviderConfig, ChannelProviderCapability, ChannelProviderConnector } from "../channel-provider";

console.log("==========================================");
console.log("PHASE 23 BATCH 2 - PROVIDER CONNECTOR TEST SUITE");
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

  // Set up test channel
  const testWorkspaceId = "ws-batch2-test";
  const testChan = channelEngine.connectChannel(
    testWorkspaceId,
    "UC_BATCH2_TEST",
    "Batch 2 Multi-Platform Channel",
    "@batch2_multi",
    "batch2-owner",
    "Multi-Platform Tech",
    "UTC"
  );

  // 1. Provider registration
  await test("1. Provider registration", () => {
    const customRegistry = new ChannelProviderRegistry();
    const testAdapter: ChannelProviderConnector = {
      providerId: "test_platform",
      displayName: "Test Platform",
      platformType: "social",
      description: "Custom test platform adapter",
      supportedCapabilities: [ChannelProviderCapability.CONTENT_PUBLISH],
      authSpec: { authType: "API_KEY", requiredFields: ["apiKey"], description: "Test API Key" },
      validateConfig: (cfg) => ({ valid: !!cfg?.apiKey }),
      checkHealth: () => ({ status: "HEALTHY", lastChecked: new Date().toISOString() }),
      resolveAccountIdentity: () => ({ accountId: "acc_test", accountName: "Test Account", verified: true })
    };
    customRegistry.registerProvider(testAdapter);
    assert.ok(customRegistry.hasProvider("test_platform"));
  });

  // 2. Duplicate provider rejection
  await test("2. Duplicate provider rejection", () => {
    assert.throws(() => {
      providerRegistry.registerProvider({
        providerId: "youtube",
        displayName: "YouTube Duplicate",
        platformType: "video",
        description: "Dup",
        supportedCapabilities: [],
        authSpec: { authType: "OAUTH2", requiredFields: [], description: "" },
        validateConfig: () => ({ valid: true }),
        checkHealth: () => ({ status: "HEALTHY", lastChecked: new Date().toISOString() }),
        resolveAccountIdentity: () => ({ verified: false })
      });
    }, /Duplicate provider registration rejected/);
  });

  // 3. Provider lookup
  await test("3. Provider lookup", () => {
    const yt = providerRegistry.getProvider("youtube");
    assert.ok(yt);
    assert.strictEqual(yt?.displayName, "YouTube");
    assert.strictEqual(providerRegistry.hasProvider("youtube"), true);
  });

  // 4. Provider enumeration
  await test("4. Provider enumeration", () => {
    const list = providerRegistry.listProviders();
    assert.ok(list.length >= 6);
    const providerIds = list.map(p => p.providerId);
    assert.ok(providerIds.includes("youtube"));
    assert.ok(providerIds.includes("tiktok"));
    assert.ok(providerIds.includes("instagram"));
    assert.ok(providerIds.includes("facebook"));
    assert.ok(providerIds.includes("twitter"));
    assert.ok(providerIds.includes("linkedin"));
  });

  // 5. Capability lookup
  await test("5. Capability lookup", () => {
    const caps = providerRegistry.getCapabilities("youtube");
    assert.ok(caps.includes(ChannelProviderCapability.VIDEO_PUBLISH));
    assert.ok(caps.includes(ChannelProviderCapability.SHORT_VIDEO_PUBLISH));
  });

  // 6. Unknown provider rejection
  await test("6. Unknown provider rejection", () => {
    assert.throws(() => {
      providerRegistry.getCapabilities("unknown_provider_xyz");
    }, /Unknown provider/);
  });

  // 7. Channel/provider binding
  await test("7. Channel/provider binding", async () => {
    const binding = await channelProviderService.bindProviderToChannel(
      testWorkspaceId,
      testChan.channelId,
      "tiktok",
      { appId: "tiktok_app_123", openId: "usr_open_456" }
    );
    assert.ok(binding);
    assert.strictEqual(binding.providerId, "tiktok");
    assert.strictEqual(binding.workspaceId, testWorkspaceId);
  });

  // 8. Provider configuration validation
  await test("8. Provider configuration validation", async () => {
    const yt = providerRegistry.getProvider("youtube")!;
    const val = yt.validateConfig({});
    assert.strictEqual(val.valid, true); // Basic config validation check
  });

  // 9. Workspace isolation
  await test("9. Workspace isolation", () => {
    const bindings = channelProviderService.getBindingsForChannel(testWorkspaceId, testChan.channelId);
    assert.ok(bindings.length >= 1);
    assert.strictEqual(bindings[0].workspaceId, testWorkspaceId);
  });

  // 10. Cross-workspace access rejection
  await test("10. Cross-workspace access rejection", async () => {
    assert.throws(() => {
      channelProviderService.getBindingsForChannel("ws-wrong-tenant", testChan.channelId);
    }, /Cross-workspace access denied/);

    await assert.rejects(async () => {
      await channelProviderService.bindProviderToChannel("ws-wrong-tenant", testChan.channelId, "twitter", { apiKey: "key" });
    }, /Cross-workspace access denied/);
  });

  // 11. Secret redaction
  await test("11. Secret redaction", async () => {
    await channelProviderService.bindProviderToChannel(
      testWorkspaceId,
      testChan.channelId,
      "twitter",
      { apiKey: "secret_api_key_123", apiSecret: "super_secret_token" }
    );
    const bindings = channelProviderService.getBindingsForChannel(testWorkspaceId, testChan.channelId);
    const twitterBinding = bindings.find(b => b.providerId === "twitter");
    assert.ok(twitterBinding);
    assert.strictEqual(twitterBinding?.config.apiKey, "[REDACTED]");
    assert.strictEqual(twitterBinding?.config.apiSecret, "[REDACTED]");
  });

  // 12. Provider health state
  await test("12. Provider health state", async () => {
    const health = await channelProviderService.checkBindingHealth(testWorkspaceId, testChan.channelId, "tiktok");
    assert.ok(health);
    assert.strictEqual(health.status, "HEALTHY");
  });

  // 13. Provider removal
  await test("13. Provider removal", () => {
    const removed = channelProviderService.removeProviderBinding(testWorkspaceId, testChan.channelId, "twitter");
    assert.strictEqual(removed, true);
    const bindings = channelProviderService.getBindingsForChannel(testWorkspaceId, testChan.channelId);
    assert.strictEqual(bindings.some(b => b.providerId === "twitter"), false);
  });

  // 14. Persistence
  await test("14. Persistence", () => {
    channelDb.saveToDisk();
    channelDb.loadFromDisk();
    const binding = channelProviderService.getBinding(testWorkspaceId, testChan.channelId, "tiktok");
    assert.ok(binding);
    assert.strictEqual(binding?.providerId, "tiktok");
  });

  // 15. Backward compatibility
  await test("15. Backward compatibility", () => {
    const masterChan = channelEngine.getChannelById("chan-master-001");
    assert.ok(masterChan);
    const masterBindings = channelProviderService.getBindingsForChannel("ws-default-prod", "chan-master-001");
    assert.ok(masterBindings.length >= 1);
    assert.strictEqual(masterBindings[0].providerId, "youtube");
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
