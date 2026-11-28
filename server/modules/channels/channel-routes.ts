/**
 * @file channel-routes.ts
 * @description Express Router exposing REST endpoints for Channel Management, Profiles, Analytics, Publishing & Health.
 */

import { Router } from "express";
import { channelEngine } from "./channel-engine";
import { channelProfileEngine } from "./channel-profile";
import { analyticsProfileEngine } from "./analytics-profile";
import { publishingProfileEngine } from "./publishing-profile";
import { channelHealthChecker } from "./channel-health";
import { channelMigrationEngine } from "./channel-migration";
import { channelContextResolver, ChannelAuthenticatedRequest } from "./channel-context";
import { providerRegistry } from "./provider-registry";
import { channelProviderService } from "./channel-provider-service";
import { publishingPipelineService } from "./publishing-service";
import { publishingScheduler } from "./publishing-scheduler";
import { analyticsService } from "./analytics-service";

const router = Router();

// Apply channel context middleware
router.use(channelContextResolver.middleware());

// Helper to enforce workspace ownership
function verifyWorkspaceOwnership(req: any, channelId: string): { valid: boolean; statusCode?: number; error?: string; channel?: any } {
  const channel = channelEngine.getChannelById(channelId);
  if (!channel) {
    return { valid: false, statusCode: 404, error: "Channel not found" };
  }

  const requestedWorkspaceId = (req.headers["x-workspace-id"] as string) || (req.query.workspaceId as string) || req.body?.workspaceId;
  if (requestedWorkspaceId && channel.workspaceId !== requestedWorkspaceId) {
    return { valid: false, statusCode: 403, error: "Cross-workspace access denied" };
  }

  return { valid: true, channel };
}

// GET /api/channels/health
router.get(["/channels/health", "/api/channels/health"], (req, res) => {
  const authReq = req as ChannelAuthenticatedRequest;
  const chanId = (req.query.channelId as string) || authReq.channelContext?.channelId || "chan-master-001";
  const health = channelHealthChecker.getChannelHealth(chanId);
  res.json({ success: true, data: health, error: null });
});

// GET /api/channels
router.get(["/channels", "/api/channels"], (req, res) => {
  const authReq = req as ChannelAuthenticatedRequest;
  const wsId = (req.headers["x-workspace-id"] as string) || (req.query.workspaceId as string) || authReq.channelContext?.workspaceId || "ws-default-prod";
  const list = channelEngine.getChannelsByWorkspace(wsId);
  res.json({ success: true, data: list, error: null });
});

// POST /api/channels
router.post(["/channels", "/api/channels"], (req, res) => {
  const { workspaceId, youtubeChannelId, title, handle, owner, niche, timezone } = req.body;
  if (title !== undefined && typeof title !== "string") {
    return res.status(400).json({ success: false, data: null, error: "Invalid channel title" });
  }
  const chan = channelEngine.connectChannel(
    workspaceId || "ws-default-prod",
    youtubeChannelId || `UC_${Date.now()}`,
    title || "New YouTube Channel",
    handle || `@channel_${Date.now()}`,
    owner || "user-owner",
    niche || "Technology",
    timezone || "Asia/Jakarta"
  );
  res.json({ success: true, data: chan, error: null });
});

// POST /api/channels/import
router.post(["/channels/import", "/api/channels/import"], (req, res) => {
  const { workspaceId, payload } = req.body;
  const chan = channelEngine.importConfiguration(workspaceId || "ws-default-prod", typeof payload === "string" ? payload : JSON.stringify(payload));
  if (!chan) {
    return res.status(400).json({ success: false, data: null, error: "Failed to import channel configuration" });
  }
  res.json({ success: true, data: chan, error: null });
});

// POST /api/channels/migration/run
router.post(["/channels/migration/run", "/api/channels/migration/run"], (req, res) => {
  const migration = channelMigrationEngine.runMigration();
  res.json({ success: true, data: migration, error: null });
});

// ==========================================
// BATCH 2: PROVIDER CONNECTOR REGISTRY
// ==========================================

// GET /api/channels/providers - List all registered provider connectors
router.get(["/channels/providers", "/api/channels/providers"], (req, res) => {
  const providers = providerRegistry.listProviders().map(p => ({
    providerId: p.providerId,
    displayName: p.displayName,
    platformType: p.platformType,
    description: p.description,
    supportedCapabilities: p.supportedCapabilities,
    authSpec: p.authSpec
  }));
  res.json({ success: true, data: providers, error: null });
});

