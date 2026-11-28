# GOOGLE IDENTITY & OAUTH PLATFORM — INTEGRATION GUIDE
**Document Ref:** AI-CEO-CONN-GOOGLE-IDENTITY  
**Status:** Canonical Engineering Blueprint  
**Classification:** Internal Technical Architecture  
**Version:** 1.0.0  

---

## 1. Architectural Overview

The **Google Identity & OAuth Platform** is the secure, unified authentication, token lifecycle, and session management layer for all future Google-connected services (e.g. YouTube, Analytics, Drive, Search Console, Calendar). Individual connectors should never implement their own auth redirects or store tokens directly; they must inherit or leverage this centralized layer to ensure consistency, security, and unified compliance.

```
+-----------------------------------------------------------+
|                       Browser UI                          |
+-----------------------------------------------------------+
         │ (Fetch Connect URL)       ▲ (Success Event)
         ▼                           │
+-------------------+        +------------------------------+
|   Google Routes   | ------ | GoogleConnectionDashboard.tsx|
+-------------------+        +------------------------------+
         │ (OAuth Redirection)       ▲ (Callback Code Exchange)
         ▼                           │
+-----------------------------------------------------------+
|                     Google OAuth 2.0                      |
+-----------------------------------------------------------+
```

---

## 2. Security Patterns & PKCE Implementation

The platform enforces high-grade authorization standards:

1.  **OAuth 2.0 Authorization Code Flow:** Code-exchange occurs entirely server-side to prevent client-side credential exposure.
2.  **PKCE (Proof Key for Code Exchange) Support:**
    *   Generates a cryptographically strong, random `code_verifier` (SHA-256 base64url-safe).
    *   Creates a `code_challenge` sent with the initial authorization URL.
    *   Google verifies the matching SHA-256 verifier upon code exchange, stopping interception attacks.
3.  **Cross-Site Request Forgery (CSRF) Mitigation:**
    *   Generates cryptographically random `state` token on the server.
    *   Validates callback parameters against saved state using constant-time comparisons (`timingSafeEqual`) to prevent side-channel timing analysis.
4.  **Replay Protection:**
    *   Requires a unique `nonce` per request.
    *   Monitors and blocks any nonce re-utilization to prevent token replay attacks.
5.  **Encrypted Token Storage:**
    *   Tokens (access and refresh) are encrypted using authenticated **AES-256-GCM** encryption before write operations.
    *   The platform stores zero plain-text credentials.

---

## 3. Directory Layout

All identity files are localized inside `/server/connectors/google/`:

```
/server/connectors/google/
├── google-oauth.ts               # State, PKCE, Nonce, and Scopes generator
├── google-token-manager.ts       # Code exchanges, refreshes, revocations, and AES-256-GCM
├── google-session-manager.ts     # Active connection, metadata caching, and isolated JSON file
├── google-profile.ts             # Google UserInfo profiling
├── google-health.ts              # Sync timestamps, token age monitoring, and alerts
├── google-routes.ts              # REST controllers for frontend connectivity
├── google-watchdog.ts            # Security audits, clock drift, and replay prevention
└── GOOGLE_IDENTITY_GUIDE.md      # Integration documentation (this file)
```

---

## 4. Token Refresh Cycle & Lifecycle

```
    Disconnected ──► (Auth Initiated) ──► Connect Callback 
                                                │
                                                ▼
    Active Healthy ◄── (Auto Refresh) ◄── Encrypted Tokens
         │
         ▼
 (Explicit Disconnect) ──► Tokens Revoked ──► Disconnected
```

*   **Access Token Lifetime:** 3600 seconds (1 Hour).
*   **Auto-Refresh Logic:** Triggered automatically prior to endpoint requests or on demand via `POST /api/connectors/google/refresh`. Uses the secure decrypted refresh token.
*   **Revocation:** Upon user disconnect (`POST /api/connectors/google/disconnect`), tokens are instantly revoked at Google accounts endpoint `https://oauth2.googleapis.com/revoke` and cleared from disk.

---

## 5. Expansion Path for Future Connectors

All future connectors (YouTube Analytics, Google Analytics, search logs, etc.) must integrate with this identity platform by completing three simple steps:

1.  **Request Additional Scopes:** Append requested scopes during auth URL compilation:
    ```typescript
    const YouTubeAnalyticsScope = "https://www.googleapis.com/auth/yt-analytics.readonly";
    ```
2.  **Retrieve Cached Decrypted Access Token:**
    ```typescript
    import { GoogleSessionManager } from "./google-session-manager";
    import { GoogleTokenManager } from "./google-token-manager";

    const session = GoogleSessionManager.getInstance().getSession();
    if (session.isConnected && session.encryptedTokens) {
      const tokens = new GoogleTokenManager().decryptTokens(session.encryptedTokens);
      const accessToken = tokens.accessToken;
      // Fetch telemetry data...
    }
    ```
3.  **Graceful Expiry Check:** Call `tokenManager.isAccessTokenExpired()` and trigger `refreshAccessToken()` dynamically if true before performing API crawls.
