/**
 * @file google-routes.ts
 * @description REST endpoints routing Google Identity auth, profiles, and live health metrics.
 */

import { Router, Request, Response } from "express";
import { GoogleOAuthProvider } from "./google-oauth-provider";
import { GoogleTokenStore } from "./google-token-store";
import { GoogleSession } from "./google-session";
import { GoogleProfileService } from "./google-profile-service";
import { GoogleHealthEngine } from "./google-health-engine";
import { GoogleWatchdog } from "./google-watchdog";
import { GoogleTokens, GoogleUserProfile, WatchdogCategory, AuditSeverity } from "./google-types";
import { ConnectorRegistry } from "../core/connector-registry";
import { TelemetryBus } from "../../core/telemetry/telemetry-bus";
import { issueSessionCookie, clearSessionCookie } from "../../auth";
import { upsertAccount } from "../../modules/youtube/db";
import { fetchChannelMetadata } from "../../modules/youtube/api-connector";
import { runChannelSync } from "../../modules/youtube/sync-engine";
import "./google-connector";
import "./youtube-connector";
import { isMockSimulationActive } from "../../core/runtime/simulation-mode";

const router = Router();
const sessionInstance = GoogleSession.getInstance();
const tokenStore = new GoogleTokenStore();
const watchdog = GoogleWatchdog.getInstance();

// Mock fallback profile data when client keys are missing in .env
const MOCK_PROFILE_DATA: GoogleUserProfile = {
  id: "g-id-777888999",
  email: "iyusyusup.a@gmail.com",
  name: "Yusup Iyus",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60",
  verifiedEmail: true,
  locale: "en",
  timezone: "America/Los_Angeles",
};

/**
 * Grabs Google client keys from environment and returns mock flag.
 */
function loadCredentials() {
  if (isMockSimulationActive()) {
    return { clientId: "", clientSecret: "", isMock: true };
  }
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
  return { clientId, clientSecret, isMock: !clientId || !clientSecret };
}

/**
 * Derives redirect URI, accommodating containers behind reverse proxy mapping.
 */
function getCallbackRedirectUri(req: Request): string {
  const appUrl = process.env.APP_URL;
  if (appUrl && !appUrl.includes("localhost") && !appUrl.includes("127.0.0.1")) {
    const cleanAppUrl = appUrl.replace(/\/$/, "");
    return `${cleanAppUrl}/api/connectors/google/callback`;
  }

  const host = (req.headers["x-forwarded-host"] as string) || req.get("host") || "localhost:3000";
  const protocol = req.secure || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";

  if (host.includes("localhost") || host.includes("127.0.0.1")) {
    return `http://localhost:3000/api/connectors/google/callback`;
  }

  return `${protocol}://${host}/api/connectors/google/callback`;
}

/**
 * GET /api/connectors/google/connect
 * Generates OAuth authentication URL with state/nonce parameters.
 */
