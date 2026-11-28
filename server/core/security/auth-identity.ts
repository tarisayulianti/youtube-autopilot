/**
 * @file auth-identity.ts
 * @description Centralized Authentication & Identity Platform for Google OAuth, local admin, service accounts, and sessions.
 */

export interface AuthSession {
  sessionId: string;
  userId: string;
  userName: string;
  email: string;
  role: string;
  loginType: "GOOGLE_OAUTH" | "LOCAL_ADMIN" | "SERVICE_ACCOUNT" | "M2M";
  ip: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  deviceInfo: string;
}

class AuthIdentityEngine {
  private static instance: AuthIdentityEngine;
  private sessions: Map<string, AuthSession> = new Map();
  private loginHistory: Array<{
    id: string;
    email: string;
    loginType: string;
    ip: string;
    timestamp: string;
    success: boolean;
  }> = [];

  private constructor() {
    this.seedDefaultSession();
  }

  public static getInstance(): AuthIdentityEngine {
    if (!AuthIdentityEngine.instance) {
      AuthIdentityEngine.instance = new AuthIdentityEngine();
    }
    return AuthIdentityEngine.instance;
  }

  public getSession(sessionId: string): AuthSession | undefined {
    return this.sessions.get(sessionId);
  }

  public getActiveSessions(): AuthSession[] {
    return Array.from(this.sessions.values());
  }

  public getLoginHistory() {
    return this.loginHistory.slice(0, 50);
  }

  public login(email: string, loginType: "GOOGLE_OAUTH" | "LOCAL_ADMIN" | "SERVICE_ACCOUNT" | "M2M", ip: string, userAgent: string): AuthSession {
    const sessionId = `sess-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const session: AuthSession = {
      sessionId,
      userId: `user-${email.replace(/[^a-zA-Z0-9]/g, "_")}`,
      userName: email.split("@")[0] || "Administrator",
      email,
      role: email.includes("iyusyusup") ? "SUPER_ADMIN" : "OPERATOR",
      loginType,
      ip: ip || "127.0.0.1",
      userAgent: userAgent || "Autopilot-Secure-Client/1.0",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400000).toISOString(), // 24 hour session
      deviceInfo: "Production Chrome / Cloud Run Environment"
    };

    this.sessions.set(sessionId, session);
    this.loginHistory.unshift({
      id: `log-${Date.now()}`,
      email,
      loginType,
      ip: session.ip,
      timestamp: session.createdAt,
      success: true
    });

    return session;
  }

  public logout(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  private seedDefaultSession() {
    const session: AuthSession = {
      sessionId: "sess-prod-active-001",
      userId: "user-iyusyusup_a_gmail_com",
      userName: "Iyus Yusup (CEO)",
      email: "iyusyusup.a@gmail.com",
      role: "SUPER_ADMIN",
      loginType: "GOOGLE_OAUTH",
      ip: "10.128.0.4",
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko)",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      expiresAt: new Date(Date.now() + 82800000).toISOString(),
      deviceInfo: "Chrome 126.0 (Google Cloud Container)"
    };
    this.sessions.set(session.sessionId, session);
    this.loginHistory.push({
      id: "log-seed-1",
      email: session.email,
      loginType: session.loginType,
      ip: session.ip,
      timestamp: session.createdAt,
      success: true
    });
  }
}

export const authIdentityEngine = AuthIdentityEngine.getInstance();
