/**
 * @file distributed-event-manager.ts
 * @description Enterprise Distributed Event Manager for EAOS v2.
 * Manages cluster node discovery, registration, heartbeat loops, health metrics, and synchronized event broadcast.
 * Emits cluster telemetry events upon node status transitions.
 *
 * @architecture Distributed Event Cluster Architecture
 * @cohesion High - Strictly focuses on node and clustering management, directed routing, and broadcast event sync.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ClusterNode {
  id: string;
  name: string;
  address: string;
  status: 'ACTIVE' | 'HEARTBEAT_MISSING' | 'FAILED';
  role: 'LEADER' | 'FOLLOWER' | 'CANDIDATE';
  lastHeartbeat: Date;
  joinedAt: Date;
  healthScore: number; // 0.0 to 1.0 representation
}

export class DistributedEventManager {
  private static instance: DistributedEventManager;
  private nodes: Map<string, ClusterNode> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private localNodeId = `node_${Math.random().toString(36).substring(2, 11)}`;

  private constructor() {
    // Self-register the local hosting node of the cluster
    this.registerNode({
      id: this.localNodeId,
      name: `LocalNode-${this.localNodeId}`,
      address: '127.0.0.1:3000',
      role: 'FOLLOWER'
    });
    this.startHeartbeatMonitor();
  }

  public static getInstance(): DistributedEventManager {
    if (!DistributedEventManager.instance) {
      DistributedEventManager.instance = new DistributedEventManager();
    }
    return DistributedEventManager.instance;
  }

  public getLocalNodeId(): string {
    return this.localNodeId;
  }

  /**
   * Registers a discovered node into the cluster topology.
   */
  public async registerNode(nodeParams: {
    id: string;
    name: string;
    address: string;
    role: 'LEADER' | 'FOLLOWER' | 'CANDIDATE';
  }): Promise<ClusterNode> {
    const node: ClusterNode = {
      id: nodeParams.id,
      name: nodeParams.name,
      address: nodeParams.address,
      status: 'ACTIVE',
      role: nodeParams.role,
      lastHeartbeat: new Date(),
      joinedAt: new Date(),
      healthScore: 1.0
    };

    this.nodes.set(node.id, node);

    // Emit node joined event if not local self-registration
    if (node.id !== this.localNodeId) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'cluster.node.joined',
          source: 'distributed-event-manager',
          payload: { nodeId: node.id, address: node.address, role: node.role }
        })
      );
    }

    return node;
  }

  /**
   * Receives incoming node heartbeat to refresh status and metrics.
   */
  public async receiveHeartbeat(nodeId: string, healthScore = 1.0): Promise<void> {
    const node = this.nodes.get(nodeId);
    if (!node) return;

    const previouslyFailed = node.status === 'FAILED';
    node.lastHeartbeat = new Date();
    node.healthScore = healthScore;

    if (node.status !== 'ACTIVE') {
      node.status = 'ACTIVE';
      if (previouslyFailed) {
        // Publish recovered event
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'cluster.node.recovered',
            source: 'distributed-event-manager',
            payload: { nodeId: node.id, status: 'ACTIVE', healthScore }
          })
        );
      }
    }
  }

  /**
   * Periodically scans cluster memberships to prune dead nodes.
   */
  private startHeartbeatMonitor(): void {
    if (this.heartbeatInterval) return;

    this.heartbeatInterval = setInterval(async () => {
      const now = Date.now();
      for (const node of this.nodes.values()) {
        if (node.id === this.localNodeId) continue; // Skip local self check

        const ageMs = now - node.lastHeartbeat.getTime();
        if (ageMs > 30000 && node.status !== 'FAILED') {
          node.status = 'FAILED';
          node.healthScore = 0.0;

          await this.eventDispatcher.publish(
            createEnterpriseEvent({
              type: 'cluster.node.failed',
              source: 'distributed-event-manager',
              payload: { nodeId: node.id, reason: 'HEARTBEAT_TIMEOUT_30S' }
            })
          );
        } else if (ageMs > 15000 && node.status === 'ACTIVE') {
          node.status = 'HEARTBEAT_MISSING';
        }
      }
    }, 5000);
  }

  /**
   * Broadcasts a message to all cluster members asynchronously.
   */
  public async broadcast(type: string, payload: any): Promise<void> {
    const activeNodes = this.getNodesByStatus('ACTIVE');
    
    // Simulate event sync with cluster members
    for (const node of activeNodes) {
      if (node.id === this.localNodeId) continue;
      // In a real environment, this delegates to an HTTP, WebSocket or gRPC transport router.
      // We route it here for standard event contract auditing.
    }

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cache.synced', // Event synchronization confirmation
        source: 'distributed-event-manager',
        payload: { broadcastType: type, syncedNodesCount: activeNodes.length }
      })
    );
  }

  /**
   * Dispatches a directed message to a specific host node with retry policies.
   */
  public async sendDirectedMessage(targetNodeId: string, type: string, payload: any, retryLimit = 3): Promise<boolean> {
    const node = this.nodes.get(targetNodeId);
    if (!node || node.status === 'FAILED') {
      return false;
    }

    let success = false;
    let attempt = 0;

    while (attempt < retryLimit && !success) {
      attempt++;
      try {
        // Directed endpoint simulation
        success = true; 
      } catch (err) {
        console.warn(`[DistributedEventManager] Message dispatch to ${targetNodeId} failed (attempt ${attempt}):`, err);
      }
    }

    return success;
  }

  /**
   * Gracefully removes a node from the cluster state topology.
   */
  public async removeNode(nodeId: string): Promise<void> {
    const node = this.nodes.get(nodeId);
    if (!node) return;

    this.nodes.delete(nodeId);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cluster.node.left',
        source: 'distributed-event-manager',
        payload: { nodeId, gracePeriodReached: true }
      })
    );
  }

  /**
   * Helper selectors for cluster analysis
   */
  public listNodes(): ClusterNode[] {
    return Array.from(this.nodes.values());
  }

  public getNodesByStatus(status: ClusterNode['status']): ClusterNode[] {
    return this.listNodes().filter(n => n.status === status);
  }

  /**
   * Tears down any running heartbeat checks.
   */
  public shutdown(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }
}
