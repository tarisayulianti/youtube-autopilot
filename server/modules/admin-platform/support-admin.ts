/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Support Ticket Administration Engine
 */

import { adminDb, AdminSupportTicket } from "./admin-db";

export class SupportAdminEngine {
  public static getAllTickets(): AdminSupportTicket[] {
    return adminDb.getSupportTickets();
  }

  public static assignTicket(ticketId: string, assignee: string): AdminSupportTicket {
    const list = adminDb.getSupportTickets();
    const t = list.find(ticket => ticket.id === ticketId || ticket.ticketNumber === ticketId);
    if (!t) throw new Error(`Ticket ${ticketId} not found`);

    t.assignedTo = assignee;
    t.status = 'in_progress';
    adminDb.saveSupportTicket(t);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'SUPPORT_TICKET_ASSIGNED', 'system', ticketId, { assignedTo: assignee });
    return t;
  }

  public static updatePriority(ticketId: string, priority: AdminSupportTicket['priority']): AdminSupportTicket {
    const list = adminDb.getSupportTickets();
    const t = list.find(ticket => ticket.id === ticketId || ticket.ticketNumber === ticketId);
    if (!t) throw new Error(`Ticket ${ticketId} not found`);

    t.priority = priority;
    if (priority === 'urgent') {
      t.status = 'escalated';
    }
    adminDb.saveSupportTicket(t);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'SUPPORT_TICKET_PRIORITY_UPDATED', 'system', ticketId, { priority });
    return t;
  }

  public static addInternalNote(ticketId: string, note: string): AdminSupportTicket {
    const list = adminDb.getSupportTickets();
    const t = list.find(ticket => ticket.id === ticketId || ticket.ticketNumber === ticketId);
    if (!t) throw new Error(`Ticket ${ticketId} not found`);

    t.internalNotes.push(note);
    adminDb.saveSupportTicket(t);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'SUPPORT_TICKET_INTERNAL_NOTE_ADDED', 'system', ticketId, { noteSnippet: note.substring(0, 30) });
    return t;
  }

  public static resolveTicket(ticketId: string, resolution: string): AdminSupportTicket {
    const list = adminDb.getSupportTickets();
    const t = list.find(ticket => ticket.id === ticketId || ticket.ticketNumber === ticketId);
    if (!t) throw new Error(`Ticket ${ticketId} not found`);

    t.status = 'resolved';
    t.internalNotes.push(`RESOLUTION: ${resolution}`);
    adminDb.saveSupportTicket(t);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'SUPPORT_TICKET_RESOLVED', 'system', ticketId, { resolution });
    return t;
  }
}
