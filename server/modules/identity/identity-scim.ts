/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * SCIM 2.0 User & Group Provisioning & Lifecycle Protocol Driver
 */

import { identityDb, IdentityUser, IdentityGroup } from './identity-db';

export class IdentityScimEngine {
  
  private parseFilter(filterStr?: string): { field: string; value: string } | null {
    if (!filterStr) return null;
    // Simple regex for 'field eq "value"'
    const match = filterStr.match(/(\w+(?:\.\w+)?)\s+eq\s+["']?([^"']+)["']?/i);
    if (!match) return null;
    return {
      field: match[1].toLowerCase(),
      value: match[2]
    };
  }

  private paginate<T>(items: T[], startIndexStr?: any, countStr?: any): { paginated: T[]; totalResults: number; startIndex: number; itemsPerPage: number } {
    const totalResults = items.length;
    const startIndex = Math.max(1, parseInt(startIndexStr, 10) || 1);
    const count = Math.max(0, parseInt(countStr, 10) || 100);

    const startIdx = startIndex - 1;
    const paginated = items.slice(startIdx, startIdx + count);

    return {
      paginated,
      totalResults,
      startIndex,
      itemsPerPage: paginated.length
    };
  }

  // --- Users CRUD ---

  public getUsers(tenantId: string, query: { filter?: string; startIndex?: string; count?: string }) {
    let list = identityDb.getUsers(tenantId);
    
    const filter = this.parseFilter(query.filter);
    if (filter) {
      list = list.filter((user) => {
        if (filter.field === 'username' || filter.field === 'emails.value' || filter.field === 'email') {
          return user.email.toLowerCase() === filter.value.toLowerCase();
        }
        if (filter.field === 'id') {
          return user.id === filter.value;
        }
        return true;
      });
    }

    const { paginated, totalResults, startIndex, itemsPerPage } = this.paginate(list, query.startIndex, query.count);

    return {
      schemas: ['urn:ietf:params:scim:api:messages:2.0:ListResponse'],
      totalResults,
      startIndex,
      itemsPerPage,
      Resources: paginated.map((u) => this.mapToScimUser(u))
    };
  }

  public getUser(tenantId: string, id: string) {
    const user = identityDb.getUser(id);
    if (!user || user.tenantId !== tenantId) {
      return null;
    }
    return this.mapToScimUser(user);
  }

  public provisionScimUser(tenantId: string, scimPayload: any): any {
    const email = scimPayload.emails?.[0]?.value || scimPayload.userName;
    if (!email) {
      throw new Error('SCIM payload missing username or emails.value');
    }

    // Idempotent lookup
    const existingUsers = identityDb.getUsers(tenantId);
    const existing = existingUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      // Return 200 OK containing existing user details
      identityDb.logAudit(
        tenantId,
        existing.id,
        'SCIM_PROVISION_USER_EXISTING',
        'ALLOW',
        0,
        `Idempotent request: SCIM User already exists: ${email}`
      );
      return this.mapToScimUser(existing);
    }

    const fullName = `${scimPayload.name?.givenName || ''} ${scimPayload.name?.familyName || ''}`.trim() || email;
    const role = scimPayload.title || 'Employee';
    const status = scimPayload.active === false ? 'suspended' : 'active';

    const newUser: IdentityUser = {
      id: `usr-scim-${Math.random().toString(36).substring(2, 10)}`,
      tenantId,
      email,
      fullName,
      role,
      type: 'human',
      status,
      mfaEnabled: false,
      lastLoginAt: new Date().toISOString(),
      riskLevel: 'low',
      groups: []
    };

    identityDb.saveUser(newUser);
    identityDb.logAudit(
      tenantId,
      newUser.id,
      'SCIM_PROVISION_USER_CREATE',
      'ALLOW',
      0,
      `SCIM User provisioned: ${email}`
    );

