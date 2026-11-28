/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Passwordless Authentication Subsystem (WebAuthn / FIDO2 Hardware Keys, Passkeys)
 */

import crypto from 'crypto';
import { getDB, saveDB } from '../../db';
import { identityDb } from './identity-db';

export interface WebAuthnCredential {
  id: string; // credentialId
  userId: string;
  tenantId: string;
  publicKey: string; // hex/base64 encoded public key
  counter: number;
  createdAt: string;
}

export interface WebAuthnChallenge {
  challenge: string;
  userId: string;
  tenantId: string;
  expiresAt: string;
  used: boolean;
}

export class IdentityPasswordlessEngine {
  
  // --- Challenge Generation (with secure TTL & Replay Protection) ---

  public generatePasskeyChallenge(userId: string, tenantId = 'tenant-enterprise-001'): { challenge: string; rpId: string; user: { id: string; name: string } } {
    const user = identityDb.getUser(userId);
    const userName = user ? user.fullName : 'Alexander Vance';

    // Generates cryptographically secure challenge string
    const challengeBytes = crypto.randomBytes(32);
    const challenge = challengeBytes.toString('base64url');

    const db = getDB();
    if (!db.webauthnChallenges) db.webauthnChallenges = [];

    const newChallenge: WebAuthnChallenge = {
      challenge,
      userId,
      tenantId,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 minutes TTL
      used: false
    };

    db.webauthnChallenges.push(newChallenge);
    saveDB(db);

    identityDb.logAudit(
      tenantId,
      userId,
      'WEBAUTHN_CHALLENGE_GENERATE',
      'ALLOW',
      0,
      `WebAuthn challenge generated for ${userName}`
    );

    return {
      challenge,
      rpId: 'autonomousceo.ai',
      user: {
        id: userId,
        name: userName
      }
    };
  }

  // --- Registration Ceremony (Verify and save public key credential) ---

  public verifyRegistration(
    tenantId: string,
    userId: string,
    challenge: string,
    credentialId: string,
    publicKey: string, // hex or base64 representation
    origin = 'https://autonomousceo.ai'
  ): { success: boolean; credential?: WebAuthnCredential; error?: string } {
    const db = getDB();
    if (!db.webauthnChallenges) db.webauthnChallenges = [];

    // Find and validate challenge (Replay Protection & TTL)
    const activeChalIdx = db.webauthnChallenges.findIndex(
      (c) => c.challenge === challenge && c.userId === userId && c.tenantId === tenantId && !c.used
    );

    if (activeChalIdx === -1) {
      identityDb.logAudit(
        tenantId,
        userId,
        'WEBAUTHN_REGISTRATION_FAILED',
        'DENY',
        60,
        `Registration ceremony failed: Invalid or used challenge`
      );
      return { success: false, error: 'Invalid or expired WebAuthn challenge' };
    }

    const activeChal = db.webauthnChallenges[activeChalIdx];
    if (new Date() > new Date(activeChal.expiresAt)) {
      activeChal.used = true;
      db.webauthnChallenges[activeChalIdx] = activeChal;
      saveDB(db);
      return { success: false, error: 'Challenge has expired' };
    }

    // Mark challenge as used (Replay Protection)
    activeChal.used = true;
    db.webauthnChallenges[activeChalIdx] = activeChal;

    // Validate origin / RP (Domain Validation)
    if (!origin.includes('autonomousceo.ai') && !origin.includes('localhost') && !origin.includes('3000')) {
      saveDB(db);
      return { success: false, error: 'RP Origin validation failed' };
    }

    // SECURITY (W5, butir 9): this server has no real WebAuthn attestation
    // verification — no verification library, no attestationObject /
    // clientDataJSON parsing, no COSE public-key parsing, and no check that
    // the submitted public key actually belongs to an authenticator. The
    // previous code stored ANY submitted publicKey string as a real
    // credential and flipped the user to hardware-key MFA, so a mock string
    // was presented as a verified FIDO2 credential. Until real attestation
    // verification is implemented, registration is refused honestly instead
    // of storing unverified material as a real credential. Nothing is
    // stored and the user's MFA state is left untouched.
    identityDb.logAudit(
      tenantId,
      userId,
      'WEBAUTHN_REGISTRATION_FAILED',
      'DENY',
      60,
      `Registration ceremony failed: WebAuthn attestation cannot be verified on this server (no attestation verification implemented); credential not stored`
    );
    saveDB(db);
    return { success: false, error: 'WebAuthn attestation cannot be verified on this server: no attestation verification is implemented. Registration rejected — unverified credentials are not stored as real credentials.' };
  }

