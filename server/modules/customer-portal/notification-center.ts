/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Notification Center - In-App, Email, Webhook & Push Placeholders
 */

import { portalDb, PortalNotification } from "./portal-db";

export class NotificationCenter {
  public static getNotifications(orgId: string = 'org-enterprise-01'): PortalNotification[] {
    return portalDb.getNotifications(orgId);
  }

  public static sendNotification(params: {
    organizationId?: string;
    userId?: string;
    title: string;
    message: string;
    type?: PortalNotification['type'];
    channel?: PortalNotification['channel'];
  }): PortalNotification {
    const notif: PortalNotification = {
      id: `pnotif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId: params.organizationId || 'org-enterprise-01',
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type || 'info',
      channel: params.channel || 'in_app',
      isRead: false,
      createdAt: new Date().toISOString()
    };

    portalDb.addNotification(notif);
    return notif;
  }

  public static markAsRead(notifId: string): { success: boolean; notifId: string } {
    const list = portalDb.getNotifications();
    const notif = list.find(n => n.id === notifId);
    if (notif) {
      notif.isRead = true;
    }
    return { success: true, notifId };
  }
}
