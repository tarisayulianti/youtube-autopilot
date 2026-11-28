/**
 * @file channel-provider-service.ts
 * @description Service layer managing channel-to-provider bindings, isolation, health checks, & secret redaction.
 */

import { channelDb } from "./channel-db";
import { providerRegistry } from "./provider-registry";
import {
  ChannelProviderBindingRecord,
  ChannelProviderHealth,
  redactProviderConfig
} from "./channel-provider";

export class ChannelProviderService {
  /**
   * Helper to ensure channel exists and belongs to the specified workspaceId.
   */
  private validateOwnership(workspaceId: string, channelId: string): void {
    const channel = channelDb.channels.get(channelId);
    if (!channel) {
      throw new Error(`Channel '${channelId}' not found`);
    }
    if (channel.workspaceId !== workspaceId) {
      throw new Error("Cross-workspace access denied");
    }
  }

  /**
   * List all provider bindings for a channel (with secrets redacted).
   */
  public getBindingsForChannel(workspaceId: string, channelId: string): ChannelProviderBindingRecord[] {
    this.validateOwnership(workspaceId, channelId);

    const results: ChannelProviderBindingRecord[] = [];
    for (const binding of channelDb.providerBindings.values()) {
      if (binding.channelId === channelId && binding.workspaceId === workspaceId) {
        results.push({
          ...binding,
          config: redactProviderConfig(binding.config)
        });
      }
    }
    return results;
  }

  /**
   * Get specific provider binding for a channel (with secrets redacted).
   */
  public getBinding(workspaceId: string, channelId: string, providerId: string): ChannelProviderBindingRecord | undefined {
    this.validateOwnership(workspaceId, channelId);
    const bindingId = `bind_${channelId}_${providerId.toLowerCase()}`;
    const binding = channelDb.providerBindings.get(bindingId);
    if (!binding || binding.workspaceId !== workspaceId) return undefined;

    return {
      ...binding,
      config: redactProviderConfig(binding.config)
    };
  }

  /**
   * Bind or update a provider for a channel.
   */
  public async bindProviderToChannel(
    workspaceId: string,
    channelId: string,
    providerId: string,
    config: Record<string, any>,
    status: "ACTIVE" | "INACTIVE" | "PENDING_AUTH" | "ERROR" = "ACTIVE"
  ): Promise<ChannelProviderBindingRecord> {
    this.validateOwnership(workspaceId, channelId);

    const provider = providerRegistry.getProvider(providerId);
    if (!provider) {
      throw new Error(`Unknown provider '${providerId}'`);
    }

    const validation = provider.validateConfig(config);
    if (!validation.valid) {
      throw new Error(`Invalid provider configuration: ${validation.errors?.join(", ")}`);
    }

    const accountIdentity = await provider.resolveAccountIdentity(config);
    const health = await provider.checkHealth(config);

    const bindingId = `bind_${channelId}_${provider.providerId}`;
    const existing = channelDb.providerBindings.get(bindingId);

    const record: ChannelProviderBindingRecord = {
      bindingId,
      workspaceId,
      channelId,
      providerId: provider.providerId,
      status,
      accountIdentity,
      config: { ...(existing?.config || {}), ...config },
      health,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    channelDb.providerBindings.set(bindingId, record);
    channelDb.saveToDisk();

    return {
      ...record,
      config: redactProviderConfig(record.config)
    };
  }

  /**
   * Check and update health status of a provider binding.
   */
  public async checkBindingHealth(
    workspaceId: string,
    channelId: string,
    providerId: string
  ): Promise<ChannelProviderHealth> {
    this.validateOwnership(workspaceId, channelId);

    const bindingId = `bind_${channelId}_${providerId.toLowerCase()}`;
    const binding = channelDb.providerBindings.get(bindingId);
    if (!binding || binding.workspaceId !== workspaceId) {
      throw new Error(`Provider binding for '${providerId}' not found on channel '${channelId}'`);
    }

    const provider = providerRegistry.getProvider(providerId);
    if (!provider) {
      throw new Error(`Unknown provider '${providerId}'`);
    }

    const health = await provider.checkHealth(binding.config);
    binding.health = health;
    binding.updatedAt = new Date().toISOString();

    channelDb.providerBindings.set(bindingId, binding);
    channelDb.saveToDisk();

    return health;
  }

  /**
   * Unbind / remove a provider from a channel.
   */
  public removeProviderBinding(workspaceId: string, channelId: string, providerId: string): boolean {
    this.validateOwnership(workspaceId, channelId);

    const bindingId = `bind_${channelId}_${providerId.toLowerCase()}`;
    const binding = channelDb.providerBindings.get(bindingId);
    if (!binding || binding.workspaceId !== workspaceId) {
      return false;
    }

    const deleted = channelDb.providerBindings.delete(bindingId);
    if (deleted) {
      channelDb.saveToDisk();
    }
    return deleted;
  }
}

export const channelProviderService = new ChannelProviderService();
