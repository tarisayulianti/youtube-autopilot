/**
 * @file notification-engine.ts
 * @description In-App Enterprise Notification Engine managing Approval Requests, Alerts, Publishing & Render Notifications.
 */

import { collaborationDb, NotificationRecord } from "./organization-db";

class NotificationEngine {
  private static instance: NotificationEngine;

  private constructor() {}

  public static getInstance(): NotificationEngine {
    if (!NotificationEngine.instance) {
      NotificationEngine.instance = new NotificationEngine();
    }
    return NotificationEngine.instance;
  }

  public getNotificationsByUser(
    userId: string,
    status?: "UNREAD" | "READ" | "ARCHIVED"
  ): NotificationRecord[] {
    let list = Array.from(collaborationDb.notifications.values()).filter(n => n.recipientUserId === userId);
    if (status) {
      list = list.filter(n => n.status === status);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public sendNotification(
    organizationId: string,
    recipientUserId: string,
    title: string,
    message: string,
    type: "APPROVAL_REQUEST" | "PUBLISHING_COMPLETED" | "RENDER_COMPLETED" | "INCIDENT" | "MAINTENANCE" | "SECURITY_ALERT" | "BUSINESS_ALERT" | "EXECUTIVE_ALERT"
  ): NotificationRecord {
    const notificationId = `notif-${Date.now()}`;
    const notification: NotificationRecord = {
      notificationId,
      organizationId,
      recipientUserId,
      title,
      message,
      type,
      status: "UNREAD",
      createdAt: new Date().toISOString()
    };

    collaborationDb.notifications.set(notificationId, notification);
    return notification;
  }

  public markAsRead(notificationId: string): NotificationRecord | null {
    const notif = collaborationDb.notifications.get(notificationId);
    if (!notif) return null;

    notif.status = "READ";
    collaborationDb.notifications.set(notificationId, notif);
    return notif;
  }

  public markAllAsRead(userId: string): number {
    let count = 0;
    for (const notif of collaborationDb.notifications.values()) {
      if (notif.recipientUserId === userId && notif.status === "UNREAD") {
        notif.status = "READ";
        collaborationDb.notifications.set(notif.notificationId, notif);
        count++;
      }
    }
    return count;
  }
}

export const notificationEngine = NotificationEngine.getInstance();
