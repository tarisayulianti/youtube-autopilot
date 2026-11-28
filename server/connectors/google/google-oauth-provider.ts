/**
 * @file google-oauth-provider.ts
 * @description Enterprise-grade OAuth 2.0 Provider facilitating PKCE challenge generation, state/nonce security audits, JWT/OIDC parsing, and URL binding.
 */

import crypto from "crypto";
import { GoogleScope, GoogleTokens, GoogleUserProfile } from "./google-types";

export interface PKCEPair {
  codeVerifier: string;
  codeChallenge: string;
}

export class GoogleOAuthProvider {
  private static readonly AUTHORIZATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
  private static readonly TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

  /**
   * Generates a cryptographically secure random string of specified byte length.
   */
  public static generateSecureString(bytesLength: number = 32): string {
    return crypto.randomBytes(bytesLength).toString("hex");
  }

  /**
   * Helper to Base64URL encode buffer.
   */
  private static base64UrlEncode(buffer: Buffer): string {
    return buffer
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  }

  /**
   * Generates a Proof Key for Code Exchange (PKCE) challenge.
   * Compiles code_verifier and code_challenge (S256 hashing format).
   */
  public static generatePKCE(): PKCEPair {
    // Generate code verifier (between 43 and 128 characters)
    const codeVerifier = crypto.randomBytes(32).toString("hex");
    
    // Hash using SHA-256
    const hash = crypto.createHash("sha256").update(codeVerifier).digest();
    const codeChallenge = this.base64UrlEncode(hash);

    return { codeVerifier, codeChallenge };
  }

  /**
   * Build complete space-separated scopes sequence.
   */
  public static buildScopes(customScopes: string[] = []): string {
    const required = [
      GoogleScope.OPENID,
      GoogleScope.PROFILE,
      GoogleScope.EMAIL
    ];
    const unique = Array.from(new Set([...required, ...customScopes]));
    return unique.join(" ");
  }

  /**
   * Generates standard Google OAuth 2.0 Redirect URI for user approval.
   */
  public static buildAuthUrl(options: {
    clientId: string;
    redirectUri: string;
    state: string;
    nonce: string;
    codeChallenge: string;
    scopes?: string[];
  }): string {
    const params = new URLSearchParams({
      client_id: options.clientId,
      redirect_uri: options.redirectUri,
      response_type: "code",
      scope: this.buildScopes(options.scopes),
      state: options.state,
      nonce: options.nonce,
      code_challenge: options.codeChallenge,
      code_challenge_method: "S256",
      access_type: "offline", // Essential to get Refresh Tokens
      prompt: "consent", // Guarantees Google always yields the Refresh Token
    });

    return `${this.AUTHORIZATION_ENDPOINT}?${params.toString()}`;
  }

  /**
   * Timing-safe state comparison to prevent CSRF side-channel exploits.
   */
  public static validateState(incoming: string, expected: string): boolean {
    if (!incoming || !expected) return false;
    try {
      const incomingBuf = Buffer.from(incoming, "utf8");
      const expectedBuf = Buffer.from(expected, "utf8");
      if (incomingBuf.length !== expectedBuf.length) return false;
      return crypto.timingSafeEqual(incomingBuf, expectedBuf);
    } catch {
      return false;
    }
  }

  /**
   * Validates structure of redirect URL.
   */
  public static validateRedirectUri(uri: string): boolean {
    try {
      const url = new URL(uri);
      // Ensure redirect URI is served under our safe paths
      return url.pathname === "/api/connectors/google/callback";
    } catch {
      return false;
    }
  }

  /**
   * Swaps authorization code for access and refresh tokens.
   */
  public static async exchangeCodeForTokens(params: {
    clientId: string;
    clientSecret: string;
    code: string;
    codeVerifier: string;
    redirectUri: string;
  }): Promise<GoogleTokens> {
    const body = new URLSearchParams({
      client_id: params.clientId,
      client_secret: params.clientSecret,
      code: params.code,
      code_verifier: params.codeVerifier,
      grant_type: "authorization_code",
      redirect_uri: params.redirectUri,
    });

    const response = await fetch(this.TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google token exchange exchange failure (${response.status}): ${errorText}`);
    }

    const payload = await response.json();
    return {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token || undefined,
      expiresAt: Date.now() + Number(payload.expires_in || 3600) * 1000,
      idToken: payload.id_token || undefined,
      scope: payload.scope || undefined,
      tokenType: payload.token_type || undefined,
    };
  }

  /**
   * Decodes OIDC JWT ID token safely without full external token-verification libraries.
   * Performs JSON parsing on base64 url-safe segments.
   */
  public static decodeIDToken(idToken: string): any {
    try {
      const parts = idToken.split(".");
      if (parts.length !== 3) {
        throw new Error("Invalid JWT token format");
      }
      const payloadSegment = parts[1];
      const decodedBuffer = Buffer.from(payloadSegment, "base64");
      return JSON.parse(decodedBuffer.toString("utf8"));
    } catch (e: any) {
      console.error("[GOOGLE_OAUTH_PROVIDER] ID Token OIDC decode failure:", e);
      return null;
    }
  }
}