    return this.mapToScimUser(newUser);
  }

  public updateUser(tenantId: string, id: string, scimPayload: any): any {
    const user = identityDb.getUser(id);
    if (!user || user.tenantId !== tenantId) {
      return null;
    }

    const email = scimPayload.emails?.[0]?.value || scimPayload.userName || user.email;
    const fullName = `${scimPayload.name?.givenName || ''} ${scimPayload.name?.familyName || ''}`.trim() || scimPayload.displayName || user.fullName;
    const role = scimPayload.title || user.role;
    const status: 'active' | 'suspended' | 'deprovisioned' = scimPayload.active === false ? 'suspended' : 'active';

    const updated = {
      ...user,
      email,
      fullName,
      role,
      status
    };

    identityDb.saveUser(updated);
    identityDb.logAudit(
      tenantId,
      user.id,
      'SCIM_UPDATE_USER',
      'ALLOW',
      0,
      `SCIM User updated via PUT: ${email}`
    );

    return this.mapToScimUser(updated);
  }

  public patchUser(tenantId: string, id: string, scimPayload: any): any {
    const user = identityDb.getUser(id);
    if (!user || user.tenantId !== tenantId) {
      return null;
    }

    // SCIM PATCH uses Operations array
    const operations = scimPayload.Operations || [];
    let updatedStatus = user.status;
    
    for (const op of operations) {
      if (op.op?.toLowerCase() === 'replace') {
        const value = op.value;
        if (value && typeof value === 'object') {
          if (value.active !== undefined) {
            updatedStatus = value.active === false ? 'suspended' as const : 'active' as const;
          }
        } else if (op.path === 'active') {
          updatedStatus = op.value === false ? 'suspended' as const : 'active' as const;
        }
      }
    }

    const updated = {
      ...user,
      status: updatedStatus
    };

    identityDb.saveUser(updated);
    identityDb.logAudit(
      tenantId,
      user.id,
      'SCIM_PATCH_USER',
      'ALLOW',
      0,
      `SCIM User status updated via PATCH to: ${updatedStatus}`
    );

    return this.mapToScimUser(updated);
  }

  public deleteUser(tenantId: string, id: string): boolean {
    const user = identityDb.getUser(id);
    if (!user || user.tenantId !== tenantId) {
      return false;
    }

    // Instead of deleting from DB to keep reference integrity, we set to deprovisioned as a Zero-Trust safety rule
    const deprovisioned = {
      ...user,
      status: 'deprovisioned' as const,
      active: false
    };

    identityDb.saveUser(deprovisioned);
    identityDb.logAudit(
      tenantId,
      user.id,
      'SCIM_DEPROVISION_USER',
      'ALLOW',
      0,
      `SCIM User deprovisioned / deactivated: ${user.email}`
    );

    return true;
  }

  // --- Groups CRUD ---

  public getGroups(tenantId: string, query: { filter?: string; startIndex?: string; count?: string }) {
    let list = identityDb.getGroups(tenantId);

    const filter = this.parseFilter(query.filter);
    if (filter) {
      list = list.filter((g) => {
        if (filter.field === 'displayname') {
          return g.displayName.toLowerCase() === filter.value.toLowerCase();
        }
        if (filter.field === 'id') {
          return g.id === filter.value;
        }
        return true;
      });
    }

    const { paginated, totalResults, startIndex, itemsPerPage } = this.paginate(list, query.startIndex, query.count);

    return {
      schemas: ['urn:ietf:params:scim:api:messages:2.0:ListResponse'],
      totalResults,
      startIndex,
      itemsPerPage,
      Resources: paginated.map((g) => this.mapToScimGroup(g))
    };
  }

  public getGroup(tenantId: string, id: string) {
    const group = identityDb.getGroup(id);
    if (!group || group.tenantId !== tenantId) {
      return null;
    }
    return this.mapToScimGroup(group);
  }

  public createGroup(tenantId: string, scimPayload: any): any {
    const displayName = scimPayload.displayName;
    if (!displayName) {
      throw new Error('SCIM payload missing displayName for group creation');
    }

    // Idempotent check
    const existing = identityDb.getGroups(tenantId).find((g) => g.displayName.toLowerCase() === displayName.toLowerCase());
    if (existing) {
      identityDb.logAudit(
        tenantId,
        'system',
        'SCIM_PROVISION_GROUP_EXISTING',
        'ALLOW',
        0,
        `Idempotent request: SCIM Group already exists: ${displayName}`
      );
      return this.mapToScimGroup(existing);
    }

    const members = (scimPayload.members || []).map((m: any) => m.value);

    const newGroup: IdentityGroup = {
      id: `grp-scim-${Math.random().toString(36).substring(2, 10)}`,
      tenantId,
      displayName,
      members
    };

    identityDb.saveGroup(newGroup);

    // Sync group names back to user records
    for (const userId of members) {
      const user = identityDb.getUser(userId);
      if (user && !user.groups.includes(displayName)) {
        user.groups.push(displayName);
        identityDb.saveUser(user);
      }
    }

    identityDb.logAudit(
      tenantId,
      'system',
      'SCIM_CREATE_GROUP',
      'ALLOW',
      0,
      `SCIM Group created: ${displayName} with ${members.length} members`
    );

    return this.mapToScimGroup(newGroup);
  }

  public updateGroup(tenantId: string, id: string, scimPayload: any): any {
    const group = identityDb.getGroup(id);
    if (!group || group.tenantId !== tenantId) {
      return null;
    }

    const displayName = scimPayload.displayName || group.displayName;
    const members = (scimPayload.members || []).map((m: any) => m.value);

    const updated: IdentityGroup = {
      ...group,
      displayName,
      members
    };

    identityDb.saveGroup(updated);

    // Sync back user records
    for (const userId of members) {
      const user = identityDb.getUser(userId);
      if (user && !user.groups.includes(displayName)) {
        user.groups.push(displayName);
        identityDb.saveUser(user);
      }
    }

    identityDb.logAudit(
      tenantId,
      'system',
      'SCIM_UPDATE_GROUP',
      'ALLOW',
      0,
      `SCIM Group updated: ${displayName} members synced`
    );

    return this.mapToScimGroup(updated);
  }

  public patchGroup(tenantId: string, id: string, scimPayload: any): any {
    const group = identityDb.getGroup(id);
    if (!group || group.tenantId !== tenantId) {
      return null;
    }

    const operations = scimPayload.Operations || [];
    let currentMembers = [...group.members];

    for (const op of operations) {
      const opType = op.op?.toLowerCase();
      const value = Array.isArray(op.value) ? op.value : (op.value ? [op.value] : []);
      const memberIds = value.map((v: any) => v.value).filter(Boolean);

      if (opType === 'add') {
        currentMembers = Array.from(new Set([...currentMembers, ...memberIds]));
      } else if (opType === 'remove') {
        currentMembers = currentMembers.filter((m) => !memberIds.includes(m));
      } else if (opType === 'replace') {
        currentMembers = memberIds;
      }
    }

    const updated = {
      ...group,
      members: currentMembers
    };

    identityDb.saveGroup(updated);

    identityDb.logAudit(
      tenantId,
      'system',
      'SCIM_PATCH_GROUP',
      'ALLOW',
      0,
      `SCIM Group members patched via delta updates`
    );

    return this.mapToScimGroup(updated);
  }

  public deleteGroup(tenantId: string, id: string): boolean {
    const group = identityDb.getGroup(id);
    if (!group || group.tenantId !== tenantId) {
      return false;
    }

    identityDb.deleteGroup(id);
    identityDb.logAudit(
      tenantId,
      'system',
      'SCIM_DELETE_GROUP',
      'ALLOW',
      0,
      `SCIM Group deleted: ${group.displayName}`
    );

    return true;
  }

  // --- Mappers ---

  private mapToScimUser(user: IdentityUser) {
    return {
      schemas: ['urn:ietf:params:scim:schemas:core:2.0:User'],
      id: user.id,
      userName: user.email,
      name: {
        formatted: user.fullName,
        familyName: user.fullName.split(' ').slice(-1)[0] || '',
        givenName: user.fullName.split(' ').slice(0, -1).join(' ') || user.fullName
      },
      emails: [{ value: user.email, primary: true }],
      title: user.role,
      active: user.status === 'active',
      meta: {
        resourceType: 'User',
        created: user.lastLoginAt,
        location: `https://auth.autonomousceo.ai/scim/v2/Users/${user.id}`
      }
    };
  }

  private mapToScimGroup(group: IdentityGroup) {
    return {
      schemas: ['urn:ietf:params:scim:schemas:core:2.0:Group'],
      id: group.id,
      displayName: group.displayName,
      members: group.members.map((mId) => {
        const u = identityDb.getUser(mId);
        return {
          value: mId,
          display: u ? u.fullName : mId
        };
      }),
      meta: {
        resourceType: 'Group',
        location: `https://auth.autonomousceo.ai/scim/v2/Groups/${group.id}`
      }
    };
  }
}

export const identityScimEngine = new IdentityScimEngine();
