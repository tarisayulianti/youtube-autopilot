/**
 * @file workspace-routes.ts
 * @description Express Router exposing REST endpoints for Organizations, Workspaces, Members, Channels, Quotas, & Health.
 */

import { Router } from "express";
import { organizationEngine } from "./organization-engine";
import { workspaceEngine } from "./workspace-engine";
import { memberEngine } from "./member-engine";
import { channelEngine } from "./channel-engine";
import { storageEngine } from "./storage-engine";
import { configEngine } from "./config-engine";
import { quotaEngine } from "./quota-engine";
import { workspaceHealthChecker } from "./workspace-health";
import { workspaceMigrationEngine } from "./workspace-migration";
import { workspaceContextResolver, WorkspaceAuthenticatedRequest } from "./workspace-context";

const router = Router();

// Apply workspace context middleware
router.use(workspaceContextResolver.middleware());

// GET /api/workspaces/health
router.get(["/workspaces/health", "/api/workspaces/health"], (req, res) => {
  const authReq = req as WorkspaceAuthenticatedRequest;
  const wsId = (req.query.workspaceId as string) || authReq.workspaceContext?.workspaceId || "ws-default-prod";
  const health = workspaceHealthChecker.getWorkspaceHealth(wsId);
  res.json({ success: true, data: health });
});

// GET /api/workspaces/organizations
router.get(["/workspaces/organizations", "/api/workspaces/organizations"], (req, res) => {
  const orgs = organizationEngine.getAllOrganizations();
  res.json({ success: true, data: orgs });
});

// POST /api/workspaces/organizations
router.post(["/workspaces/organizations", "/api/workspaces/organizations"], (req, res) => {
  const { name, ownerEmail, plan } = req.body;
  // HONESTY (K4): previously a missing ownerEmail silently became the fake
  // "owner@example.com" and was stored as the org's payment email. Require it.
  if (!ownerEmail || typeof ownerEmail !== "string" || !ownerEmail.includes("@")) {
    return res.status(400).json({ success: false, error: "ownerEmail is required and must be a valid email address" });
  }
  const org = organizationEngine.createOrganization(name || "New Organization", ownerEmail, plan);
  res.json({ success: true, data: org });
});

// GET /api/workspaces
router.get(["/workspaces", "/api/workspaces"], (req, res) => {
  const orgId = req.query.organizationId as string;
  const list = workspaceEngine.getAllWorkspaces(orgId);
  res.json({ success: true, data: list });
});

// POST /api/workspaces
router.post(["/workspaces", "/api/workspaces"], (req, res) => {
  const { organizationId, name, ownerId, description, region, timezone } = req.body;
  const ws = workspaceEngine.createWorkspace(
    organizationId || "org-default-001",
    name || "New Workspace",
    ownerId || "user-owner",
    description || "",
    region || "asia-southeast1",
    timezone || "Asia/Jakarta"
  );
  res.json({ success: true, data: ws });
});

// POST /api/workspaces/import
router.post(["/workspaces/import", "/api/workspaces/import"], (req, res) => {
  const { organizationId, payload } = req.body;
  const ws = workspaceEngine.importWorkspace(organizationId || "org-default-001", payload);
  res.json({ success: !!ws, data: ws });
});

// POST /api/workspaces/migration/run
router.post(["/workspaces/migration/run", "/api/workspaces/migration/run"], (req, res) => {
  const migration = workspaceMigrationEngine.runMigration();
  res.json({ success: true, data: migration });
});

// GET /api/workspaces/:id
router.get(["/workspaces/:id", "/api/workspaces/:id"], (req, res) => {
  const ws = workspaceEngine.getWorkspaceById(req.params.id);
  if (!ws) return res.status(404).json({ success: false, error: "Workspace not found" });
  res.json({ success: true, data: ws });
});

// PUT /api/workspaces/:id
router.put(["/workspaces/:id", "/api/workspaces/:id"], (req, res) => {
  const updated = workspaceEngine.updateWorkspace(req.params.id, req.body);
  res.json({ success: !!updated, data: updated });
});

