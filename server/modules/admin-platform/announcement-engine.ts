/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * System Announcement Engine
 */

import { adminDb, SystemAnnouncement } from "./admin-db";

export class AnnouncementEngine {
  public static getAllAnnouncements(): SystemAnnouncement[] {
    return adminDb.getAnnouncements();
  }

  public static createAnnouncement(params: {
    title: string;
    content: string;
    type?: SystemAnnouncement['type'];
    targetOrgId?: string;
    targetWorkspaceId?: string;
    priority?: SystemAnnouncement['priority'];
  }): SystemAnnouncement {
    const ann: SystemAnnouncement = {
      id: `ann-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: params.title,
      content: params.content,
      type: params.type || 'global',
      targetOrgId: params.targetOrgId,
      targetWorkspaceId: params.targetWorkspaceId,
      priority: params.priority || 'medium',
      isActive: true,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
    };

    adminDb.saveAnnouncement(ann);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ANNOUNCEMENT_CREATED', 'system', ann.id, { title: ann.title, type: ann.type });
    return ann;
  }

  public static toggleAnnouncement(id: string): SystemAnnouncement {
    const list = adminDb.getAnnouncements();
    const ann = list.find(a => a.id === id);
    if (!ann) throw new Error(`Announcement ${id} not found`);

    ann.isActive = !ann.isActive;
    adminDb.saveAnnouncement(ann);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'ANNOUNCEMENT_TOGGLED', 'system', id, { isActive: ann.isActive });
    return ann;
  }
}
