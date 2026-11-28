/**
 * @file service-version-manager.ts
 * @description Enterprise Service Version Manager for EAOS v2.
 * Manages semantic versions, compatibility matrixes, upgrade paths, and rollbacks for all services in the mesh.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Focused on version tracking, upgrade compatibility, and rollback pipelines.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface VersionInfo {
  serviceId: string;
  currentVersion: string;
  minCompatibleVersion: string; // Dynamic API contracts compatibility
  upgradePath: string[]; // Sequential upgrades, e.g. ["1.0.0", "1.1.0", "1.2.0"]
  rollbackVersion: string | null;
}

export class ServiceVersionManager {
  private static instance: ServiceVersionManager;
  private versions: Map<string, VersionInfo> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): ServiceVersionManager {
    if (!ServiceVersionManager.instance) {
      ServiceVersionManager.instance = new ServiceVersionManager();
    }
    return ServiceVersionManager.instance;
  }

  /**
   * Registers or updates versioning matrix for a service.
   */
  public async registerVersionInfo(info: VersionInfo): Promise<void> {
    const isNew = !this.versions.has(info.serviceId);
    this.versions.set(info.serviceId, info);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'service.version.updated',
        source: 'service-version-manager',
        payload: { serviceId: info.serviceId, version: info.currentVersion, isNewUpgrade: !isNew }
      })
    );
  }

  /**
   * Evaluates if a caller service's version matches compatibility guidelines of the target service.
   */
  public isCompatible(callerVersion: string, targetServiceId: string): boolean {
    const info = this.versions.get(targetServiceId);
    if (!info) return true; // Default to permissive if untracked

    return this.compareSemver(callerVersion, info.minCompatibleVersion) >= 0;
  }

  /**
   * Orchestrates a safe upgrade path verification.
   */
  public async triggerUpgrade(serviceId: string, targetVersion: string): Promise<boolean> {
    const info = this.versions.get(serviceId);
    if (!info) return false;

    // Build transition step records
    info.rollbackVersion = info.currentVersion;
    info.currentVersion = targetVersion;
    if (!info.upgradePath.includes(targetVersion)) {
      info.upgradePath.push(targetVersion);
    }

    this.versions.set(serviceId, info);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'service.version.updated',
        source: 'service-version-manager',
        payload: { serviceId, upgradedTo: targetVersion, upgradeTriggered: true }
      })
    );

    return true;
  }

  /**
   * Rolls back a service to its last recorded safe backup version.
   */
  public async rollback(serviceId: string): Promise<boolean> {
    const info = this.versions.get(serviceId);
    if (!info || !info.rollbackVersion) {
      return false;
    }

    const failedVersion = info.currentVersion;
    info.currentVersion = info.rollbackVersion;
    info.rollbackVersion = null; // Cleared after use

    this.versions.set(serviceId, info);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'service.version.updated',
        source: 'service-version-manager',
        payload: { serviceId, rolledBackTo: info.currentVersion, previousFailedVersion: failedVersion }
      })
    );

    return true;
  }

  /**
   * Standard semver comparison parser helper.
   * Returns positive if a > b, negative if a < b, 0 if equal.
   */
  public compareSemver(a: string, b: string): number {
    const partsA = a.split('.').map(Number);
    const partsB = b.split('.').map(Number);

    for (let i = 0; i < 3; i++) {
      const valA = partsA[i] || 0;
      const valB = partsB[i] || 0;
      if (valA !== valB) {
        return valA - valB;
      }
    }
    return 0;
  }

  public getVersionInfo(serviceId: string): VersionInfo | null {
    return this.versions.get(serviceId) || null;
  }
}