  // --- Assertion Ceremony (Authentication ceremony) ---

  public verifyAssertion(
    tenantId: string,
    userId: string,
    challenge: string,
    credentialId: string,
    signature: string, // signature verification payload
    clientDataJson: string,
    origin = 'https://autonomousceo.ai'
  ): { success: boolean; error?: string } {
    const db = getDB();
    if (!db.webauthnChallenges) db.webauthnChallenges = [];

    // Find and validate challenge (Replay Protection)
    const activeChalIdx = db.webauthnChallenges.findIndex(
      (c) => c.challenge === challenge && c.userId === userId && c.tenantId === tenantId && !c.used
    );

    if (activeChalIdx === -1) {
      identityDb.logAudit(
        tenantId,
        userId,
        'WEBAUTHN_ASSERTION_FAILED',
        'DENY',
        80,
        `Assertion ceremony failed: Invalid or expired challenge`
      );
      return { success: false, error: 'Invalid WebAuthn challenge' };
    }

    const activeChal = db.webauthnChallenges[activeChalIdx];
    activeChal.used = true;
    db.webauthnChallenges[activeChalIdx] = activeChal;

    // Fetch Credential (Workspace & User isolated lookup)
    const credentials = db.webauthnCredentials || [];
    const credIdx = credentials.findIndex((c) => c.id === credentialId && c.userId === userId && c.tenantId === tenantId);
    if (credIdx === -1) {
      saveDB(db);
      return { success: false, error: 'No credential matching specified ID' };
    }

    // SECURITY (W5, butir 9): this server has no real WebAuthn assertion
    // verification — no signature check against the stored public key, no
    // clientDataJSON / authenticatorData validation, no challenge binding
    // check on the signed payload. The previous code accepted ANY signature
    // longer than 5 characters as a valid cryptographic signature, bumped
    // the anti-replay counter, and recorded a successful login. Until real
    // signature verification is implemented, assertion is refused honestly.
    // The counter is NOT incremented and no login is recorded, so a
    // previously stored (including mock) credential can no longer be used
    // to authenticate.
    identityDb.logAudit(
      tenantId,
      userId,
      'WEBAUTHN_ASSERTION_FAILED',
      'DENY',
      80,
      `Assertion ceremony failed: WebAuthn signature cannot be verified on this server (no signature verification implemented)`
    );
    saveDB(db);
    return { success: false, error: 'WebAuthn assertion cannot be verified on this server: no signature verification against the stored public key is implemented. Verification rejected.' };
  }

  // --- Revocation and Management ---

  public revokeCredential(tenantId: string, userId: string, credentialId: string): boolean {
    const db = getDB();
    const credentials = db.webauthnCredentials || [];
    const len = credentials.length;

    db.webauthnCredentials = credentials.filter((c) => !(c.id === credentialId && c.userId === userId && c.tenantId === tenantId));
    
    if (db.webauthnCredentials.length !== len) {
      saveDB(db);

      // If no credentials left, disable hardware key MFA
      const user = identityDb.getUser(userId);
      if (user) {
        const remaining = db.webauthnCredentials.some((c) => c.userId === userId && c.tenantId === tenantId);
        if (!remaining) {
          user.mfaEnabled = false;
          user.mfaType = undefined;
          identityDb.saveUser(user);
        }
      }

      identityDb.logAudit(
        tenantId,
        userId,
        'WEBAUTHN_CREDENTIAL_REVOKED',
        'ALLOW',
        0,
        `WebAuthn Credential forcibly revoked: ${credentialId}`
      );
      return true;
    }

    return false;
  }

  public getCredentials(tenantId: string, userId?: string): WebAuthnCredential[] {
    const db = getDB();
    const list = db.webauthnCredentials || [];
    if (userId) {
      return list.filter((c) => c.tenantId === tenantId && c.userId === userId);
    }
    return list.filter((c) => c.tenantId === tenantId);
  }
}

export const identityPasswordlessEngine = new IdentityPasswordlessEngine();