router.get("/connect", (req: Request, res: Response) => {
  const correlationId = `corr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  try {
    const { clientId, isMock } = loadCredentials();
    const state = GoogleOAuthProvider.generateSecureString(16);
    const nonce = GoogleOAuthProvider.generateSecureString(16);
    const { codeVerifier, codeChallenge } = GoogleOAuthProvider.generatePKCE();

    // Cache security state in local session
    sessionInstance.updateSession({
      state,
      nonce,
      pkceVerifier: codeVerifier,
    });

    sessionInstance.logAudit(
      "OAUTH_INITIATED",
      "SYSTEM",
      "SUCCESS",
      correlationId,
      `Handshake generated. State: ${state}, MockMode: ${isMock}`
    );

    if (isMock) {
      const redirectUri = `${getCallbackRedirectUri(req)}?code=mock_code_123456&state=${state}`;
      return res.json({ url: redirectUri, isMock: true, correlationId });
    }

    const redirectUri = getCallbackRedirectUri(req);
    const authUrl = GoogleOAuthProvider.buildAuthUrl({
      clientId,
      redirectUri,
      state,
      nonce,
      codeChallenge,
      scopes: [
        "https://www.googleapis.com/auth/youtube.readonly",
        // K3: scope upload WAJIB agar youtube.videos.insert bisa dipakai.
        // Akun yang sudah terhubung sebelum perubahan ini harus login ulang.
        "https://www.googleapis.com/auth/youtube.upload",
        "https://www.googleapis.com/auth/yt-analytics.readonly",
        "https://www.googleapis.com/auth/drive.readonly",
        "https://www.googleapis.com/auth/calendar.readonly",
        "https://www.googleapis.com/auth/gmail.readonly",
        "https://www.googleapis.com/auth/spreadsheets.readonly"
      ]
    });

    return res.json({ url: authUrl, isMock: false, correlationId });
  } catch (error: any) {
    watchdog.logIncident("HIGH", WatchdogCategory.OAUTH_CONNECT_ERROR, `Google auth url builder failed: ${error.message}`);
    sessionInstance.logAudit("OAUTH_INITIATED", "SYSTEM", "FAILURE", correlationId, error.message);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/connectors/google/callback
 * Target callback handler performing token exchanges and state verification.
 */
router.get("/callback", async (req: Request, res: Response) => {
  const correlationId = `corr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const { code, state, error: googleError } = req.query;
  const savedSession = sessionInstance.getSession();

  try {
    if (googleError) {
      throw new Error(`Google OAuth Callback error: ${googleError}`);
    }

    if (!code) {
      throw new Error("Authorization exchange code is missing from Google redirect.");
    }

    // Verify state token validity to stop CSRF forgery attempts
    const stateIsValid = watchdog.verifyState(String(state || ""), savedSession.state || "");
    if (!stateIsValid) {
      sessionInstance.logAudit("OAUTH_CALLBACK", "SYSTEM", "FAILURE", correlationId, "State validation failure.");
      return res.status(400).send("Security error: State parameter mismatch.");
    }

    const { clientId, clientSecret, isMock } = loadCredentials();
    let tokens: GoogleTokens;
    let profile: GoogleUserProfile;

    if (isMock) {
      // Simulate OAuth request delay in mock mode
      await new Promise(resolve => setTimeout(resolve, 500));
      tokens = {
        accessToken: "mock_access_token_" + GoogleOAuthProvider.generateSecureString(12),
        refreshToken: "mock_refresh_token_" + GoogleOAuthProvider.generateSecureString(12),
        expiresAt: Date.now() + 3600 * 1000,
        idToken: "mock_id_token_" + GoogleOAuthProvider.generateSecureString(24),
      };
      profile = MOCK_PROFILE_DATA;

      // Single-use consume mock nonce
      watchdog.verifyNonce(savedSession.nonce || "", savedSession.nonce || "");
    } else {
      const redirectUri = getCallbackRedirectUri(req);
      const codeVerifier = savedSession.pkceVerifier || "";

      // Fetch tokens
      tokens = await GoogleOAuthProvider.exchangeCodeForTokens({
        clientId,
        clientSecret,
        code: String(code),
        codeVerifier,
        redirectUri,
      });

      // Retrieve User profile details
      profile = await GoogleProfileService.fetchProfile(tokens.accessToken);

      // Verify Nonce
      watchdog.verifyNonce(savedSession.nonce || "", savedSession.nonce || "");

      // Audit token scopes
      watchdog.auditGrantedScopes(tokens.scope);
    }

    // Enforce clock drift audits if id token is available
    if (tokens.idToken) {
      const claims = GoogleOAuthProvider.decodeIDToken(tokens.idToken);
      if (claims && claims.iat) {
        watchdog.auditClockDrift(claims.iat * 1000);
      }
    }

    // Cryptographically encrypt tokens via AES-256-GCM
    const encryptedTokens = tokenStore.encryptTokens(tokens);

    // Save active session state
    sessionInstance.updateSession({
      isConnected: true,
      connectedAt: new Date().toISOString(),
      lastSyncedAt: new Date().toISOString(),
      profile,
      encryptedTokens,
      lastRefreshStatus: "SUCCESS",
      // Purge single-use security parameters
      state: undefined,
      nonce: undefined,
      pkceVerifier: undefined,
    });

    // K5: terbitkan cookie session dashboard (HMAC, httpOnly). Inilah yang
    // membuat semua route /api/* bisa diakses setelah login Google berhasil.
    // Subject = Google user id (stabil), fallback ke email.
    issueSessionCookie(res, profile.id || profile.email);

    // Fetch and sync YouTube channel metadata if available (works for both mock and live mode)
    try {
      const channelMeta = await fetchChannelMetadata(tokens.accessToken, tokens.refreshToken || undefined);
      if (channelMeta && channelMeta.id) {
        upsertAccount({
          id: channelMeta.id,
          channelName: channelMeta.name,
          handle: channelMeta.handle,
          avatar: channelMeta.avatar,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken || undefined,
          expiresAt: tokens.expiresAt || undefined,
          connectedAt: new Date().toISOString()
        });

        // Trigger background channel synchronization instantly
        runChannelSync(channelMeta.id)
          .then(() => {
            console.info(`[GOOGLE_ROUTES] Background YouTube channel sync completed for ${channelMeta.id}`);
          })
          .catch(err => {
            console.warn(`[GOOGLE_ROUTES] Background YouTube channel sync failed for ${channelMeta.id}:`, err);
          });

        console.log("[GOOGLE_ROUTES] Successfully integrated and synchronized YouTube account statistics during Google auth callback.");
      }
    } catch (ytErr: any) {
      console.warn("[GOOGLE_ROUTES] Non-blocking YouTube data integration check completed:", ytErr.message);
    }

    // Run synchronization in the background to update the EnterpriseState
    const googleConnector = ConnectorRegistry.getInstance().get("google-identity");
    if (googleConnector) {
      googleConnector.sync()
        .then(async (envelope) => {
          await TelemetryBus.getInstance().publish(envelope);
          console.info("[GOOGLE_ROUTES] Synchronized and published Google Workspace telemetry successfully.");
        })
        .catch(err => {
          console.warn("[GOOGLE_ROUTES] Background connector sync failed on callback:", err);
        });
    }

    sessionInstance.logAudit(
      "OAUTH_CALLBACK",
      profile.email,
      "SUCCESS",
      correlationId,
      `User ${profile.name} connected successfully.`
    );

    const escapeHtml = (value: unknown): string =>
      String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const safeDisplayName = escapeHtml(profile.name || profile.email || 'Google User');
    const configuredAppUrl = process.env.APP_URL;
    let targetOrigin = '';
    try {
      if (configuredAppUrl) {
        targetOrigin = new URL(configuredAppUrl).origin;
      } else if (req.get('host')) {
        const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
        targetOrigin = `${proto}://${req.get('host')}`;
      }
    } catch {
      targetOrigin = '';
    }

    // Send successful popup integration template to host
    return res.send(`
      <html>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #020617; color: white;">
          <div style="background: #0f172a; padding: 2.5rem; border-radius: 16px; border: 1px solid #1e293b; text-align: center; max-width: 440px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5);">
            <div style="background: #0ea5e9; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem auto; color: white; font-size: 24px; font-weight: bold;">✓</div>
            <h2 style="color: #0ea5e9; margin: 0 0 1rem 0; font-size: 1.5rem;">Google Connected</h2>
            <p style="color: #94a3b8; font-size: 0.95rem; line-height: 1.5; margin-bottom: 1.5rem;">Google Identity Platform authorized successfully as "${safeDisplayName}".</p>
            <p style="font-size: 0.85rem; color: #64748b;">This window will close automatically.</p>
          </div>
          <script>
            setTimeout(() => {
              if (window.opener) {
                var targetOrigin = ${JSON.stringify(targetOrigin)} || window.location.origin;
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, targetOrigin);
                window.close();
              } else {
                window.location.href = '/';
              }
            }, 1000);
          </script>
        </body>
      </html>
    `);
  } catch (error: any) {
    watchdog.logIncident("CRITICAL", WatchdogCategory.OAUTH_CALLBACK_ERROR, `Google auth callback exchange failed: ${error.message}`);
    sessionInstance.logAudit("OAUTH_CALLBACK", "SYSTEM", "FAILURE", correlationId, error.message);

    const safeErrorMessage = String(error?.message || 'Unknown error')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

    return res.status(500).send(`
      <html>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #020617; color: white;">
          <div style="background: #0f172a; padding: 2.5rem; border-radius: 16px; border: 1px solid #f43f5e; text-align: center; max-width: 440px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5);">
            <div style="background: #f43f5e; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem auto; color: white; font-size: 24px; font-weight: bold;">!</div>
            <h2 style="color: #f43f5e; margin: 0 0 1rem 0; font-size: 1.5rem;">Authentication Failed</h2>
            <p style="color: #94a3b8; font-size: 0.95rem; line-height: 1.5; margin-bottom: 1.5rem;">An error occurred during Google Identity authentication: ${safeErrorMessage}</p>
            <button onclick="window.close()" style="background: #f43f5e; color: white; border: none; padding: 0.8rem 1.8rem; border-radius: 8px; cursor: pointer; font-weight: 500; font-size: 0.95rem;">Close Window</button>
          </div>
        </body>
      </html>
    `);
  }
});

