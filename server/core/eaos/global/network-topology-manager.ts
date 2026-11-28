/**
 * @file network-topology-manager.ts
 * @description Enterprise Network Topology Manager for EAOS v2.
 * Maintains regional graphs, cluster graphs, replication mesh topologies, link weightings, and active failover network routes.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on inter-region graph topology, connection link weights, and graph path resolution.
 */

export interface NetworkEdge {
  fromRegion: string;
  toRegion: string;
  weight: number;
  encrypted: boolean;
  active: boolean;
}

export class NetworkTopologyManager {
  private static instance: NetworkTopologyManager;
  private edges: Map<string, NetworkEdge> = new Map();

  private constructor() {
    this.seedDefaultTopology();
  }

  public static getInstance(): NetworkTopologyManager {
    if (!NetworkTopologyManager.instance) {
      NetworkTopologyManager.instance = new NetworkTopologyManager();
    }
    return NetworkTopologyManager.instance;
  }

  private seedDefaultTopology(): void {
    const defaults: NetworkEdge[] = [
      { fromRegion: 'us-central1', toRegion: 'europe-west1', weight: 80, encrypted: true, active: true },
      { fromRegion: 'us-central1', toRegion: 'asia-southeast1', weight: 170, encrypted: true, active: true },
      { fromRegion: 'europe-west1', toRegion: 'asia-southeast1', weight: 140, encrypted: true, active: true }
    ];

    for (const edge of defaults) {
      const key = `${edge.fromRegion}:${edge.toRegion}`;
      this.edges.set(key, edge);
    }
  }

  /**
   * Defines or updates a network link edge in the global mesh.
   */
  public addEdge(edge: NetworkEdge): NetworkEdge {
    const key = `${edge.fromRegion}:${edge.toRegion}`;
    this.edges.set(key, edge);
    return edge;
  }

  public getEdge(fromRegion: string, toRegion: string): NetworkEdge | null {
    const key = `${fromRegion}:${toRegion}`;
    return this.edges.get(key) || null;
  }

  public listEdges(): NetworkEdge[] {
    return Array.from(this.edges.values());
  }
}
