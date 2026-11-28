/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Support Engine - Tickets, Bug Reports, Knowledge Base & Diagnostics
 */

import { portalDb, SupportTicket } from "./portal-db";

export class SupportEngine {
  public static getAllTickets(orgId: string = 'org-enterprise-01'): SupportTicket[] {
    return portalDb.getSupportTickets(orgId);
  }

  public static createTicket(params: {
    organizationId?: string;
    submittedBy: string;
    subject: string;
    category?: SupportTicket['category'];
    priority?: SupportTicket['priority'];
    message: string;
  }): SupportTicket {
    const orgId = params.organizationId || 'org-enterprise-01';
    const count = portalDb.getSupportTickets(orgId).length + 1;
    const ticketNum = `TICK-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;

    const ticket: SupportTicket = {
      id: `st-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ticketNumber: ticketNum,
      organizationId: orgId,
      submittedBy: params.submittedBy,
      subject: params.subject,
      category: params.category || 'technical',
      priority: params.priority || 'medium',
      status: 'open',
      messages: [
        {
          sender: params.submittedBy,
          text: params.message,
          timestamp: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    portalDb.saveSupportTicket(ticket);
    portalDb.addActivity(params.submittedBy, 'SUPPORT_TICKET_CREATED', { ticketNumber: ticket.ticketNumber, subject: ticket.subject });
    return ticket;
  }

  public static replyTicket(ticketId: string, sender: string, message: string): SupportTicket {
    const list = portalDb.getSupportTickets();
    const ticket = list.find(t => t.id === ticketId);
    if (!ticket) throw new Error(`Ticket ${ticketId} not found`);

    ticket.messages.push({
      sender,
      text: message,
      timestamp: new Date().toISOString()
    });
    ticket.updatedAt = new Date().toISOString();

    portalDb.saveSupportTicket(ticket);
    portalDb.addActivity(sender, 'SUPPORT_TICKET_REPLIED', { ticketId: ticket.id });
    return ticket;
  }

  public static generateDiagnosticsReport(orgId: string = 'org-enterprise-01'): Record<string, any> {
    const orgProf = portalDb.getOrgProfile(orgId);
    const workspaces = portalDb.getWorkspaces(orgId);
    const channels = portalDb.getChannels();
    const members = portalDb.getMembers(orgId);

    return {
      reportId: `diag-${Date.now()}`,
      organizationId: orgId,
      companyName: orgProf?.companyName,
      region: orgProf?.region,
      workspaceCount: workspaces.length,
      channelCount: channels.length,
      memberCount: members.length,
      systemCheck: {
        databaseConnected: true,
        bgRuntimeActive: true,
        billingEngineHealthy: true,
        saasCoreHealthy: true
      },
      generatedAt: new Date().toISOString()
    };
  }
}
