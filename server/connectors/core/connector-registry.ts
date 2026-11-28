/**
 * @file connector-registry.ts
 * @description Centralized registry managing connector instances, lifecycle, dependency chains, and operational discovery.
 */

import { BaseConnector } from "./connector-base";
import { ConnectorHealth, Capability, ConnectionState } from "./connector-types";

export interface RegistryDiscoveryItem {
  connectorId: string;
  version: string;
  capabilities: Capability[];
  state: ConnectionState;
}

export class ConnectorRegistry {
  private static instance: ConnectorRegistry | null = null;
  private connectors = new Map<string, BaseConnector>();
  private dependencies = new Map<string, Set<string>>();

  private constructor() {}

  /**
   * Singleton accessor for global execution contexts.
   */
  public static getInstance(): ConnectorRegistry {
    if (!ConnectorRegistry.instance) {
      ConnectorRegistry.instance = new ConnectorRegistry();
    }
    return ConnectorRegistry.instance;
  }

  /**
   * Registers a connector instance, locking it to the active lifecycle container.
   */
  public register(connector: BaseConnector): void {
    const cid = connector.config.connectorId;
    if (this.connectors.has(cid)) {
      throw new Error(`A connector with ID "${cid}" is already registered.`);
    }
    this.connectors.set(cid, connector);
    if (!this.dependencies.has(cid)) {
      this.dependencies.set(cid, new Set<string>());
    }
  }

  /**
   * Safely deregisters and disposes of a running connector instance.
   */
  public async deregister(connectorId: string): Promise<void> {
    const connector = this.connectors.get(connectorId);
    if (connector) {
      await connector.dispose();
      this.connectors.delete(connectorId);
      this.dependencies.delete(connectorId);
      
      // Clean dependency graphs of deleted reference
      for (const [_, deps] of this.dependencies.entries()) {
        deps.delete(connectorId);
      }
    }
  }

  /**
   * Retrieves a single connector instance.
   */
  public get(connectorId: string): BaseConnector | undefined {
    return this.connectors.get(connectorId);
  }

  /**
   * Retrieves all currently registered connectors.
   */
  public getAll(): BaseConnector[] {
    return Array.from(this.connectors.values());
  }

  /**
   * Registers a direct system dependency between two connectors.
   */
  public registerDependency(connectorId: string, dependsOn: string): void {
    if (!this.connectors.has(connectorId)) {
      throw new Error(`Target connector "${connectorId}" must be registered first.`);
    }
    if (!this.dependencies.has(connectorId)) {
      this.dependencies.set(connectorId, new Set<string>());
    }
    this.dependencies.get(connectorId)!.add(dependsOn);
  }

  /**
   * Validates if there are cycles or unmet requirements in the dependency map.
   */
  public validateDependencyGraph(): boolean {
    const visited = new Set<string>();
    const recStack = new Set<string>();

    const hasCycle = (cid: string): boolean => {
      if (recStack.has(cid)) return true;
      if (visited.has(cid)) return false;

      visited.add(cid);
      recStack.add(cid);

      const deps = this.dependencies.get(cid);
      if (deps) {
        for (const dep of deps) {
          // If a dependent connector is missing from registry entirely
          if (!this.connectors.has(dep)) {
            throw new Error(`Missing dependency: Connector "${cid}" depends on unregistered connector "${dep}"`);
          }
          if (hasCycle(dep)) return true;
        }
      }

      recStack.delete(cid);
      return false;
    };

    for (const cid of this.connectors.keys()) {
      if (hasCycle(cid)) {
        throw new Error(`Circular dependency detected involving connector "${cid}"`);
      }
    }

    return true;
  }

  /**
   * Iterates through all active connectors to run their diagnostic routines.
   */
  public async checkAllHealth(): Promise<Record<string, ConnectorHealth>> {
    const reports: Record<string, ConnectorHealth> = {};
    for (const [cid, connector] of this.connectors.entries()) {
      try {
        reports[cid] = await connector.health();
      } catch (error: any) {
        reports[cid] = {
          status: "UNHEALTHY",
          lastCheckTime: new Date().toISOString(),
          message: `Health check execution failed: ${error.message}`,
          consecutiveFailures: 1,
          uptimePercent: 0.0,
        };
      }
    }
    return reports;
  }

  /**
   * Returns metadata and capability parameters for all registered connectors.
   */
  public getDiscovery(): RegistryDiscoveryItem[] {
    const list: RegistryDiscoveryItem[] = [];
    for (const connector of this.connectors.values()) {
      const stat = connector.status();
      list.push({
        connectorId: stat.connectorId,
        version: stat.version,
        capabilities: stat.capabilities,
        state: stat.state,
      });
    }
    return list;
  }

  /**
   * Retrieves the raw dependency tree structure.
   */
  public getDependencyGraph(): Record<string, string[]> {
    const graph: Record<string, string[]> = {};
    for (const [cid, deps] of this.dependencies.entries()) {
      graph[cid] = Array.from(deps);
    }
    return graph;
  }

  /**
   * Completely resets the registry and disposes of all connectors.
   */
  public async reset(): Promise<void> {
    const ids = Array.from(this.connectors.keys());
    for (const id of ids) {
      await this.deregister(id);
    }
    this.connectors.clear();
    this.dependencies.clear();
  }
}
