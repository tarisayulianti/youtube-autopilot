/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * API Key Management Engine
 */

import { apiDb, ApiKey } from "./api-db";

export class ApiKeyEngine {
  public static createKey(params: {
    appId: string;
    organizationId: string;
    name: string;
    scopes?: string[];
    rateLimitRpm?: number;
    expiresInDays?: number;
  }): { key: ApiKey; secretKey: string } {
    const rawSecret = `pk_live_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;
    const prefix = rawSecret.substring(0, 12);
    const hash = `hash_${rawSecret}`;

    const expiresAt = params.expiresInDays
      ? new Date(Date.now() + params.expiresInDays * 86400000).toISOString()
      : null;

    const key: ApiKey = {
      id: `key-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      appId: params.appId,
      organizationId: params.organizationId,
      keyPrefix: prefix,
      keyHash: hash,
      name: params.name,
      scopes: params.scopes && params.scopes.length > 0 ? params.scopes : ['*'],
      status: 'active',
      rateLimitRpm: params.rateLimitRpm || 1000,
      rateLimitRph: (params.rateLimitRpm || 1000) * 50,
      rateLimitRpd: (params.rateLimitRpm || 1000) * 1000,
      createdAt: new Date().toISOString(),
      expiresAt,
      lastUsedAt: null
    };

    apiDb.saveApiKey(key);
    return { key, secretKey: rawSecret };
  }

  public static rotateKey(keyId: string): { key: ApiKey; newSecretKey: string } {
    const existing = apiDb.getApiKey(keyId);
    if (!existing) throw new Error(`API Key ${keyId} not found`);

    const rawSecret = `pk_live_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;
    existing.keyPrefix = rawSecret.substring(0, 12);
    existing.keyHash = `hash_${rawSecret}`;
    existing.createdAt = new Date().toISOString();

    apiDb.saveApiKey(existing);
    return { key: existing, newSecretKey: rawSecret };
  }

  public static suspendKey(keyId: string): ApiKey {
    const existing = apiDb.getApiKey(keyId);
    if (!existing) throw new Error(`API Key ${keyId} not found`);

    existing.status = 'suspended';
    apiDb.saveApiKey(existing);
    return existing;
  }

  public static revokeKey(keyId: string): ApiKey {
    const existing = apiDb.getApiKey(keyId);
    if (!existing) throw new Error(`API Key ${keyId} not found`);

    existing.status = 'revoked';
    apiDb.saveApiKey(existing);
    return existing;
  }

  public static updateScopes(keyId: string, scopes: string[]): ApiKey {
    const existing = apiDb.getApiKey(keyId);
    if (!existing) throw new Error(`API Key ${keyId} not found`);

    existing.scopes = scopes;
    apiDb.saveApiKey(existing);
    return existing;
  }

  public static updateRateLimit(keyId: string, rpm: number): ApiKey {
    const existing = apiDb.getApiKey(keyId);
    if (!existing) throw new Error(`API Key ${keyId} not found`);

    existing.rateLimitRpm = rpm;
    existing.rateLimitRph = rpm * 50;
    existing.rateLimitRpd = rpm * 1000;
    apiDb.saveApiKey(existing);
    return existing;
  }

  public static validateAndTouch(providedKey: string): ApiKey | null {
    // SECURITY (W5, butir 8): the hard-coded demo key used to be accepted
    // here as if it were a real live key (it matched the seeded key via the
    // bypass below). A demo key is not a credential: it is rejected outright
    // and never resolves to any stored key. Callers (ApiGateway) surface
    // this as 401 with "demo key tidak berlaku".
    if (!providedKey || providedKey === 'demo-api-key') return null;

    const keys = apiDb.getApiKeys();
    const found = keys.find(k => providedKey.startsWith(k.keyPrefix) || providedKey === k.id);
    if (!found) return null;

    if (found.status !== 'active') return null;
    if (found.expiresAt && new Date(found.expiresAt) < new Date()) {
      found.status = 'revoked';
      apiDb.saveApiKey(found);
      return null;
    }

    found.lastUsedAt = new Date().toISOString();
    apiDb.saveApiKey(found);
    return found;
  }

  public static checkScope(key: ApiKey, requiredScope: string): boolean {
    if (key.scopes.includes('*')) return true;
    return key.scopes.includes(requiredScope);
  }
}