// GET /api/channels/providers/:providerId - Get specific provider connector metadata
router.get(["/channels/providers/:providerId", "/api/channels/providers/:providerId"], (req, res) => {
  const provider = providerRegistry.getProvider(req.params.providerId);
  if (!provider) {
    return res.status(404).json({ success: false, data: null, error: `Unknown provider '${req.params.providerId}'` });
  }
  res.json({
    success: true,
    data: {
      providerId: provider.providerId,
      displayName: provider.displayName,
      platformType: provider.platformType,
      description: provider.description,
      supportedCapabilities: provider.supportedCapabilities,
      authSpec: provider.authSpec
    },
    error: null
  });
});

// ==========================================
// BATCH 4: GLOBAL SCHEDULER CONTROLS
// ==========================================

// POST /api/channels/scheduler/tick - Trigger manual tick
router.post(["/channels/scheduler/tick", "/api/channels/scheduler/tick"], async (req, res) => {
  try {
    const result = await publishingScheduler.tick();
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Scheduler tick failed" });
  }
});

// GET /api/channels/scheduler/status - Get global scheduler status
router.get(["/channels/scheduler/status", "/api/channels/scheduler/status"], (req, res) => {
  const status = publishingScheduler.getStatus();
  res.json({ success: true, data: status, error: null });
});

// POST /api/channels/scheduler/pause - Pause global scheduler
router.post(["/channels/scheduler/pause", "/api/channels/scheduler/pause"], (req, res) => {
  const status = publishingScheduler.pauseScheduler();
  res.json({ success: true, data: status, error: null });
});

// POST /api/channels/scheduler/resume - Resume global scheduler
router.post(["/channels/scheduler/resume", "/api/channels/scheduler/resume"], (req, res) => {
  const status = publishingScheduler.resumeScheduler();
  res.json({ success: true, data: status, error: null });
});

// GET /api/channels/:id
router.get(["/channels/:id", "/api/channels/:id"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  res.json({ success: true, data: check.channel, error: null });
});

// PUT /api/channels/:id
router.put(["/channels/:id", "/api/channels/:id"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const updated = channelEngine.updateChannel(req.params.id, req.body);
  res.json({ success: !!updated, data: updated, error: updated ? null : "Update failed" });
});

// DELETE /api/channels/:id
router.delete(["/channels/:id", "/api/channels/:id"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const archived = channelEngine.archiveChannel(req.params.id);
  res.json({ success: !!archived, data: archived, error: archived ? null : "Archive failed" });
});

// POST /api/channels/:id/archive
router.post(["/channels/:id/archive", "/api/channels/:id/archive"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const chan = channelEngine.archiveChannel(req.params.id);
  res.json({ success: !!chan, data: chan, error: chan ? null : "Archive failed" });
});

// POST /api/channels/:id/restore
router.post(["/channels/:id/restore", "/api/channels/:id/restore"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const chan = channelEngine.restoreChannel(req.params.id);
  res.json({ success: !!chan, data: chan, error: chan ? null : "Restore failed" });
});

// POST /api/channels/:id/connect
router.post(["/channels/:id/connect", "/api/channels/:id/connect"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const chan = channelEngine.restoreChannel(req.params.id);
  res.json({ success: !!chan, data: chan, error: chan ? null : "Connect failed" });
});

// POST /api/channels/:id/disconnect
router.post(["/channels/:id/disconnect", "/api/channels/:id/disconnect"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const chan = channelEngine.disconnectChannel(req.params.id);
  res.json({ success: !!chan, data: chan, error: chan ? null : "Disconnect failed" });
});

// POST /api/channels/:id/clone
router.post(["/channels/:id/clone", "/api/channels/:id/clone"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const { targetTitle, targetHandle } = req.body;
  const cloned = channelEngine.cloneChannelSettings(req.params.id, targetTitle || "Cloned Channel", targetHandle || `@cloned_${Date.now()}`);
  res.json({ success: !!cloned, data: cloned, error: cloned ? null : "Clone failed" });
});

