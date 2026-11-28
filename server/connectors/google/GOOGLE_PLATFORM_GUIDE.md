# Google Identity & OAuth Platform Integration Manual

This manual governs the architecture, security safeguards, token lifecycle management, and integration specifications of the **Google Identity & OAuth Platform** created in Sprint R.1.

Future Google ecosystem connectors (such as *YouTube*, *Google Analytics 4*, *Google Ads*, *Drive*, *Sheets*, *Gmail*, *Calendar*, *Search Console*, *BigQuery*, and *Tag Manager*) MUST inherit and utilize this centralized framework. Individual sub-connectors are forbidden from implementing separate OAuth channels.

---

## 1. High-Level Target Architecture

The following diagram illustrates the unidirectional flow of user authentication, state verification, token exchange, and secure storage in the system:

```
Browser               Server Controls           Google OAuth 2.0 Server
  │                         │                               │
  ├─ 1. Connect request ───>│                               │
  │                         ├─ 2. Gen PKCE verifier/hash ──>│
  │                         ├─ 3. Gen timing-safe State ────│
  │                         ├─ 4. Gen unique Nonce ─────────│
  │<─ 5. Return Auth URL ───┤                               │
  │                         │                               │
  ├─ 6. User Redirect ─────────────────────────────────────>│
  │                         │                               │
  │<─ 7. Return Code + State ───────────────────────────────┤ (User approves)
  │                         │                               │
  ├─ 8. Callback ──────────>│                               │
  │                         ├─ 9. Timing-safe state audit   │
  │                         ├─ 10. Replay nonce validation  │
  │                         ├─ 11. Request exchange ───────>│
  │                         │<─ 12. Return Token Payload ───┤
  │                         ├─ 13. Decode OIDC identity     │
  │                         ├─ 14. AES-256-GCM Encryption   │
  │                         ├─ 15. Write to session.json    │
  │<─ 16. Connection OK ────┤                               │
```

---

## 2. Platform Security Checklist

The Google Identity & OAuth Platform strictly satisfies the following enterprise security mandates:

| Mandate | Mechanism | Source File |
| :--- | :--- | :--- |
| **CSRF Prevention** | Cryptographically secure timing-safe `state` checks | `google-oauth-provider.ts` |
| **Replay Protection** | Single-use `nonce` tracking with in-memory validation | `google-watchdog.ts` |
| **Authorization Hijacking** | PKCE (Proof Key for Code Exchange) S256 verification | `google-oauth-provider.ts` |
| **OIDC Validation** | ID Token payload parsing and validation | `google-oauth-provider.ts` |
| **At-Rest Data Security** | Credentials encrypted using AES-256-GCM via SecretManager | `google-token-store.ts` |
| **Audit Trails** | Complete system-triggered, correlated transaction logging | `google-session.ts` |
| **Refresh Runaway Loop** | Rate limiter preventing rapid, infinite renewal failures | `google-watchdog.ts` |
| **Clock Drift Safety** | Max 5-minute skew checks comparing token claims to local clock | `google-watchdog.ts` |
| **Corporate Domain Locking** | Workspace hosted domain (`hd`) tracking and enforcement | `google-profile-service.ts` |
| **Least Privilege Scopes** | Restricted to `openid`, `email`, and `profile` | `google-types.ts` |

---

## 3. Token Lifecycle and Recovery Playbook

### Token States & Auto-Refresh
The platform governs three primary states of credentials:
1. **VALID**: Access Token is active and within its 1-hour lifespan.
2. **STALE**: Access Token has expired or is inside the 5-minute lookahead grace period. The platform automatically triggers a background refresh utilizing the secure encrypted Refresh Token.
3. **REVOKED/UNCONFIGURED**: Disconnection clears local files, and sends active revoke commands to Google Accounts servers to invalidate all active credentials.

### Recovery Procedures

#### Case A: Google Token Revocation / Consent Lost
If the user manually revokes access in Google Settings, background token refreshes will fail.
* **Symptom**: `/api/connectors/google/status` reports `status: "DEGRADED"` and `refreshHealth: "FAILED"`. Watchdog records an incident of category `ENCRYPTION_FAILURE` or `REFRESH_LOOP`.
* **Playbook**:
  1. The platform registers this failure and transitions state to `DEGRADED`.
  2. UI prompts the user to re-authorize.
  3. Clicking "Reconnect" generates a new OAuth sequence with `prompt=consent` to acquire fresh tokens.

#### Case B: Clock Skew Warnings
If the server's system clock drifts significantly away from Google's servers, JWT signature/expirations may fail prematurely.
* **Symptom**: Watchdog reports `CLOCK_DRIFT` incident with high drift values.
* **Playbook**:
  1. Trigger NTP synchronization on the container host.
  2. The platform's clock drift check is informative; it logs the incident to the audit trail to aid operators in immediate diagnosis.

---

## 4. How Future Connectors Inherit Google Identity

All future Google integration modules (YouTube, Google Analytics 4, sheets, calendar, drive, etc.) MUST reuse this platform. Below is the blueprint of how they consume the active credentials safely:

```typescript
import { GoogleSession } from "../google/google-session";
import { GoogleTokenStore } from "../google/google-token-store";

export class YouTubeConnector extends BaseConnector {
  private session = GoogleSession.getInstance();
  private tokenStore = new GoogleTokenStore();

  public async fetchRawData(): Promise<any> {
    const activeSession = this.session.getSession();
    if (!activeSession.isConnected || !activeSession.encryptedTokens) {
      throw new Error("YouTube Integration requires an active Google Identity connection.");
    }

    // Decrypt tokens inside runtime memory (never log or leak these!)
    const tokens = this.tokenStore.decryptTokens(activeSession.encryptedTokens);
    
    // Check if expired and rotate if needed
    if (this.tokenStore.isAccessTokenExpired(tokens)) {
      await this.refresh(); // delegates token rotation
    }

    const currentAccessToken = tokens.accessToken;

    // Execute standard API requests using the bearer token
    const response = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet", {
      headers: { Authorization: `Bearer ${currentAccessToken}` }
    });
    return response.json();
  }
}
```

By adhering to this pattern, sub-connectors do not maintain separate credential files or OAuth redirection logic, making Google integration exceptionally robust and modular.
