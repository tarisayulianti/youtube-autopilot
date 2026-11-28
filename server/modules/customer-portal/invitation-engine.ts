/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Invitation Engine - Pending, Accepted, Expired, Revoked Invitations
 */

import { portalDb, PortalInvitation } from "./portal-db";

export class InvitationEngine {
  public static getAllInvitations(orgId: string = 'org-enterprise-01'): PortalInvitation[] {
    return portalDb.getInvitations(orgId);
  }

  public static createInvitation(params: {
    organizationId?: string;
    email: string;
    role?: PortalInvitation['role'];
    invitedBy?: string;
  }): PortalInvitation {
    const orgId = params.organizationId || 'org-enterprise-01';
    const token = `invtok_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;

    const inv: PortalInvitation = {
      id: `pinv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId: orgId,
      email: params.email,
      role: params.role || 'member',
      invitedBy: params.invitedBy || 'ceo@enterprise-ai.corp',
      status: 'pending',
      token,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString()
    };

    portalDb.saveInvitation(inv);
    portalDb.addActivity('SYSTEM', 'INVITATION_CREATED', { email: inv.email, role: inv.role });
    return inv;
  }

  public static resendInvitation(invId: string): PortalInvitation {
    const list = portalDb.getInvitations();
    const inv = list.find(i => i.id === invId);
    if (!inv) throw new Error(`Invitation ${invId} not found`);

    inv.status = 'pending';
    inv.expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
    portalDb.saveInvitation(inv);
    portalDb.addActivity('SYSTEM', 'INVITATION_RESENT', { email: inv.email });
    return inv;
  }

  public static revokeInvitation(invId: string): PortalInvitation {
    const list = portalDb.getInvitations();
    const inv = list.find(i => i.id === invId);
    if (!inv) throw new Error(`Invitation ${invId} not found`);

    inv.status = 'cancelled';
    portalDb.saveInvitation(inv);
    portalDb.addActivity('SYSTEM', 'INVITATION_REVOKED', { email: inv.email });
    return inv;
  }
}
