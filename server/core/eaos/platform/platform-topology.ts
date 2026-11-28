/**
 * @file platform-topology.ts
 * @description Dynamic Platform Topology for EAOS v2.
 * Generates an active graph representation of all registered system entities,
 * mapping structural relationships between Kernel, Company Brain, Service Mesh, Storage layers, and clusters.
 *
 * @architecture Platform Governance Architecture
 * @cohesion High - Strictly maps logical nodes, layers, and connectivity.
 */

export interface TopologyNode {
  id: string;
  label: string;
  type: 'KERNEL' | 'BRAIN' | 'RUNTIME' | 'WORKER' | 'CLUSTER' | 'STORAGE' | 'SERVICE_MESH' | 'AGENT' | 'DATABASE' | 'DISTRIBUTED';
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

export interface TopologyEdge {
  source: string;
  target: string;
  relation: string;
}

export interface SystemTopology {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
}

export class PlatformTopology {
  private static instance: PlatformTopology;
  private nodes: Map<string, TopologyNode> = new Map();
  private edges: TopologyEdge[] = [];

  private constructor() {
    this.seedDefaultTopology();
  }

  public static getInstance(): PlatformTopology {
    if (!PlatformTopology.instance) {
      PlatformTopology.instance = new PlatformTopology();
    }
    return PlatformTopology.instance;
  }

  private seedDefaultTopology(): void {
    // Structural Nodes
    this.addNode({ id: 'kernel', label: 'CompanyBrainKernel', type: 'KERNEL', status: 'ONLINE' });
    this.addNode({ id: 'brain', label: 'CompanyBrain', type: 'BRAIN', status: 'ONLINE' });
    this.addNode({ id: 'service-mesh', label: 'Service Mesh control-plane', type: 'SERVICE_MESH', status: 'ONLINE' });
    this.addNode({ id: 'distributed-cluster', label: 'Distributed Clustering', type: 'CLUSTER', status: 'ONLINE' });
    this.addNode({ id: 'storage-topo', label: 'Storage Topology Routing', type: 'STORAGE', status: 'ONLINE' });
    this.addNode({ id: 'runtime', label: 'Node.js Cluster Core Container', type: 'RUNTIME', status: 'ONLINE' });
    
    // Connected edges mapping
    this.addEdge('kernel', 'brain', 'bootstraps');
    this.addEdge('kernel', 'service-mesh', 'registers_mesh_providers');
    this.addEdge('brain', 'distributed-cluster', 'synchronizes');
    this.addEdge('distributed-cluster', 'storage-topo', 'replicates_data');
    this.addEdge('service-mesh', 'runtime', 'manages_routes_on');
  }

  public addNode(node: TopologyNode): void {
    this.nodes.set(node.id, node);
  }

  public addEdge(source: string, target: string, relation: string): void {
    this.edges.push({ source, target, relation });
  }

  /**
   * Sets node status.
   */
  public setNodeStatus(id: string, status: TopologyNode['status']): boolean {
    const node = this.nodes.get(id);
    if (!node) return false;

    node.status = status;
    this.nodes.set(id, node);
    return true;
  }

  /**
   * Generates a structural graph representing system relationships.
   */
  public getTopology(): SystemTopology {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: [...this.edges]
    };
  }
}
