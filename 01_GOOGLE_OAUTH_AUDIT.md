# 01_GOOGLE_OAUTH_AUDIT.md
## SPRINT P0.3 — Phase 1 & 2: System & OAuth Audit Report

### Executive Summary
A comprehensive repository audit was conducted across all files managing Google Identity, OAuth 2.0 authorization, PKCE, token storage, connector registry, Enterprise State synchronization, Telemetry Bus, and Executive Intelligence.

---

### System Component Inventory

#### 1. `server/connectors/google/google-oauth.ts`
- **Purpose**: Generates PKCE code verifiers and SHA-256 challenges (`S256`), constructs state/nonce parameters, and builds Google authorization URLs (`https://accounts.google.com/o/oauth2/v2/auth`).
- **Responsibilities**:
  - Secure random string generation (`crypto.randomBytes`).
  - Base64URL encoding.
  - PKCE pair generation (`codeVerifier`, `codeChallenge`).
  - Scope compilation (`buildScopes`).
  - URL parameter assembly (`client_id`, `redirect_uri`, `response_type=code`, `access_type=offline`, `prompt=consent`).
  - Timing-safe state parameter validation (`crypto.timingSafeEqual`).
- **Dependencies**: Node.js `crypto` module.
- **Data Flow**: Invoked by `google-routes.ts` during `/connect` and `/callback`.
- **Callers / Consumers**: `google-routes.ts`, `google-oauth-provider.ts`.

#### 2. `server/connectors/google/google-oauth-provider.ts`
- **Purpose**: Static wrapper around OAuth authorization exchange and JWT ID token decoding.
- **Responsibilities**:
  - Code-for-token exchange (`https://oauth2.googleapis.com/token`).
  - Unsigned/signed JWT ID token parsing without external heavy libraries (`decodeIDToken`).
- **Dependencies**: Native `fetch`, `GoogleOAuth`.
- **Data Flow**: Performs HTTPS requests to Google Identity servers.
- **Callers / Consumers**: `google-routes.ts`.

#### 3. `server/connectors/google/google-token-store.ts`
- **Purpose**: AES-256-GCM authenticated encryption and token storage layer.
- **Responsibilities**:
  - Encrypts and decrypts `accessToken`, `refreshToken`, `idToken`, and `expiresAt`.
  - Determines access token expiration (`isAccessTokenExpired`).
  - Performs access token rotation using `refreshToken` (`refreshAccessToken`).
  - Revokes tokens on Google Accounts server (`revokeToken`).
- **Dependencies**: Node.js `crypto`, `google-types.ts`.
- **Data Flow**: Interfaces between active memory session (`google-session.ts`) and backend connectors.
- **Callers / Consumers**: `google-session.ts`, `google-routes.ts`, `google-connector.ts`.

#### 4. `server/connectors/google/google-session.ts` & `google-session-manager.ts`
- **Purpose**: Singleton memory manager holding active session state and security audit logs.
- **Responsibilities**:
  - Holds `isConnected`, `profile`, `encryptedTokens`, `lastSyncedAt`, `lastRefreshStatus`.
  - Stores single-use handshake params (`state`, `nonce`, `pkceVerifier`).
  - Logs security audits (`OAUTH_INITIATED`, `OAUTH_CALLBACK`, `TOKEN_REFRESH`, `DISCONNECT`).
- **Dependencies**: `google-types.ts`.
- **Callers / Consumers**: `google-routes.ts`, `google-connector.ts`, `google-health-engine.ts`.

#### 5. `server/connectors/google/google-workspace-service.ts`
- **Purpose**: Live REST API service fetching telemetry for Google Workspace (Drive, Calendar, Sheets, Gmail).
- **Responsibilities**:
  - **Drive**: Storage quota (`storageQuota`), file counts, recent activity.
  - **Calendar**: Today's events, upcoming meetings, calendar list.
  - **Sheets**: Spreadsheet search & modified timestamps via Drive API.
  - **Gmail**: Message totals, unread counts, label metrics, storage usage.
  - Isolated per-service fault tolerance using `catch` fallback mechanisms.
- **Dependencies**: Native `fetch`, `google-types.ts`.
- **Data Flow**: Called by `GoogleIdentityConnector.fetchRaw()`.
- **Callers / Consumers**: `google-connector.ts`.

#### 6. `server/connectors/google/google-connector.ts` (`GoogleIdentityConnector`)
- **Purpose**: Enterprise connector registered as `"google-identity"` in `ConnectorRegistry`.
- **Responsibilities**:
  - Implements standard lifecycle: `connect()`, `disconnect()`, `authenticate()`, `refresh()`, `health()`, `sync()`.
  - `fetchRaw()` invokes `GoogleWorkspaceService.fetchTelemetry`.
  - Normalizes payloads into `StandardNormalizedEntity` of type `GOOGLE_WORKSPACE`.
  - Synchronizes normalized entity into `EnterpriseStateSync.syncEntities` and publishes envelope to `TelemetryBus`.
- **Callers / Consumers**: `google-routes.ts` (background sync triggers), `ConnectorRegistry`.

#### 7. `server/core/state/enterprise-state-sync.ts` & `enterprise-state-adapter.ts`
- **Purpose**: Canonical state manager and entity merger.
- **Responsibilities**:
  - Merges `GOOGLE_WORKSPACE` payload into `state.google` (`profile`, `drive`, `calendar`, `sheets`, `gmail`).
  - Computes global corporate health score and issues atomic state snapshot.
- **Callers / Consumers**: Executive Memory, Autonomous CEO, Executive Intelligence, Operational Dashboard.

#### 8. `server/core/telemetry/telemetry-bus.ts`
- **Purpose**: Unified Enterprise Telemetry Event Bus.
- **Responsibilities**:
  - Replays and dispatches telemetry envelopes published by connectors.

---

### Complete Dependency Graph

```
[User / Frontend UI]
       │
       ▼
[google-routes.ts] ──► [google-session.ts] ──► [google-token-store.ts]
       │                         │
       ├─► [google-oauth.ts]     ▼
       │                    [google-connector.ts]
       ├─► [google-profile.ts]   │
       │                         ├─► [google-workspace-service.ts] (Drive, Calendar, Sheets, Gmail REST APIs)
       │                         │
       └─► [youtube-routes.ts]   ▼
                            [EnterpriseStateSync] ──► [EnterpriseStateStore]
                                 │
                                 ▼
                           [TelemetryBus]
                                 │
                                 ▼
                     [Executive Intelligence]
```

---

### Security Audit Findings & Verification
- **PKCE**: Enabled using `S256` code challenge and cryptographically random code verifier.
- **State & Nonce**: Validated using `timingSafeEqual` to eliminate timing-sidechannel attacks and CSRF vulnerabilities.
- **Token Encryption**: Encrypted via AES-256-GCM in `google-token-store.ts`.
- **Refresh Token Handling**: Parameter `prompt=consent` and `access_type=offline` are set in the auth URL to guarantee Google returns a refresh token on consent.