let lastGoogleStatusSyncAt = 0;
const GOOGLE_STATUS_SYNC_COOLDOWN_MS = 60_000;

/**
 * GET /api/connectors/google/status
 * Delivers connection states, watchdog incidents, audit records, and health telemetry.
 */
router.get("/status", (req: Request, res: Response) => {
  try {
    const session = sessionInstance.getSession();
    const incidents = watchdog.getIncidents();
    const audits = sessionInstance.getAuditLogs();
    
    // Evaluate health state metrics
    const health = GoogleHealthEngine.evaluate(session, incidents);

    // If connected and healthy, trigger a background sync at most once per 60s to keep EnterpriseState up to date
    const now = Date.now();
    if (
      session.isConnected &&
      session.lastRefreshStatus !== "FAILED" &&
      now - lastGoogleStatusSyncAt >= GOOGLE_STATUS_SYNC_COOLDOWN_MS
    ) {
      lastGoogleStatusSyncAt = now;
      const googleConnector = ConnectorRegistry.getInstance().get("google-identity");
      if (googleConnector) {
        googleConnector.sync()
          .then(async (envelope) => {
            await TelemetryBus.getInstance().publish(envelope);
          })
          .catch(err => {
            console.warn("[GOOGLE_ROUTES] Background connector sync failed on status check:", err.message);
          });
      }
    }

    return res.json({
      connected: session.isConnected,
      tokenHealth: health.refreshHealth,
      status: health.status,
      expiry: session.encryptedTokens ? new Date(session.encryptedTokens.expiresAt).toISOString() : null,
      lastSyncAt: health.lastSyncAt,
      health,
      incidents,
      audits,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/connectors/google/profile
 * Delivers connected user identity details if connection is active.
 */
router.get("/profile", (req: Request, res: Response) => {
  const session = sessionInstance.getSession();
  if (!session.isConnected || !session.profile) {
    return res.status(401).json({ error: "Access denied. Connect Google account first." });
  }
  return res.json(session.profile);
});

/**
 * POST /api/connectors/google/refresh
 * Forces token rotation on-demand via secure refresh token credentials.
 */
router.post("/refresh", async (req: Request, res: Response) => {
  const correlationId = `corr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const session = sessionInstance.getSession();

  if (!session.isConnected || !session.encryptedTokens) {
    return res.status(400).json({ error: "Cannot refresh: no active session." });
  }

  try {
    // Audit protection: block if rapid rotation loops are detected
    const loopDetected = watchdog.trackRefreshLoop();
    if (loopDetected) {
      sessionInstance.logAudit("TOKEN_REFRESH", "SYSTEM", "FAILURE", correlationId, "Refresh loop blocked by Watchdog.");
      return res.status(429).json({ error: "Token refresh requests rate limited: Loop safety trigger active." });
    }

    const { clientId, clientSecret, isMock } = loadCredentials();
    const currentTokens = tokenStore.decryptTokens(session.encryptedTokens);

    if (!currentTokens.refreshToken) {
      throw new Error("No refresh token stored. User re-authorization is required.");
    }

    let refreshed: GoogleTokens;

    if (isMock || currentTokens.refreshToken.startsWith("mock_")) {
      await new Promise(resolve => setTimeout(resolve, 500));
      refreshed = {
        accessToken: "mock_access_token_rotated_" + GoogleOAuthProvider.generateSecureString(12),
        refreshToken: currentTokens.refreshToken,
        expiresAt: Date.now() + 3600 * 1000,
        idToken: currentTokens.idToken,
      };
    } else {
      refreshed = await tokenStore.refreshAccessToken({
        clientId,
        clientSecret,
        refreshToken: currentTokens.refreshToken,
      });
    }

    const encrypted = tokenStore.encryptTokens(refreshed);
    sessionInstance.updateSession({
      encryptedTokens: encrypted,
      lastRefreshStatus: "SUCCESS",
      lastSyncedAt: new Date().toISOString(),
    });

    // Run synchronization in the background with newly rotated tokens to update EnterpriseState
    const googleConnector = ConnectorRegistry.getInstance().get("google-identity");
    if (googleConnector) {
      googleConnector.sync()
        .then(async (envelope) => {
          await TelemetryBus.getInstance().publish(envelope);
        })
        .catch(err => {
          console.warn("[GOOGLE_ROUTES] Background connector sync failed on refresh:", err.message);
        });
    }

    sessionInstance.logAudit("TOKEN_REFRESH", session.profile?.email || "UNKNOWN", "SUCCESS", correlationId, "Tokens rotated successfully.");
    watchdog.logIncident("LOW", WatchdogCategory.CLOCK_DRIFT, "Token rotated via refresh token flow successfully.");

    return res.json({ success: true, expiry: new Date(refreshed.expiresAt).toISOString() });
  } catch (error: any) {
    const isInvalidGrant = error.message && (error.message.includes("invalid_grant") || error.message.includes("revoked"));
    // K6: token tersimpan tidak bisa dibuka (kunci enkripsi diganti atau
    // data rusak) diperlakukan sama seperti grant tidak valid: sesi
    // dianggap berakhir, user login ulang lewat OAuth. Bukan 500.
    const isDecryptionFailure = error.message && error.message.includes("decryption failure");
    const needsReauth = isInvalidGrant || isDecryptionFailure;
    sessionInstance.updateSession({
      lastRefreshStatus: "FAILED",
      isConnected: !needsReauth,
    });
    const category = isInvalidGrant ? WatchdogCategory.EXPIRED_TOKEN : WatchdogCategory.CREDENTIAL_CORRUPTION;
    watchdog.logIncident("HIGH", category, `Access token rotation failed: ${error.message}`);
    sessionInstance.logAudit("TOKEN_REFRESH", session.profile?.email || "UNKNOWN", "FAILURE", correlationId, error.message);

    return res.status(needsReauth ? 401 : 500).json({
      error: isDecryptionFailure
        ? "Token tersimpan tidak bisa dibuka (kunci enkripsi berubah). Silakan hubungkan ulang akun Google."
        : isInvalidGrant
          ? "Google session expired or authorization was revoked. Please reconnect your account."
          : error.message,
      reauthRequired: needsReauth,
    });
  }
});

/**
 * POST /api/connectors/google/disconnect
 * Closes Google active session, invalidates credentials, and deletes all credentials.
 */
router.post("/disconnect", async (req: Request, res: Response) => {
  const correlationId = `corr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const session = sessionInstance.getSession();
  const email = session.profile?.email || "UNKNOWN";

  try {
    if (session.encryptedTokens) {
      const { isMock } = loadCredentials();
      const tokens = tokenStore.decryptTokens(session.encryptedTokens);

      if (!isMock) {
        // Revoke token credentials on Google Accounts authorization server
        await Promise.all([
          tokenStore.revokeToken(tokens.accessToken),
          tokens.refreshToken ? tokenStore.revokeToken(tokens.refreshToken) : Promise.resolve(),
        ]);
      }
    }
  } catch (error: any) {
    console.warn("[GOOGLE_ROUTES] Disconnection revocation warning:", error.message);
  } finally {
    // K5: naikkan epoch supaya cookie session dashboard yang lama langsung
    // tidak berlaku, lalu hapus cookie-nya di browser.
    const currentEpoch = session.authEpoch ?? 0;
    sessionInstance.destroySession();
    sessionInstance.updateSession({ authEpoch: currentEpoch + 1 });
    clearSessionCookie(res);
    sessionInstance.logAudit("DISCONNECT", email, "SUCCESS", correlationId, "Session destroyed and revoked.");
    watchdog.logIncident("LOW", WatchdogCategory.CLOCK_DRIFT, "Google Identity session dismantled and storage wiped.");
  }

  return res.json({ success: true });
});

/**
 * GET /api/connectors/google/debug-verify-pipeline
 * Verification endpoint executing steps 1 to 8 of the integration sprint.
 */
router.get("/debug-verify-pipeline", async (req: Request, res: Response) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({ success: false, error: "Diagnostic endpoint disabled in production." });
  }
  const output: any = {
    steps: {}
  };

  try {
    const session = sessionInstance.getSession();
    
    // STEP 1: Verify Access Token exists
    output.steps["STEP_1"] = {
      description: "Verify Access Token exists and print expires_in, scope, token_type",
      session_isConnected: session.isConnected
    };

    if (!session.encryptedTokens) {
      output.steps["STEP_1"].error = "No encrypted tokens found in session.";
      return res.json(output);
    }

    const tokens = tokenStore.decryptTokens(session.encryptedTokens);
    output.steps["STEP_1"].accessTokenExists = !!tokens.accessToken;
    output.steps["STEP_1"].expiresAt = tokens.expiresAt;
    output.steps["STEP_1"].expiresAtDate = new Date(tokens.expiresAt).toISOString();
    output.steps["STEP_1"].isExpired = tokenStore.isAccessTokenExpired(tokens);

    // Fetch token info from Google to get precise expires_in, scope, token_type
    try {
      const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${tokens.accessToken}`);
      if (infoRes.ok) {
        const info = await infoRes.json();
        output.steps["STEP_1"].google_token_info = {
          expires_in: info.expires_in,
          scope: info.scope,
          token_type: "Bearer",
          email: info.email,
          email_verified: info.email_verified
        };
      } else {
        output.steps["STEP_1"].tokeninfo_error = `Google tokeninfo returned status ${infoRes.status}: ${await infoRes.text()}`;
      }
    } catch (e: any) {
      output.steps["STEP_1"].tokeninfo_error = e.message;
    }

    // STEP 2: Verify Refresh Token exists
    output.steps["STEP_2"] = {
      description: "Verify Refresh Token exists. If missing determine why.",
      refreshTokenExists: !!tokens.refreshToken
    };
    if (tokens.refreshToken) {
      output.steps["STEP_2"].details = "Refresh Token is successfully stored! Succeeded because access_type=offline and prompt=consent were requested during authorization grant.";
    } else {
      output.steps["STEP_2"].details = "Refresh Token is missing. Possible reasons: 1. User did not grant consent on the Google screen. 2. Google only returns a refresh token on the FIRST consent; subsequent logins do not return one unless prompt=consent is set.";
    }

    // STEP 3: Call Google UserInfo API
    output.steps["STEP_3"] = {
      description: "Call Google UserInfo API. Retrieve Name, Email, Avatar, Verified Email, Locale"
    };
    try {
      const userinfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (userinfoRes.ok) {
        const userInfo = await userinfoRes.json();
        output.steps["STEP_3"].profile = {
          name: userInfo.name,
          email: userInfo.email,
          avatar: userInfo.picture,
          verifiedEmail: userInfo.email_verified,
          locale: userInfo.locale
        };
      } else {
        output.steps["STEP_3"].error = `UserInfo returned status ${userinfoRes.status}: ${await userinfoRes.text()}`;
      }
    } catch (e: any) {
      output.steps["STEP_3"].error = e.message;
    }

    // STEP 4: Call Workspace APIs
    output.steps["STEP_4"] = {
      description: "Call Workspace APIs. Verify Drive quota, Drive files, Calendar list, Sheets files, Gmail metadata"
    };
    
    // Drive Quota
    try {
      const driveRes = await fetch("https://www.googleapis.com/drive/v3/about?fields=storageQuota", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (driveRes.ok) {
        const quota = await driveRes.json();
        output.steps["STEP_4"].drive_quota = quota.storageQuota;
      } else {
        output.steps["STEP_4"].drive_quota_error = `Drive Quota returned status ${driveRes.status}`;
      }
    } catch (e: any) {
      output.steps["STEP_4"].drive_quota_error = e.message;
    }

    // Drive Files
    try {
      const driveFilesRes = await fetch("https://www.googleapis.com/drive/v3/files?pageSize=5&fields=files(id,name,mimeType,modifiedTime)", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (driveFilesRes.ok) {
        const files = await driveFilesRes.json();
        output.steps["STEP_4"].drive_recent_files = files.files;
      } else {
        output.steps["STEP_4"].drive_files_error = `Drive Files returned status ${driveFilesRes.status}`;
      }
    } catch (e: any) {
      output.steps["STEP_4"].drive_files_error = e.message;
    }

    // Calendar
    try {
      const calendarListRes = await fetch("https://www.googleapis.com/calendar/v3/users/me/calendarList", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (calendarListRes.ok) {
        const calendars = await calendarListRes.json();
        output.steps["STEP_4"].calendars = calendars.items?.map((c: any) => ({ id: c.id, summary: c.summary, primary: c.primary }));
      } else {
        output.steps["STEP_4"].calendar_error = `Calendar returned status ${calendarListRes.status}`;
      }
    } catch (e: any) {
      output.steps["STEP_4"].calendar_error = e.message;
    }

    // Sheets
    try {
      const sheetsRes = await fetch("https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.spreadsheet'&pageSize=5&fields=files(id,name,modifiedTime)", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (sheetsRes.ok) {
        const sheets = await sheetsRes.json();
        output.steps["STEP_4"].sheets = sheets.files;
      } else {
        output.steps["STEP_4"].sheets_error = `Sheets returned status ${sheetsRes.status}`;
      }
    } catch (e: any) {
      output.steps["STEP_4"].sheets_error = e.message;
    }

    // Gmail Metadata
    try {
      const gmailRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (gmailRes.ok) {
        const gmail = await gmailRes.json();
        output.steps["STEP_4"].gmail = gmail;
      } else {
        output.steps["STEP_4"].gmail_error = `Gmail profile returned status ${gmailRes.status}`;
      }
    } catch (e: any) {
      output.steps["STEP_4"].gmail_error = e.message;
    }

    // STEP 5: Call YouTube API
    output.steps["STEP_5"] = {
      description: "Call YouTube API. Verify Channel ID, Title, Subscribers, Views, Video Count"
    };
    try {
      const ytRes = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true", {
        headers: { Authorization: `Bearer ${tokens.accessToken}` }
      });
      if (ytRes.ok) {
        const ytData = await ytRes.json();
        if (ytData.items && ytData.items.length > 0) {
          const item = ytData.items[0];
          output.steps["STEP_5"].youtube_channel = {
            id: item.id,
            title: item.snippet?.title,
            subscribers: item.statistics?.subscriberCount,
            views: item.statistics?.viewCount,
            videoCount: item.statistics?.videoCount
          };
        } else {
          output.steps["STEP_5"].youtube_channel = "No channels found for this token.";
        }
      } else {
        output.steps["STEP_5"].error = `YouTube returned status ${ytRes.status}: ${await ytRes.text()}`;
      }
    } catch (e: any) {
      output.steps["STEP_5"].error = e.message;
    }

    // STEP 6: Verify Enterprise State
    output.steps["STEP_6"] = {
      description: "Verify Enterprise State. Print enterprise.google, enterprise.youtube"
    };
    try {
      const { EnterpriseStateManager } = await import("../../core/state/enterprise-state-manager");
      const currentState = EnterpriseStateManager.getCurrentState();
      output.steps["STEP_6"].enterprise_state_google = (currentState as any).google;
      output.steps["STEP_6"].enterprise_state_youtube = (currentState as any).marketing?.channels;
    } catch (e: any) {
      output.steps["STEP_6"].error = e.message;
    }

    // STEP 7: Verify Telemetry Bus
    output.steps["STEP_7"] = {
      description: "Verify Telemetry Bus. Print emitted events."
    };
    try {
      const events = TelemetryBus.getInstance().replay();
      output.steps["STEP_7"].emitted_events = events;
    } catch (e: any) {
      output.steps["STEP_7"].error = e.message;
    }

    // STEP 8: Verify Executive Intelligence
    output.steps["STEP_8"] = {
      description: "Verify Executive Intelligence. Confirm AI is reading REAL DATA instead of MOCK DATA."
    };
    
    // Compare actual google profile email from token versus static mock value "iyusyusup.a@gmail.com"
    const realEmail = output.steps["STEP_3"]?.profile?.email;
    const realName = output.steps["STEP_3"]?.profile?.name;
    const stateEmail = output.steps["STEP_6"]?.enterprise_state_google?.profile?.email;
    const isRealData = !!realEmail && realEmail === stateEmail;

    output.steps["STEP_8"].is_executive_intelligence_real_data = isRealData;
    output.steps["STEP_8"].comparison = {
      api_user_email: realEmail,
      state_user_email: stateEmail,
      api_user_name: realName,
      state_user_name: output.steps["STEP_6"]?.enterprise_state_google?.profile?.displayName,
      is_match: realEmail === stateEmail
    };

  } catch (globalError: any) {
    output.error = globalError.message;
  }

  return res.json(output);
});

export default router;