// DELETE /api/workspaces/:id
router.delete(["/workspaces/:id", "/api/workspaces/:id"], (req, res) => {
  const archived = workspaceEngine.archiveWorkspace(req.params.id);
  res.json({ success: !!archived, data: archived });
});

// POST /api/workspaces/:id/archive
router.post(["/workspaces/:id/archive", "/api/workspaces/:id/archive"], (req, res) => {
  const ws = workspaceEngine.archiveWorkspace(req.params.id);
  res.json({ success: !!ws, data: ws });
});

// POST /api/workspaces/:id/restore
router.post(["/workspaces/:id/restore", "/api/workspaces/:id/restore"], (req, res) => {
  const ws = workspaceEngine.restoreWorkspace(req.params.id);
  res.json({ success: !!ws, data: ws });
});

// POST /api/workspaces/:id/clone
router.post(["/workspaces/:id/clone", "/api/workspaces/:id/clone"], (req, res) => {
  const { newName, newOwnerId } = req.body;
  const ws = workspaceEngine.cloneWorkspace(req.params.id, newName || "Cloned Workspace", newOwnerId || "user-owner");
  res.json({ success: !!ws, data: ws });
});

// GET /api/workspaces/:id/export
router.get(["/workspaces/:id/export", "/api/workspaces/:id/export"], (req, res) => {
  const jsonExport = workspaceEngine.exportWorkspace(req.params.id);
  res.header("Content-Type", "application/json");
  res.send(jsonExport);
});

// GET /api/workspaces/:id/members
router.get(["/workspaces/:id/members", "/api/workspaces/:id/members"], (req, res) => {
  const members = memberEngine.getWorkspaceMembers(req.params.id);
  res.json({ success: true, data: members });
});

// POST /api/workspaces/:id/members
router.post(["/workspaces/:id/members", "/api/workspaces/:id/members"], (req, res) => {
  const { email, name, role } = req.body;
  const member = memberEngine.inviteMember(req.params.id, email, name, role);
  res.json({ success: true, data: member });
});

// GET /api/workspaces/:id/channels
router.get(["/workspaces/:id/channels", "/api/workspaces/:id/channels"], (req, res) => {
  const channels = channelEngine.getWorkspaceChannels(req.params.id);
  res.json({ success: true, data: channels });
});

// POST /api/workspaces/:id/channels
router.post(["/workspaces/:id/channels", "/api/workspaces/:id/channels"], (req, res) => {
  const { youtubeChannelId, title, customUrl, subscriberCount, isPrimary } = req.body;
  const chan = channelEngine.addChannel(req.params.id, youtubeChannelId, title, customUrl, subscriberCount, isPrimary);
  res.json({ success: true, data: chan });
});

// GET /api/workspaces/:id/storage
router.get(["/workspaces/:id/storage", "/api/workspaces/:id/storage"], (req, res) => {
  const usage = storageEngine.getWorkspaceStorageUsage(req.params.id);
  res.json({ success: true, data: usage });
});

// POST /api/workspaces/:id/storage/purge
router.post(["/workspaces/:id/storage/purge", "/api/workspaces/:id/storage/purge"], (req, res) => {
  const purgeResult = storageEngine.purgeTemporaryStorage(req.params.id);
  res.json({ success: true, data: purgeResult });
});

// GET /api/workspaces/:id/quotas
router.get(["/workspaces/:id/quotas", "/api/workspaces/:id/quotas"], (req, res) => {
  const quota = quotaEngine.getWorkspaceQuota(req.params.id);
  const forecasts = quotaEngine.getQuotaForecasts(req.params.id);
  res.json({ success: true, data: { quota, forecasts } });
});

// GET /api/workspaces/:id/config
router.get(["/workspaces/:id/config", "/api/workspaces/:id/config"], (req, res) => {
  const config = configEngine.getWorkspaceConfig(req.params.id);
  res.json({ success: true, data: config });
});

// PUT /api/workspaces/:id/config
router.put(["/workspaces/:id/config", "/api/workspaces/:id/config"], (req, res) => {
  const updated = configEngine.updateWorkspaceConfig(req.params.id, req.body);
  res.json({ success: true, data: updated });
});

export default router;
