/**
 * @file graph-db.ts
 * @description In-memory data store for C8.0 Enterprise Knowledge Graph.
 */

export type NodeType =
  | "Goal"
  | "Mission"
  | "Objective"
  | "Task"
  | "Workflow"
  | "Execution"
  | "Optimization"
  | "Experiment"
  | "Knowledge"
  | "Decision"
  | "Strategy"
  | "Channel"
  | "Workspace"
  | "Organization"
  | "Agent"
  | "Business KPI"
  | "Video"
  | "Thumbnail"
  | "Title"
  | "Script"
  | "Voice"
  | "Render"
  | "Publisher"
  | "Analytics"
  | "Market"
  | "Competitor"
  | "Trend";

export type RelationshipType =
  | "USES"
  | "CREATES"
  | "DEPENDS_ON"
  | "EXECUTES"
  | "LEARNS_FROM"
  | "OPTIMIZES"
  | "GENERATES"
  | "PREDICTS"
  | "VALIDATES"
  | "OWNS"
  | "BELONGS_TO"
  | "PUBLISHED_TO"
  | "DERIVED_FROM"
  | "CAUSES"
  | "IMPROVES";

export interface GraphNode {
  id: string;
  type: NodeType;
  label: string;
  properties: Record<string, any>;
  confidence: number; // 0 to 100
  freshness: number; // 0 to 100
  importance: number; // 0 to 100
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface GraphRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationshipType;
  weight: number; // 0.0 to 1.0
  properties: Record<string, any>;
  createdAt: string;
}

export interface GraphHistoryRecord {
  id: string;
  nodeId: string;
  previousVersion: number;
  newVersion: number;
  updatedFields: string[];
  changedAt: string;
}

export interface GraphMetrics {
  totalNodes: number;
  totalRelationships: number;
  graphDensity: number;
  averageConfidence: number;
  knowledgeScore: number; // 0 to 100
  knowledgeFreshness: number; // 0 to 100
  versionCount: number;
}

class GraphDatabase {
  private static instance: GraphDatabase;

  public nodes: Map<string, GraphNode> = new Map();
  public relationships: Map<string, GraphRelationship> = new Map();
  public history: GraphHistoryRecord[] = [];

  public metrics: GraphMetrics = {
    totalNodes: 0,
    totalRelationships: 0,
    graphDensity: 0.12,
    averageConfidence: 94.2,
    knowledgeScore: 92.5,
    knowledgeFreshness: 96.0,
    versionCount: 1,
  };

  private constructor() {
    this.seedGraph();
  }

  public static getInstance(): GraphDatabase {
    if (!GraphDatabase.instance) {
      GraphDatabase.instance = new GraphDatabase();
    }
    return GraphDatabase.instance;
  }

  private seedGraph() {
    // Seed standard core nodes
    const n1: GraphNode = {
      id: "node-goal-001",
      type: "Goal",
      label: "Double Marketing ROI",
      properties: { target: "ROI", value: "2x increase", businessUnit: "Marketing" },
      confidence: 95,
      freshness: 98,
      importance: 90,
      version: 1,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    };

    const n2: GraphNode = {
      id: "node-agent-001",
      type: "Agent",
      label: "agent-video-composer",
      properties: { role: "Composer", maxThreads: 4, memoryPoolMb: 512 },
      confidence: 98,
      freshness: 95,
      importance: 85,
      version: 1,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    };

    const n3: GraphNode = {
      id: "node-wf-001",
      type: "Workflow",
      label: "wf-shorts-gen",
      properties: { complexity: "Medium", runtimeTargetMs: 6000 },
      confidence: 92,
      freshness: 90,
      importance: 80,
      version: 1,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    };

    const n4: GraphNode = {
      id: "node-kpi-001",
      type: "Business KPI",
      label: "YouTube Subscriber Growth",
      properties: { target: "+5000", period: "Monthly" },
      confidence: 96,
      freshness: 92,
      importance: 95,
      version: 1,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString(),
    };

    this.nodes.set(n1.id, n1);
    this.nodes.set(n2.id, n2);
    this.nodes.set(n3.id, n3);
    this.nodes.set(n4.id, n4);

    // Seed standard core relationships
    const r1: GraphRelationship = {
      id: "rel-001",
      sourceId: "node-agent-001",
      targetId: "node-wf-001",
      type: "EXECUTES",
      weight: 0.95,
      properties: { rate: "1.2 tps" },
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    };

    const r2: GraphRelationship = {
      id: "rel-002",
      sourceId: "node-wf-001",
      targetId: "node-goal-001",
      type: "IMPROVES",
      weight: 0.88,
      properties: { delta: "+12.4% ROI" },
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    };

    const r3: GraphRelationship = {
      id: "rel-003",
      sourceId: "node-goal-001",
      targetId: "node-kpi-001",
      type: "PREDICTS",
      weight: 0.9,
      properties: {},
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    };

    this.relationships.set(r1.id, r1);
    this.relationships.set(r2.id, r2);
    this.relationships.set(r3.id, r3);

    this.metrics.totalNodes = 4;
    this.metrics.totalRelationships = 3;
  }
}

export const graphDb = GraphDatabase.getInstance();
