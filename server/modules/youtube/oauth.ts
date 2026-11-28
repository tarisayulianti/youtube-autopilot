import { google } from 'googleapis';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';

let oauth2Client: any = null;

export function getOAuth2Client(redirectUri?: string) {
  if (isMockSimulationActive()) {
    return null;
  }
  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  
  if (!clientId || !clientSecret || clientId.toLowerCase().includes("your-") || clientSecret.toLowerCase().includes("your-") || clientId.toLowerCase().includes("placeholder") || clientSecret.toLowerCase().includes("placeholder")) {
    return null; // Gracefully signal we are in sandboxed/developer mode
  }
  
  return new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );
}

export function getAuthUrl(redirectUri: string): string {
  const client = getOAuth2Client(redirectUri);
  if (!client) {
    // Sandboxed Sandbox Developer Mode
    const mockParams = new URLSearchParams({
      mock: 'true',
      redirect_uri: redirectUri
    });
    return `/api/youtube/mock-oauth-login?${mockParams.toString()}`;
  }
  
  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/youtube.readonly',
      // K3: scope upload WAJIB agar youtube.videos.insert bisa dipakai.
      // Token yang hanya punya readonly akan ditolak YouTube dengan 403.
      // Akun yang sudah terhubung sebelum perubahan ini harus login ulang.
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/yt-analytics.readonly',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email'
    ]
  });
}

export async function exchangeCodeForTokens(code: string, redirectUri: string) {
  const client = getOAuth2Client(redirectUri);
  if (!client) {
    // Sandboxed response
    return {
      tokens: {
        access_token: 'mock_access_token_v3',
        refresh_token: 'mock_refresh_token_v3',
        expiry_date: Date.now() + 3600 * 1000,
      },
      isMock: true
    };
  }
  
  const { tokens } = await client.getToken(code);
  return { tokens, isMock: false };
}