// GET /api/channels/:id/export
router.get(["/channels/:id/export", "/api/channels/:id/export"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const jsonExport = channelEngine.exportConfiguration(req.params.id);
  res.header("Content-Type", "application/json");
  res.send(jsonExport);
});

// GET /api/channels/:id/profile
router.get(["/channels/:id/profile", "/api/channels/:id/profile"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const profile = channelProfileEngine.getProfile(req.params.id);
  res.json({ success: true, data: profile, error: null });
});

// PUT /api/channels/:id/profile
router.put(["/channels/:id/profile", "/api/channels/:id/profile"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const updated = channelProfileEngine.updateProfile(req.params.id, req.body);
  res.json({ success: true, data: updated, error: null });
});

// PUT /api/channels/:id/brand
router.put(["/channels/:id/brand", "/api/channels/:id/brand"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const updated = channelProfileEngine.updateBrandIdentity(req.params.id, req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Invalid brand payload" });
  }
});

// PUT /api/channels/:id/ai-binding
router.put(["/channels/:id/ai-binding", "/api/channels/:id/ai-binding"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const updated = channelProfileEngine.updateAiBinding(req.params.id, req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Invalid AI binding payload" });
  }
});

// GET /api/channels/:id/analytics
router.get(["/channels/:id/analytics", "/api/channels/:id/analytics"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const analyticsProfile = analyticsProfileEngine.getAnalyticsProfile(req.params.id);
  const latestSnapshots = analyticsService.getHistoricalSnapshots(check.channel.workspaceId, req.params.id, { limit: 1 });
  res.json({
    success: true,
    data: {
      profile: analyticsProfile,
      latestSnapshot: latestSnapshots[0] || null
    },
    error: null
  });
});

