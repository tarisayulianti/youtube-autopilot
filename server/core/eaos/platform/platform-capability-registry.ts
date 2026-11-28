/**
 * @file platform-capability-registry.ts
 * @description Enterprise Platform Capability Registry for EAOS v2.
 * Validates, registers, and catalogues capabilities supported by all major subsystems (Workflow, Storage, AI, etc.).
 *
 * @architecture Platform Governance Architecture
 * @cohesion High - Strictly maps subsystem classifications to available service capabilities.
 */

export interface SystemCapability {
  name: string;
  category: 'CORE' | 'COGNITIVE' | 'AGENT' | 'DISTRIBUTED' | 'INFRASTRUCTURE';
  providingServiceId: string;
  isAvailable: boolean;
  slaResponseTimeMs: number;
}

export class PlatformCapabilityRegistry {
  private static instance: PlatformCapabilityRegistry;
  private capabilities: Map<string, SystemCapability> = new Map();

  private constructor() {
    this.seedDefaultCapabilities();
  }

  public static getInstance(): PlatformCapabilityRegistry {
    if (!PlatformCapabilityRegistry.instance) {
      PlatformCapabilityRegistry.instance = new PlatformCapabilityRegistry();
    }
    return PlatformCapabilityRegistry.instance;
  }

  private seedDefaultCapabilities(): void {
    const defaults: SystemCapability[] = [
      { name: 'Workflow', category: 'CORE', providingServiceId: 'workflow-engine', isAvailable: true, slaResponseTimeMs: 150 },
      { name: 'Memory', category: 'COGNITIVE', providingServiceId: 'cognitive-memory', isAvailable: true, slaResponseTimeMs: 50 },
      { name: 'Knowledge', category: 'COGNITIVE', providingServiceId: 'knowledge-graph', isAvailable: true, slaResponseTimeMs: 80 },
      { name: 'Storage', category: 'INFRASTRUCTURE', providingServiceId: 'storage-topology-manager', isAvailable: true, slaResponseTimeMs: 30 },
      { name: 'Cluster', category: 'DISTRIBUTED', providingServiceId: 'distributed-event-manager', isAvailable: true, slaResponseTimeMs: 20 },
      { name: 'Recovery', category: 'DISTRIBUTED', providingServiceId: 'disaster-recovery-manager', isAvailable: true, slaResponseTimeMs: 500 },
      { name: 'Reasoning', category: 'COGNITIVE', providingServiceId: 'reasoning-engine', isAvailable: true, slaResponseTimeMs: 250 },
      { name: 'Recommendation', category: 'COGNITIVE', providingServiceId: 'recommendation-engine', isAvailable: true, slaResponseTimeMs: 300 }
    ];

    for (const cap of defaults) {
      this.capabilities.set(cap.name.toLowerCase(), cap);
    }
  }

  /**
   * Dynamically registers a capability to the platform catalogue.
   */
  public registerCapability(capability: SystemCapability): void {
    this.capabilities.set(capability.name.toLowerCase(), capability);
  }

  /**
   * Sets the operational availability status of a platform capability.
   */
  public setAvailability(name: string, isAvailable: boolean): boolean {
    const cap = this.capabilities.get(name.toLowerCase());
    if (!cap) return false;

    cap.isAvailable = isAvailable;
    this.capabilities.set(name.toLowerCase(), cap);
    return true;
  }

  /**
   * Resolves capability info.
   */
  public getCapability(name: string): SystemCapability | null {
    return this.capabilities.get(name.toLowerCase()) || null;
  }

  /**
   * Lists all capabilities.
   */
  public listAllCapabilities(): SystemCapability[] {
    return Array.from(this.capabilities.values());
  }
}
