/**
 * @file cluster-manager.ts
 * @description Enterprise Cluster Manager for EAOS v2.
 * Administers cluster node memberships, active-active and active-passive topologies, node roles, and distributed leader elections.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on cluster node lifecycle, leader heartbeat detection, and active cluster topologies.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type NodeRole = 'LEADER' | 'FOLLOWER' | 'CANDIDATE' | 'REPLICA' | 'WITNESS';
export type TopologyMode = 'ACTIVE_ACTIVE' | 'ACTIVE_PASSIVE';

export interface ClusterNode {
  id: string;
  regionId: string;
  host: string;
  role: NodeRole;
  active: boolean;
  lastHeartbeat: Date;
}

export class ClusterManager {
  private static instance: ClusterManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private nodes: Map<string, ClusterNode> = new Map();
  private topologyMode: TopologyMode = 'ACTIVE_ACTIVE';
  private currentLeaderId: string | null = 'node-us-central1-01';

  private constructor() {
    this.seedDefaultNodes();
  }

  public static getInstance(): ClusterManager {
    if (!ClusterManager.instance) {
      ClusterManager.instance = new ClusterManager();
    }
    return ClusterManager.instance;
  }

  private seedDefaultNodes(): void {
    const defaults: ClusterNode[] = [
      { id: 'node-us-central1-01', regionId: 'us-central1', host: '10.128.0.10', role: 'LEADER', active: true, lastHeartbeat: new Date() },
      { id: 'node-europe-west1-01', regionId: 'europe-west1', host: '10.132.0.10', role: 'FOLLOWER', active: true, lastHeartbeat: new Date() },
      { id: 'node-asia-southeast1-01', regionId: 'asia-southeast1', host: '10.148.0.10', role: 'FOLLOWER', active: true, lastHeartbeat: new Date() }
    ];

    for (const node of defaults) {
      this.nodes.set(node.id, node);
    }
  }

  /**
   * Registers a new node into the cluster topology.
   */
  public async registerNode(node: ClusterNode): Promise<ClusterNode> {
    this.nodes.set(node.id, node);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cluster.node.joined',
        source: 'cluster-manager',
        payload: { nodeId: node.id, regionId: node.regionId, role: node.role }
      })
    );

    return node;
  }

  /**
   * Removes or marks a node as left/inactive in the cluster.
   */
  public async removeNode(nodeId: string): Promise<boolean> {
    const node = this.nodes.get(nodeId);
    if (!node) return false;

    node.active = false;
    this.nodes.set(nodeId, node);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cluster.node.left',
        source: 'cluster-manager',
        payload: { nodeId, regionId: node.regionId }
      })
    );

    return true;
  }

  /**
   * Conducts a leader election across cluster members.
   */
  public async electLeader(newLeaderId: string): Promise<ClusterNode | null> {
    const targetNode = this.nodes.get(newLeaderId);
    if (!targetNode || !targetNode.active) return null;

    const previousLeaderId = this.currentLeaderId;

    // Reset current leader to follower
    if (previousLeaderId) {
      const prevLeader = this.nodes.get(previousLeaderId);
      if (prevLeader) {
        prevLeader.role = 'FOLLOWER';
        this.nodes.set(previousLeaderId, prevLeader);
      }
    }

    targetNode.role = 'LEADER';
    this.currentLeaderId = targetNode.id;
    this.nodes.set(targetNode.id, targetNode);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cluster.leader.changed',
        source: 'cluster-manager',
        payload: { previousLeaderId, newLeaderId: targetNode.id, regionId: targetNode.regionId }
      })
    );

    return targetNode;
  }

  public getLeader(): ClusterNode | null {
    return this.currentLeaderId ? this.nodes.get(this.currentLeaderId) || null : null;
  }

  public listNodes(): ClusterNode[] {
    return Array.from(this.nodes.values());
  }

  public getTopologyMode(): TopologyMode {
    return this.topologyMode;
  }
}