// GET /api/channels/:id/analytics/history
router.get(["/channels/:id/analytics/history", "/api/channels/:id/analytics/history"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const providerId = req.query.providerId as string | undefined;
    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

    const history = analyticsService.getHistoricalSnapshots(wsId, req.params.id, { providerId, startDate, endDate, limit });
    res.json({ success: true, data: history, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch analytics history" });
  }
});

// GET /api/channels/:id/analytics/summary
router.get(["/channels/:id/analytics/summary", "/api/channels/:id/analytics/summary"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const summary = analyticsService.getAnalyticsSummary(wsId, req.params.id);
    res.json({ success: true, data: summary, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch analytics summary" });
  }
});

// POST /api/channels/:id/analytics/collect
router.post(["/channels/:id/analytics/collect", "/api/channels/:id/analytics/collect"], async (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const providerId = req.body?.providerId || (req.query.providerId as string);
    const snapshots = await analyticsService.collectAnalyticsSnapshot(wsId, req.params.id, providerId);
    res.json({ success: true, data: snapshots, error: null });
  } catch (err: any) {
    const statusCode = err.message.includes("Cross-workspace") ? 403 : err.message.includes("not found") ? 404 : 400;
    res.status(statusCode).json({ success: false, data: null, error: err.message || "Analytics collection failed" });
  }
});

// GET /api/channels/:id/publishing/performance
router.get(["/channels/:id/publishing/performance", "/api/channels/:id/publishing/performance"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const providerId = req.query.providerId as string | undefined;
    const perf = analyticsService.getPublishingPerformance(wsId, req.params.id, providerId);
    res.json({ success: true, data: perf, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch publishing performance" });
  }
});

// PUT /api/channels/:id/analytics
router.put(["/channels/:id/analytics", "/api/channels/:id/analytics"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const updated = analyticsProfileEngine.updateAnalyticsProfile(req.params.id, req.body);
  res.json({ success: true, data: updated, error: null });
});

// GET /api/channels/:id/publishing
router.get(["/channels/:id/publishing", "/api/channels/:id/publishing"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const publishing = publishingProfileEngine.getPublishingProfile(req.params.id);
  res.json({ success: true, data: publishing, error: null });
});

// PUT /api/channels/:id/publishing
router.put(["/channels/:id/publishing", "/api/channels/:id/publishing"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const updated = publishingProfileEngine.updatePublishingProfile(req.params.id, req.body);
  res.json({ success: true, data: updated, error: null });
});

// GET /api/channels/:id/health
router.get(["/channels/:id/health", "/api/channels/:id/health"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const health = channelHealthChecker.getChannelHealth(req.params.id);
  res.json({ success: true, data: health, error: null });
});

// ==========================================
// BATCH 2: PROVIDER CONNECTOR ENDPOINTS
// ==========================================

// GET /api/channels/:id/providers - List active provider bindings for a channel
router.get(["/channels/:id/providers", "/api/channels/:id/providers"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const bindings = channelProviderService.getBindingsForChannel(wsId, req.params.id);
    res.json({ success: true, data: bindings, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch bindings" });
  }
});

// POST /api/channels/:id/providers/bind - Bind or update a provider binding for a channel
router.post(["/channels/:id/providers/bind", "/api/channels/:id/providers/bind"], async (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const { providerId, config, status } = req.body;
  if (!providerId || typeof providerId !== "string") {
    return res.status(400).json({ success: false, data: null, error: "Missing or invalid providerId" });
  }
  try {
    const wsId = check.channel.workspaceId;
    const binding = await channelProviderService.bindProviderToChannel(wsId, req.params.id, providerId, config || {}, status);
    res.json({ success: true, data: binding, error: null });
  } catch (err: any) {
    const statusCode = err.message.includes("Unknown provider") ? 404 : 400;
    res.status(statusCode).json({ success: false, data: null, error: err.message || "Binding failed" });
  }
});

// POST /api/channels/:id/providers/:providerId/health - Check health of provider binding
router.post(["/channels/:id/providers/:providerId/health", "/api/channels/:id/providers/:providerId/health"], async (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const health = await channelProviderService.checkBindingHealth(wsId, req.params.id, req.params.providerId);
    res.json({ success: true, data: health, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Health check failed" });
  }
});

// DELETE /api/channels/:id/providers/:providerId - Remove provider binding
router.delete(["/channels/:id/providers/:providerId", "/api/channels/:id/providers/:providerId"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const removed = channelProviderService.removeProviderBinding(wsId, req.params.id, req.params.providerId);
    if (!removed) {
      return res.status(404).json({ success: false, data: null, error: "Provider binding not found" });
    }
    res.json({ success: true, data: { channelId: req.params.id, providerId: req.params.providerId, removed: true }, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Removal failed" });
  }
});

// ==========================================
// BATCH 3: PUBLISHING PIPELINE ENDPOINTS
// ==========================================

// POST /api/channels/:id/publishing/jobs - Create publishing job
router.post(["/channels/:id/publishing/jobs", "/api/channels/:id/publishing/jobs"], async (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const { providerId, contentType, contentPayload, scheduledAt, maxAttempts, idempotencyKey } = req.body;
  if (!providerId || !contentType || !contentPayload) {
    return res.status(400).json({ success: false, data: null, error: "Missing required fields: providerId, contentType, contentPayload" });
  }
  try {
    const wsId = check.channel.workspaceId;
    const job = await publishingPipelineService.createJob({
      workspaceId: wsId,
      channelId: req.params.id,
      providerId,
      contentType,
      contentPayload,
      scheduledAt,
      maxAttempts,
      idempotencyKey
    });
    res.json({ success: true, data: job, error: null });
  } catch (err: any) {
    const statusCode = err.message.includes("Preflight rejected") ? 400 : 500;
    res.status(statusCode).json({ success: false, data: null, error: err.message || "Job creation failed" });
  }
});

// GET /api/channels/:id/publishing/jobs - List publishing jobs for a channel
router.get(["/channels/:id/publishing/jobs", "/api/channels/:id/publishing/jobs"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const jobs = publishingPipelineService.getJobsForChannel(wsId, req.params.id);
    res.json({ success: true, data: jobs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch jobs" });
  }
});

// GET /api/channels/:id/publishing/jobs/:jobId - Get job details and audit logs
router.get(["/channels/:id/publishing/jobs/:jobId", "/api/channels/:id/publishing/jobs/:jobId"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const job = publishingPipelineService.getJobById(wsId, req.params.id, req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, data: null, error: `Publishing job '${req.params.jobId}' not found` });
    }
    const auditLogs = publishingPipelineService.getJobAuditLogs(wsId, req.params.id, req.params.jobId);
    res.json({ success: true, data: { job, auditLogs }, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch job" });
  }
});

// POST /api/channels/:id/publishing/jobs/:jobId/cancel - Cancel job
router.post(["/channels/:id/publishing/jobs/:jobId/cancel", "/api/channels/:id/publishing/jobs/:jobId/cancel"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const reason = req.body?.reason || "Cancelled by client";
    const job = publishingPipelineService.cancelJob(wsId, req.params.id, req.params.jobId, reason);
    res.json({ success: true, data: job, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Cancellation failed" });
  }
});

// POST /api/channels/:id/publishing/jobs/:jobId/retry - Retry failed job
router.post(["/channels/:id/publishing/jobs/:jobId/retry", "/api/channels/:id/publishing/jobs/:jobId/retry"], async (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const job = await publishingPipelineService.retryJob(wsId, req.params.id, req.params.jobId);
    res.json({ success: true, data: job, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Retry failed" });
  }
});

// ==========================================
// BATCH 4: SCHEDULER & ORCHESTRATOR ENDPOINTS
// ==========================================

// POST /api/channels/:id/publishing/jobs/:jobId/reschedule - Reschedule job
router.post(["/channels/:id/publishing/jobs/:jobId/reschedule", "/api/channels/:id/publishing/jobs/:jobId/reschedule"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  const { newScheduledAt } = req.body;
  if (!newScheduledAt) {
    return res.status(400).json({ success: false, data: null, error: "Missing required field: newScheduledAt" });
  }
  try {
    const wsId = check.channel.workspaceId;
    const job = publishingScheduler.rescheduleJob({
      workspaceId: wsId,
      channelId: req.params.id,
      jobId: req.params.jobId,
      newScheduledAt
    });
    res.json({ success: true, data: job, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: err.message || "Reschedule failed" });
  }
});

// GET /api/channels/:id/scheduler/status or /api/channels/scheduler/status - Get scheduler status
router.get(["/channels/:id/scheduler/status", "/api/channels/:id/scheduler/status", "/channels/scheduler/status", "/api/channels/scheduler/status"], (req, res) => {
  const channelId = req.params.id;
  let wsId: string | undefined = undefined;
  if (channelId) {
    const check = verifyWorkspaceOwnership(req, channelId);
    if (!check.valid) {
      return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
    }
    wsId = check.channel.workspaceId;
  }
  const status = publishingScheduler.getStatus(wsId, channelId);
  res.json({ success: true, data: status, error: null });
});

// POST /api/channels/:id/scheduler/pause or /api/channels/scheduler/pause - Pause scheduler
router.post(["/channels/:id/scheduler/pause", "/api/channels/:id/scheduler/pause", "/channels/scheduler/pause", "/api/channels/scheduler/pause"], (req, res) => {
  const channelId = req.params.id;
  let wsId: string | undefined = undefined;
  if (channelId) {
    const check = verifyWorkspaceOwnership(req, channelId);
    if (!check.valid) {
      return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
    }
    wsId = check.channel.workspaceId;
  }
  const status = publishingScheduler.pauseScheduler(wsId, channelId);
  res.json({ success: true, data: status, error: null });
});

// POST /api/channels/:id/scheduler/resume or /api/channels/scheduler/resume - Resume scheduler
router.post(["/channels/:id/scheduler/resume", "/api/channels/:id/scheduler/resume", "/channels/scheduler/resume", "/api/channels/scheduler/resume"], (req, res) => {
  const channelId = req.params.id;
  let wsId: string | undefined = undefined;
  if (channelId) {
    const check = verifyWorkspaceOwnership(req, channelId);
    if (!check.valid) {
      return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
    }
    wsId = check.channel.workspaceId;
  }
  const status = publishingScheduler.resumeScheduler(wsId, channelId);
  res.json({ success: true, data: status, error: null });
});

// GET /api/channels/:id/scheduler/audit - Get scheduler audit logs
router.get(["/channels/:id/scheduler/audit", "/api/channels/:id/scheduler/audit"], (req, res) => {
  const check = verifyWorkspaceOwnership(req, req.params.id);
  if (!check.valid) {
    return res.status(check.statusCode!).json({ success: false, data: null, error: check.error });
  }
  try {
    const wsId = check.channel.workspaceId;
    const logs = publishingScheduler.getSchedulerAuditLogs(wsId, req.params.id);
    res.json({ success: true, data: logs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: err.message || "Failed to fetch scheduler audit logs" });
  }
});

export default router;
