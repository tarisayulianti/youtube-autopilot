/**
 * @file google-token-store.ts
 * @description Production-grade cryptographic token store protecting credentials via AES-256-GCM.
 * Handles auto-refreshes, lifecycle validation, and revocation logic.
 */

import { SecretManager } from "../core/secret-manager";
import { GoogleTokens, EncryptedGoogleTokens } from "./google-types";

export class GoogleTokenStore {
  private secretManager: SecretManager;
  private static readonly REVOKE_ENDPOINT = "https://oauth2.googleapis.com/revoke";
  private static readonly TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

  constructor() {
    this.secretManager = new SecretManager();
  }

  /**
   * Cryptographically encrypts credentials via AES-256-GCM before filesystem serialization.
   */
  public encryptTokens(tokens: GoogleTokens): EncryptedGoogleTokens {
    try {
      return {
        accessToken: this.secretManager.encrypt(tokens.accessToken),
        refreshToken: tokens.refreshToken ? this.secretManager.encrypt(tokens.refreshToken) : undefined,
        expiresAt: tokens.expiresAt,
        idToken: tokens.idToken ? this.secretManager.encrypt(tokens.idToken) : undefined,
      };
    } catch (e: any) {
      throw new Error(`Token store encryption failure: ${e.message}`);
    }
  }

  /**
   * Decrypts safe credentials back to plain text inside authorized runtime execution context.
   */
  public decryptTokens(encrypted: EncryptedGoogleTokens): GoogleTokens {
    try {
      return {
        accessToken: this.secretManager.decrypt(encrypted.accessToken),
        refreshToken: encrypted.refreshToken ? this.secretManager.decrypt(encrypted.refreshToken) : undefined,
        expiresAt: encrypted.expiresAt,
        idToken: encrypted.idToken ? this.secretManager.decrypt(encrypted.idToken) : undefined,
      };
    } catch (e: any) {
      throw new Error(`Token store decryption failure: ${e.message}`);
    }
  }

  /**
   * Checks if an access token is expired or within a 5-minute safety threshold.
   */
  public isAccessTokenExpired(tokens: GoogleTokens): boolean {
    const SAFETY_MARGIN_MS = 5 * 60 * 1000; // 5 minute lookahead buffer
    return Date.now() + SAFETY_MARGIN_MS >= tokens.expiresAt;
  }

  /**
   * Rotates access tokens via Refresh Token credentials.
   */
  public async refreshAccessToken(params: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
  }): Promise<GoogleTokens> {
    const body = new URLSearchParams({
      client_id: params.clientId,
      client_secret: params.clientSecret,
      refresh_token: params.refreshToken,
      grant_type: "refresh_token",
    });

    const response = await fetch(GoogleTokenStore.TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let parsedError = errorText;
      try {
        const jsonErr = JSON.parse(errorText);
        if (jsonErr.error === "invalid_grant") {
          throw new Error(`Google OAuth token rotation failed (400): ${errorText}`);
        }
      } catch (err: any) {
        if (err.message && err.message.includes("Google OAuth token rotation failed")) {
          throw err;
        }
      }
      throw new Error(`Google OAuth token rotation failed (${response.status}): ${errorText}`);
    }

    const payload = await response.json();
    return {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token || params.refreshToken, // Default to same refresh token if Google does not issue a new one
      expiresAt: Date.now() + Number(payload.expires_in || 3600) * 1000,
      idToken: payload.id_token || undefined,
    };
  }

  /**
   * Performs active token revocation towards Google Accounts server during disconnection events.
   */
  public async revokeToken(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${GoogleTokenStore.REVOKE_ENDPOINT}?token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      return response.ok;
    } catch (e) {
      console.error("[GOOGLE_TOKEN_STORE] Token revocation endpoint network failure:", e);
      return false;
    }
  }
}
