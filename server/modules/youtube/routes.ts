import { Router } from 'express';
import { getAuthUrl, exchangeCodeForTokens } from './oauth.js';
import { 
  getAccounts, 
  removeAccount, 
  upsertAccount, 
  getSyncJobs, 
  getChannelSnapshots, 
  getVideoSnapshots 
} from './db.js';
import { fetchChannelMetadata } from './api-connector.js';
import { runChannelSync } from './sync-engine.js';
import { SyncHealthService } from './sync-watchdog.js';
import { GoogleOAuthProvider } from '../../connectors/google/google-oauth-provider';
import { GoogleSession } from '../../connectors/google/google-session';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';
import { validateParams, channelIdParamSchema } from '../../validation.js';

const router = Router();

/**
 * Derives redirect URI, accommodating containers behind reverse proxy mapping.
 */
function getCallbackRedirectUri(req: any): string {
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

// 1. Get OAuth authorization URL
router.get('/auth/url', (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const isMock = isMockSimulationActive() || !clientId || !clientSecret;

    const state = GoogleOAuthProvider.generateSecureString(16);
    const nonce = GoogleOAuthProvider.generateSecureString(16);
    const { codeVerifier, codeChallenge } = GoogleOAuthProvider.generatePKCE();

    // Cache security state in local session
    GoogleSession.getInstance().updateSession({
      state,
      nonce,
      pkceVerifier: codeVerifier,
    });

    const redirectUri = getCallbackRedirectUri(req);

    if (isMock) {
      const mockRedirectUri = `${redirectUri}?code=mock_code_123456&state=${state}`;
      return res.json({ url: mockRedirectUri });
    }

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
        "https://www.googleapis.com/auth/yt-analytics.readonly"
      ]
    });

    res.json({ url: authUrl });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Mock OAuth Login Simulator (runs when GOOGLE_CLIENT_ID/.env are not set)
router.get('/mock-oauth-login', (req, res) => {
  const rawRedirect = typeof req.query.redirect_uri === 'string' ? req.query.redirect_uri.trim() : '';
  let safeRedirect = '/api/youtube/callback';

  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
    safeRedirect = rawRedirect;
  } else if (rawRedirect) {
    try {
      const parsed = new URL(rawRedirect);
      const appOrigin = process.env.APP_URL ? new URL(process.env.APP_URL).origin : null;
      const reqHost = req.get('host');
      const isAllowedOrigin =
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        (parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          (appOrigin && parsed.origin === appOrigin) ||
          (reqHost && parsed.host === reqHost));
      if (isAllowedOrigin) {
        safeRedirect = parsed.toString();
      }
    } catch {
      safeRedirect = '/api/youtube/callback';
    }
  }

  const separator = safeRedirect.includes('?') ? '&' : '?';
  const targetHref = `${safeRedirect}${separator}code=mock_authorization_code_777`
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  res.send(`
    <html>
      <head>
        <title>Google Accounts - Consent Simulator</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: #1e293b; padding: 2.5rem; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3); max-width: 440px; text-align: center; border: 1px solid #334155; }
          h2 { margin-top: 0; color: #38bdf8; font-weight: 600; font-size: 1.5rem; }
          p { color: #94a3b8; font-size: 0.95rem; line-height: 1.5; margin-bottom: 2rem; }
          .btn { background: #0ea5e9; color: white; border: none; padding: 0.8rem 1.8rem; border-radius: 6px; font-weight: 500; cursor: pointer; transition: background 0.2s; font-size: 0.95rem; text-decoration: none; display: inline-block; }
          .btn:hover { background: #0284c7; }
          .cancel { color: #64748b; font-size: 0.9rem; margin-top: 1rem; display: block; text-decoration: none; }
          .cancel:hover { color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>Google Account Connection</h2>
          <p>
            Connect your YouTube channel to <strong>YouTube Creator Autopilot Platform</strong>. 
            This applet will retrieve access to your YouTube metadata and channel metrics analytics, and permission to upload videos to your channel when you publish via Autopilot.
          </p>
          <a class="btn" href="${targetHref}">Accept & Connect Channel</a>
          <a class="cancel" href="#" onclick="window.close()">Cancel</a>
        </div>
      </body>
    </html>
  `);
});

// 3. Get connected youtube accounts list
// K6: token TIDAK PERNAH dikirim ke frontend — respons hanya membawa
// field tampilan (id, nama, handle, avatar, waktu). Sebelumnya seluruh
// objek akun termasuk accessToken/refreshToken plaintext ikut terkirim.
router.get('/accounts', (req, res) => {
  try {
    const accounts = getAccounts().map(({ accessToken: _accessToken, refreshToken: _refreshToken, ...publicAccount }) => publicAccount);
    res.json(accounts);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 4. Disconnect / delete a Connected YouTube channel
router.delete('/accounts/:id', (req, res) => {
  try {
    removeAccount(req.params.id);
    res.json({ success: true, message: `Disconnected connection with channel: ${req.params.id}` });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 5. Query active/historic sync jobs
router.get('/sync/jobs', (req, res) => {
  try {
    res.json(getSyncJobs());
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 6. Trigger a fresh background incremental sync
router.post('/sync/:channelId', validateParams(channelIdParamSchema), async (req, res) => {
  try {
    await runChannelSync(req.params.channelId);
    res.json({ success: true, message: `Asynchronous synchronization job queued for channel: ${req.params.channelId}` });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 7. Fetch data snapshots of metrics for analytics charts
router.get('/snapshots/:channelId', validateParams(channelIdParamSchema), (req, res) => {
  try {
    const snapshots = getChannelSnapshots(req.params.channelId);
    res.json(snapshots);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 8. Fetch video level metrics snapshots
router.get('/snapshots/videos/:channelId', validateParams(channelIdParamSchema), (req, res) => {
  try {
    const videos = getVideoSnapshots(req.params.channelId);
    res.json(videos);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 9. Fetch background sync health telemetry status
router.get('/sync-health', (req, res) => {
  try {
    const healthReport = SyncHealthService.getJobHealthReport();
    res.json(healthReport);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
export { exchangeCodeForTokens };
