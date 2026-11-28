/**
 * @file organization-routes.ts
 * @description Express Router exposing REST API endpoints for Organizations, Departments, Teams, Projects, Collaboration, Approvals, Activities, & Notifications.
 */

import { Router } from "express";
import { collaborationDb } from "./organization-db";
import { departmentEngine } from "./department-engine";
import { teamEngine } from "./team-engine";
import { projectEngine } from "./project-engine";
import { collaborationEngine } from "./collaboration-engine";
import { approvalEngine } from "./approval-engine";
import { activityEngine } from "./activity-engine";
import { notificationEngine } from "./notification-engine";
import { presenceEngine } from "./presence-engine";
import { organizationHealthChecker } from "./organization-health";

const router = Router();

// GET /api/organization/health
router.get(["/organization/health", "/api/organization/health"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const health = organizationHealthChecker.getOrganizationHealth(orgId);
  res.json({ success: true, data: health });
});

// GET /api/organization
router.get(["/organization", "/api/organization"], (req, res) => {
  const orgs = Array.from(collaborationDb.organizations.values());
  res.json({ success: true, data: orgs });
});

// POST /api/organization
router.post(["/organization", "/api/organization"], (req, res) => {
  const { name, ownerId, billingPlan, industry, region, timezone } = req.body;
  const orgId = `org-${Date.now()}`;
  const newOrg = {
    organizationId: orgId,
    name: name || "New Enterprise Organization",
    ownerId: ownerId || "user-owner",
    billingPlan: billingPlan || "PRO_SCALE",
    industry: industry || "Technology",
    region: region || "asia-southeast1",
    timezone: timezone || "Asia/Jakarta",
    status: "ACTIVE" as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  collaborationDb.organizations.set(orgId, newOrg);
  res.json({ success: true, data: newOrg });
});

// GET /api/departments
router.get(["/departments", "/api/departments"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const depts = departmentEngine.getDepartmentsByOrg(orgId);
  res.json({ success: true, data: depts });
});

// POST /api/departments
router.post(["/departments", "/api/departments"], (req, res) => {
  const { organizationId, name, description, headUserId } = req.body;
  const dept = departmentEngine.createDepartment(
    organizationId || "org-default-001",
    name || "New Department",
    description || "Enterprise Operational Department",
    headUserId || "user-owner"
  );
  res.json({ success: true, data: dept });
});

// GET /api/teams
router.get(["/teams", "/api/teams"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const deptId = req.query.departmentId as string;
  const teams = deptId ? teamEngine.getTeamsByDepartment(deptId) : teamEngine.getTeamsByOrg(orgId);
  res.json({ success: true, data: teams });
});

// POST /api/teams
router.post(["/teams", "/api/teams"], (req, res) => {
  const { departmentId, organizationId, name, leadUserId, members } = req.body;
  const team = teamEngine.createTeam(
    departmentId || "dept-media-001",
    organizationId || "org-default-001",
    name || "New Team",
    leadUserId || "user-owner",
    members || []
  );
  res.json({ success: true, data: team });
});

// GET /api/projects
router.get(["/projects", "/api/projects"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const teamId = req.query.teamId as string;
  const projects = teamId ? projectEngine.getProjectsByTeam(teamId) : projectEngine.getProjectsByOrg(orgId);
  res.json({ success: true, data: projects });
});

// POST /api/projects
router.post(["/projects", "/api/projects"], (req, res) => {
  const { teamId, organizationId, name, description, workspaceIds, channelIds, objectives, priority, budgetUsd, deadline } = req.body;
  const project = projectEngine.createProject(
    teamId || "team-tech-content",
    organizationId || "org-default-001",
    name || "New Project",
    description || "Enterprise Content Project",
    workspaceIds,
    channelIds,
    objectives,
    priority,
    budgetUsd,
    deadline
  );
  res.json({ success: true, data: project });
});

// GET /api/collaboration
router.get(["/collaboration", "/api/collaboration"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const tasks = collaborationEngine.getTasksByOrg(orgId);
  const reviewQueue = collaborationEngine.getReviewQueue(orgId);
  const approvalQueue = collaborationEngine.getApprovalQueue(orgId);
  res.json({
    success: true,
    data: {
      tasks,
      reviewQueue,
      approvalQueue
    }
  });
});

// POST /api/collaboration/approval/override
router.post(["/collaboration/approval/override", "/api/collaboration/approval/override"], (req, res) => {
  const { approvalId, ceoUserId, comment } = req.body;
  const result = collaborationEngine.applyCEOOverride(approvalId, ceoUserId || "user-iyusyusup_a_gmail_com", comment || "Approved by Executive Order");
  res.json({ success: !!result, data: result });
});

// GET /api/activity
router.get(["/activity", "/api/activity"], (req, res) => {
  const orgId = (req.query.organizationId as string) || "org-default-001";
  const category = req.query.category as string;
  const feed = activityEngine.getActivityFeed(orgId, category);
  res.json({ success: true, data: feed });
});

// GET /api/notifications
router.get(["/notifications", "/api/notifications"], (req, res) => {
  const userId = (req.query.userId as string) || "user-iyusyusup_a_gmail_com";
  const notifications = notificationEngine.getNotificationsByUser(userId);
  res.json({ success: true, data: notifications });
});

// POST /api/notifications/read
router.post(["/notifications/read", "/api/notifications/read"], (req, res) => {
  const { notificationId } = req.body;
  const notif = notificationEngine.markAsRead(notificationId);
  res.json({ success: !!notif, data: notif });
});

// GET /api/presence
router.get(["/presence", "/api/presence"], (req, res) => {
  const teamId = req.query.teamId as string;
  const list = teamId ? presenceEngine.getTeamPresence(teamId) : presenceEngine.getAllPresence();
  res.json({ success: true, data: list });
});

// POST /api/presence
router.post(["/presence", "/api/presence"], (req, res) => {
  const { userId, userName, teamId, status, activeScope } = req.body;
  const record = presenceEngine.updatePresence(
    userId || "user-iyusyusup_a_gmail_com",
    userName || "Iyus Yusup",
    teamId || "team-tech-content",
    status || "ONLINE",
    activeScope
  );
  res.json({ success: true, data: record });
});

export default router;
