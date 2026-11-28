/**
 * @file google-session.ts
 * @description Enterprise state manager governing session creation, metadata storage, audit logging, and automated token refresh tracking.
 */

import fs from "fs";
import path from "path";
import { GoogleSessionState, GoogleAuditLog } from "./google-types";

export class GoogleSession {
  private static instance: GoogleSession | null = null;
  private readonly sessionFilePath: string;
  private readonly auditLogFilePath: string;
  private currentSession: GoogleSessionState;
  private auditLogs: GoogleAuditLog[] = [];

  private constructor() {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.sessionFilePath = path.join(dataDir, "google_session.json");
    this.auditLogFilePath = path.join(dataDir, "google_audit_logs.json");
    
    this.currentSession = this.loadSession();
    this.auditLogs = this.loadAuditLogs();
  }

  /**
   * Singleton pattern for centralized global access.
   */
  public static getInstance(): GoogleSession {
    if (!GoogleSession.instance) {
      GoogleSession.instance = new GoogleSession();
    }
    return GoogleSession.instance;
  }

  /**
   * Loads the session state from persistent JSON file.
   */
  private loadSession(): GoogleSessionState {
    if (!fs.existsSync(this.sessionFilePath)) {
      return this.getDefaultState();
    }
    try {
      const raw = fs.readFileSync(this.sessionFilePath, "utf8");
      return JSON.parse(raw);
    } catch (e) {
      console.error("[GOOGLE_SESSION] Failed to read session storage, resetting state:", e);
      return this.getDefaultState();
    }
  }

  /**
   * Loads audit logging records from JSON storage.
   */
  private loadAuditLogs(): GoogleAuditLog[] {
    if (!fs.existsSync(this.auditLogFilePath)) {
      return [];
    }
    try {
      const raw = fs.readFileSync(this.auditLogFilePath, "utf8");
      return JSON.parse(raw);
    } catch (e) {
      console.error("[GOOGLE_SESSION] Failed to read audit logs storage:", e);
      return [];
    }
  }

  /**
   * Write active session snapshot to storage disk.
   */
  public saveSession(): void {
    try {
      fs.writeFileSync(this.sessionFilePath, JSON.stringify(this.currentSession, null, 2), "utf8");
    } catch (e) {
      console.error("[GOOGLE_SESSION] Failed to write session snapshot:", e);
    }
  }

  /**
   * Writes audit logs to persistent storage disk.
   */
  private saveAuditLogs(): void {
    try {
      fs.writeFileSync(this.auditLogFilePath, JSON.stringify(this.auditLogs, null, 2), "utf8");
    } catch (e) {
      console.error("[GOOGLE_SESSION] Failed to write audit logs:", e);
    }
  }

  /**
   * Returns copy of the current active session state.
   */
  public getSession(): GoogleSessionState {
    return { ...this.currentSession };
  }

  /**
   * Updates partial parameters of the session state.
   */
  public updateSession(updates: Partial<GoogleSessionState>): void {
    this.currentSession = {
      ...this.currentSession,
      ...updates,
    };
    this.saveSession();
  }

  /**
   * Append a secure audit trace record to logging history.
   */
  public logAudit(action: string, actor: string, status: "SUCCESS" | "FAILURE", correlationId: string, details?: string): void {
    const log: GoogleAuditLog = {
      id: `audit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      action,
      actor,
      status,
      correlationId,
      details,
    };
    this.auditLogs.unshift(log);
    
    // Maintain a bounded history size to avoid file bloat
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
    this.saveAuditLogs();
  }

  /**
   * Retrieve secure audit history logs.
   */
  public getAuditLogs(): GoogleAuditLog[] {
    return [...this.auditLogs];
  }

  /**
   * Wipes session cache and audit logging on system request.
   */
  public destroySession(): void {
    this.currentSession = this.getDefaultState();
    this.saveSession();
  }

  private getDefaultState(): GoogleSessionState {
    return {
      isConnected: false,
      lastRefreshStatus: "NEVER",
      scopes: [],
    };
  }
}
