/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Member Manager - Member & Access Governance
 */

import { portalDb, PortalMember } from "./portal-db";

export class MemberManager {
  public static getAllMembers(orgId: string = 'org-enterprise-01'): PortalMember[] {
    return portalDb.getMembers(orgId);
  }

  public static addMember(params: {
    organizationId?: string;
    fullName: string;
    email: string;
    role?: PortalMember['role'];
    assignedWorkspaces?: string[];
  }): PortalMember {
    const orgId = params.organizationId || 'org-enterprise-01';
    const mem: PortalMember = {
      id: `pmem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId: orgId,
      userId: `usr-${Date.now()}`,
      fullName: params.fullName,
      email: params.email,
      role: params.role || 'member',
      status: 'active',
      assignedWorkspaces: params.assignedWorkspaces || ['ws-hq-command'],
      joinedAt: new Date().toISOString()
    };

    portalDb.saveMember(mem);
    portalDb.addActivity('SYSTEM', 'MEMBER_ADDED', { memberId: mem.id, email: mem.email, role: mem.role });
    return mem;
  }

  public static suspendMember(memberId: string): PortalMember {
    const list = portalDb.getMembers();
    const mem = list.find(m => m.id === memberId);
    if (!mem) throw new Error(`Member ${memberId} not found`);

    mem.status = 'suspended';
    portalDb.saveMember(mem);
    portalDb.addActivity('SYSTEM', 'MEMBER_SUSPENDED', { memberId: mem.id, email: mem.email });
    return mem;
  }

  public static reactivateMember(memberId: string): PortalMember {
    const list = portalDb.getMembers();
    const mem = list.find(m => m.id === memberId);
    if (!mem) throw new Error(`Member ${memberId} not found`);

    mem.status = 'active';
    portalDb.saveMember(mem);
    portalDb.addActivity('SYSTEM', 'MEMBER_REACTIVATED', { memberId: mem.id, email: mem.email });
    return mem;
  }

  public static removeMember(memberId: string): { success: boolean; memberId: string } {
    const list = portalDb.getMembers();
    const mem = list.find(m => m.id === memberId);
    if (!mem) throw new Error(`Member ${memberId} not found`);

    mem.status = 'suspended';
    portalDb.addActivity('SYSTEM', 'MEMBER_REMOVED', { memberId, email: mem.email });
    return { success: true, memberId };
  }

  public static assignRole(memberId: string, role: PortalMember['role']): PortalMember {
    const list = portalDb.getMembers();
    const mem = list.find(m => m.id === memberId);
    if (!mem) throw new Error(`Member ${memberId} not found`);

    mem.role = role;
    portalDb.saveMember(mem);
    portalDb.addActivity('SYSTEM', 'MEMBER_ROLE_CHANGED', { memberId: mem.id, email: mem.email, role });
    return mem;
  }

  public static transferOwnership(memberId: string): { success: boolean; newOwner: PortalMember } {
    const list = portalDb.getMembers();
    const target = list.find(m => m.id === memberId);
    if (!target) throw new Error(`Target member ${memberId} not found`);

    // Demote existing owner to admin
    for (const m of list) {
      if (m.role === 'owner') {
        m.role = 'admin';
        portalDb.saveMember(m);
      }
    }

    target.role = 'owner';
    portalDb.saveMember(target);
    portalDb.addActivity('SYSTEM', 'OWNERSHIP_TRANSFERRED', { newOwnerId: target.id, email: target.email });
    return { success: true, newOwner: target };
  }
}
