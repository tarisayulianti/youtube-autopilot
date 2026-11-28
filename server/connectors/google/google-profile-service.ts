/**
 * @file google-profile-service.ts
 * @description Enterprise service for parsing, fetching, and normalising Google identity profiles.
 */

import { GoogleUserProfile } from "./google-types";

export class GoogleProfileService {
  private static readonly USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo";

  /**
   * Fetches Google identity profile using OAuth 2.0 Access Token.
   */
  public static async fetchProfile(accessToken: string): Promise<GoogleUserProfile> {
    const response = await fetch(this.USERINFO_ENDPOINT, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google UserInfo fetch failed (${response.status}): ${errText}`);
    }

    const data = await response.json();

    return {
      id: data.sub || "",
      email: data.email || "",
      name: data.name || "Google Workspace User",
      avatar: data.picture || undefined,
      verifiedEmail: data.email_verified === true || String(data.email_verified) === "true",
      locale: data.locale || "en",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      hd: data.hd || undefined, // Google Workspace Hosted Domain (e.g. corp.google.com)
    };
  }

  /**
   * Optional local parser mapping OIDC ID Token payload parts into a standard profile representation.
   */
  public static extractProfileFromIDToken(idTokenPayload: any): GoogleUserProfile {
    if (!idTokenPayload) {
      throw new Error("Cannot extract profile: ID Token payload is null or undefined");
    }
    return {
      id: idTokenPayload.sub || "",
      email: idTokenPayload.email || "",
      name: idTokenPayload.name || "OIDC Authorized User",
      avatar: idTokenPayload.picture || undefined,
      verifiedEmail: idTokenPayload.email_verified === true || String(idTokenPayload.email_verified) === "true",
      locale: idTokenPayload.locale || "en",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      hd: idTokenPayload.hd || undefined,
    };
  }
}
