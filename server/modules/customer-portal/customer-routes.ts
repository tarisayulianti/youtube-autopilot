/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Express Routers for Customer Portal Ecosystem
 */

import { Router, Request, Response } from "express";
import { CustomerEngine } from "./customer-engine";
import { ProfileEngine } from "./profile-engine";
import { OrganizationProfileEngine } from "./organization-profile";
import { WorkspaceManager } from "./workspace-manager";
import { ChannelManager } from "./channel-manager";
import { MemberManager } from "./member-manager";
import { InvitationEngine } from "./invitation-engine";
import { NotificationCenter } from "./notification-center";
import { SettingsEngine } from "./settings-engine";
import { SupportEngine } from "./support-engine";
import { CustomerHealthEngine } from "./customer-health";

// 1. Master Customer Router (/api/customer)
export const customerMasterRouter = Router();

customerMasterRouter.get("/", (req: Request, res: Response) => {
  try {
    const overview = CustomerEngine.getOverview();
    res.json({
      success: true,
      data: overview,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 2. Profile Router (/api/customer/profile)
export const customerProfileRouter = Router();

customerProfileRouter.get("/", (req: Request, res: Response) => {
  try {
    const profile = ProfileEngine.getProfile();
    res.json({ success: true, data: profile, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerProfileRouter.put("/", (req: Request, res: Response) => {
  try {
    const updated = ProfileEngine.updateProfile('prof-ceo-01', req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerProfileRouter.post("/tokens", (req: Request, res: Response) => {
  try {
    const { name, scopes } = req.body;
    const token = ProfileEngine.createApiToken('prof-ceo-01', name || 'New API Token', scopes);
    res.json({ success: true, data: token, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerProfileRouter.delete("/tokens/:tokenId", (req: Request, res: Response) => {
  try {
    const updated = ProfileEngine.revokeApiToken('prof-ceo-01', req.params.tokenId);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 3. Workspaces Router (/api/customer/workspaces)
export const customerWorkspacesRouter = Router();

customerWorkspacesRouter.get("/", (req: Request, res: Response) => {
  try {
    const workspaces = WorkspaceManager.getAllWorkspaces();
    res.json({ success: true, data: workspaces, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerWorkspacesRouter.post("/", (req: Request, res: Response) => {
  try {
    const ws = WorkspaceManager.createWorkspace(req.body);
    res.json({ success: true, data: ws, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerWorkspacesRouter.put("/:wsId", (req: Request, res: Response) => {
  try {
    const updated = WorkspaceManager.updateWorkspace(req.params.wsId, req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerWorkspacesRouter.post("/:wsId/archive", (req: Request, res: Response) => {
  try {
    const archived = WorkspaceManager.archiveWorkspace(req.params.wsId);
    res.json({ success: true, data: archived, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 4. Channels Router (/api/customer/channels)
export const customerChannelsRouter = Router();

customerChannelsRouter.get("/", (req: Request, res: Response) => {
  try {
    const wsId = req.query.workspaceId as string;
    const channels = ChannelManager.getAllChannels(wsId);
    res.json({ success: true, data: channels, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerChannelsRouter.post("/", (req: Request, res: Response) => {
  try {
    const ch = ChannelManager.connectChannel(req.body);
    res.json({ success: true, data: ch, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerChannelsRouter.post("/:id/disconnect", (req: Request, res: Response) => {
  try {
    const updated = ChannelManager.disconnectChannel(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerChannelsRouter.post("/:id/reconnect", (req: Request, res: Response) => {
  try {
    const updated = ChannelManager.reconnectChannel(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 5. Members Router (/api/customer/members)
export const customerMembersRouter = Router();

customerMembersRouter.get("/", (req: Request, res: Response) => {
  try {
    const members = MemberManager.getAllMembers();
    res.json({ success: true, data: members, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerMembersRouter.post("/", (req: Request, res: Response) => {
  try {
    const mem = MemberManager.addMember(req.body);
    res.json({ success: true, data: mem, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerMembersRouter.post("/:id/suspend", (req: Request, res: Response) => {
  try {
    const updated = MemberManager.suspendMember(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerMembersRouter.post("/:id/reactivate", (req: Request, res: Response) => {
  try {
    const updated = MemberManager.reactivateMember(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerMembersRouter.delete("/:id", (req: Request, res: Response) => {
  try {
    const result = MemberManager.removeMember(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerMembersRouter.post("/:id/transfer-ownership", (req: Request, res: Response) => {
  try {
    const result = MemberManager.transferOwnership(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 6. Invitations Router (/api/customer/invitations)
export const customerInvitationsRouter = Router();

customerInvitationsRouter.get("/", (req: Request, res: Response) => {
  try {
    const invitations = InvitationEngine.getAllInvitations();
    res.json({ success: true, data: invitations, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerInvitationsRouter.post("/", (req: Request, res: Response) => {
  try {
    const inv = InvitationEngine.createInvitation(req.body);
    res.json({ success: true, data: inv, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerInvitationsRouter.post("/:id/resend", (req: Request, res: Response) => {
  try {
    const updated = InvitationEngine.resendInvitation(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerInvitationsRouter.post("/:id/revoke", (req: Request, res: Response) => {
  try {
    const updated = InvitationEngine.revokeInvitation(req.params.id);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 7. Notifications Router (/api/customer/notifications)
export const customerNotificationsRouter = Router();

customerNotificationsRouter.get("/", (req: Request, res: Response) => {
  try {
    const notifications = NotificationCenter.getNotifications();
    res.json({ success: true, data: notifications, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerNotificationsRouter.post("/:id/read", (req: Request, res: Response) => {
  try {
    const result = NotificationCenter.markAsRead(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 8. Settings Router (/api/customer/settings)
export const customerSettingsRouter = Router();

customerSettingsRouter.get("/", (req: Request, res: Response) => {
  try {
    const settings = SettingsEngine.getSettings();
    res.json({ success: true, data: settings, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerSettingsRouter.put("/", (req: Request, res: Response) => {
  try {
    const updated = SettingsEngine.updateSettings('org-enterprise-01', req.body);
    res.json({ success: true, data: updated, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 9. Support Router (/api/customer/support)
export const customerSupportRouter = Router();

customerSupportRouter.get("/", (req: Request, res: Response) => {
  try {
    const tickets = SupportEngine.getAllTickets();
    res.json({ success: true, data: tickets, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerSupportRouter.post("/", (req: Request, res: Response) => {
  try {
    const ticket = SupportEngine.createTicket(req.body);
    res.json({ success: true, data: ticket, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerSupportRouter.post("/:id/reply", (req: Request, res: Response) => {
  try {
    const { sender, message } = req.body;
    const ticket = SupportEngine.replyTicket(req.params.id, sender || 'user@enterprise-ai.corp', message);
    res.json({ success: true, data: ticket, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

customerSupportRouter.get("/diagnostics", (req: Request, res: Response) => {
  try {
    const diag = SupportEngine.generateDiagnosticsReport();
    res.json({ success: true, data: diag, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// 10. Health Router (/api/customer/health)
export const customerHealthRouter = Router();

customerHealthRouter.get("/", (req: Request, res: Response) => {
  try {
    const health = CustomerHealthEngine.getHealthStatus();
    res.json({ success: true, data: health, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});
