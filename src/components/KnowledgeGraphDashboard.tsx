/**
 * @file KnowledgeGraphDashboard.tsx
 * @description Frontend interactive visualization and manager for C8.0 Enterprise Knowledge Graph.
 */

import React, { useState, useEffect } from "react";
import {
  GitFork,
  Search,
  Plus,
  RefreshCw,
  Clock,
  Shield,
  Zap,
  Tag,
  AlertCircle,
  CheckCircle,
  Database,
  History,
  Activity,
  Layers,
  Sparkles,
  Award,
  Trash2,
  Sliders,
  Filter,
  Eye,
  ArrowRight,
  TrendingUp,
  Info
} from "lucide-react";

interface GraphNode {
  id: string;
  type: string;
  label: string;
  properties: Record<string, any>;
  confidence: number;
  freshness: number;
  importance: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface GraphRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  weight: number;
  properties: Record<string, any>;
  createdAt: string;
}

interface GraphHistoryRecord {
  id: string;
  nodeId: string;
  previousVersion: number;
  newVersion: number;
  updatedFields: string[];
  changedAt: string;
}

interface GraphMetrics {
  totalNodes: number;
  totalRelationships: number;
  graphDensity: number;
  averageConfidence: number;
  knowledgeScore: number;
  knowledgeFreshness: number;
  versionCount: number;
}

const NODE_TYPES = [
  "Goal",
  "Mission",
  "Objective",
  "Task",
  "Workflow",
  "Execution",
  "Optimization",
  "Experiment",
  "Knowledge",
  "Decision",
  "Strategy",
  "Channel",
  "Workspace",
  "Organization",
  "Agent",
  "Business KPI",
  "Video",
  "Thumbnail",
  "Title",
  "Script",
  "Voice",
  "Render",
  "Publisher",
  "Analytics",
  "Market",
  "Competitor",
  "Trend",
];

const RELATIONSHIP_TYPES = [
  "USES",
  "CREATES",
  "DEPENDS_ON",
  "EXECUTES",
  "LEARNS_FROM",
  "OPTIMIZES",
  "GENERATES",
  "PREDICTS",
  "VALIDATES",
  "OWNS",
  "BELONGS_TO",
  "PUBLISHED_TO",
  "DERIVED_FROM",
  "CAUSES",
  "IMPROVES",
];

export default function KnowledgeGraphDashboard() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [relationships, setRelationships] = useState<GraphRelationship[]>([]);
  const [metrics, setMetrics] = useState<GraphMetrics | null>(null);
  const [historyRecords, setHistoryRecords] = useState<GraphHistoryRecord[]>([]);

  // Search and Filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [semanticResults, setSemanticResults] = useState<{ node: GraphNode; similarity: number }[]>([]);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("");
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [connectedSubnet, setConnectedSubnet] = useState<any[]>([]);

  // Node Creation form
  const [showAddNodeModal, setShowAddNodeModal] = useState(false);
  const [newNodeType, setNewNodeType] = useState("Knowledge");
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [newNodeConfidence, setNewNodeConfidence] = useState(95);
  const [newNodeFreshness, setNewNodeFreshness] = useState(100);
  const [newNodeImportance, setNewNodeImportance] = useState(80);
  const [newNodePropKey, setNewNodePropKey] = useState("");
  const [newNodePropVal, setNewNodePropVal] = useState("");

  // Relationship Creation form
  const [showAddRelModal, setShowAddRelModal] = useState(false);
  const [newRelSource, setNewRelSource] = useState("");
  const [newRelTarget, setNewRelTarget] = useState("");
  const [newRelType, setNewRelType] = useState("USES");
  const [newRelWeight, setNewRelWeight] = useState(0.8);

  // Status Alerts
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");

  const fetchGraphData = async () => {
    setIsLoading(true);
    setErrorText("");
    try {
      const [metricsRes, nodesRes, relsRes, histRes] = await Promise.all([
        fetch("/api/graph"),
        fetch("/api/graph/node"),
        fetch("/api/graph/relationships"),
        fetch("/api/graph/history"),
      ]);

      if (metricsRes.ok && nodesRes.ok && relsRes.ok && histRes.ok) {
        const mData = await metricsRes.json();
        const nData = await nodesRes.json();
        const rData = await relsRes.json();
        const hData = await histRes.json();

        setMetrics(mData.metrics);
        setNodes(nData);
        setRelationships(rData);
        setHistoryRecords(hData.reverse()); // Latest first
      } else {
        setErrorText("Failed to retrieve Knowledge Graph schemas and indices.");
      }
    } catch (err) {
      console.error(err);
      setErrorText("Error connecting to Knowledge Graph telemetry service.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGraphData();
    const interval = setInterval(() => {
      fetchGraphData();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSemanticResults([]);
      return;
    }

    try {
      const res = await fetch(`/api/graph/search?query=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setSemanticResults(data);
      } else {
        setErrorText("Failed to complete semantic coordinate traversal.");
      }
    } catch (err) {
      setErrorText("Semantic search communication fault.");
    }
  };

  const handleSelectNode = async (node: GraphNode) => {
    setSelectedNode(node);
    try {
      const res = await fetch(`/api/graph/node?id=${node.id}`);
      if (res.ok) {
        const data = await res.json();
        setConnectedSubnet(data.subnet || []);
      }
    } catch (err) {
      console.error("Error retrieving subnet context:", err);
    }
  };

  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeLabel.trim()) {
      setErrorText("Label is required.");
      return;
    }

    const properties: Record<string, any> = {};
    if (newNodePropKey.trim() && newNodePropVal.trim()) {
      properties[newNodePropKey.trim()] = newNodePropVal.trim();
    }

    try {
      const res = await fetch("/api/graph/node", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newNodeType,
          label: newNodeLabel,
          properties,
          confidence: Number(newNodeConfidence),
          freshness: Number(newNodeFreshness),
          importance: Number(newNodeImportance),
        }),
      });

      if (res.ok) {
        setSuccessText(`Added new node: ${newNodeLabel}`);
        setNewNodeLabel("");
        setNewNodePropKey("");
        setNewNodePropVal("");
        setShowAddNodeModal(false);
        await fetchGraphData();
        setTimeout(() => setSuccessText(""), 3000);
      } else {
        setErrorText("Failed to publish node to Knowledge Graph.");
      }
    } catch (err) {
      setErrorText("Error publishing node.");
    }
  };

  const handleCreateRelationship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRelSource || !newRelTarget) {
      setErrorText("Both source and target nodes must be selected.");
      return;
    }

    try {
      const res = await fetch("/api/graph/relationships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceId: newRelSource,
          targetId: newRelTarget,
          type: newRelType,
          weight: Number(newRelWeight),
          properties: {},
        }),
      });

      if (res.ok) {
        setSuccessText("Successfully registered relationship link in the knowledge graph.");
        setShowAddRelModal(false);
        await fetchGraphData();
        setTimeout(() => setSuccessText(""), 3000);
      } else {
        const errData = await res.json();
        setErrorText(errData.error || "Failed to create graph connection.");
      }
    } catch (err) {
      setErrorText("Error linking nodes.");
    }
  };

  const [pendingDeleteNodeId, setPendingDeleteNodeId] = useState<string | null>(null);

  const handleDeleteNode = async (id: string) => {
    if (pendingDeleteNodeId !== id) {
      setPendingDeleteNodeId(id);
      setErrorText("Click delete again within 5s to confirm node and edge removal.");
      setTimeout(() => {
        setPendingDeleteNodeId((curr) => (curr === id ? null : curr));
        setErrorText("");
      }, 5000);
      return;
    }
    setPendingDeleteNodeId(null);
    setErrorText("");
    try {
      const res = await fetch(`/api/graph/node?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccessText("Node and connected edges purged.");
        setSelectedNode(null);
        await fetchGraphData();
        setTimeout(() => setSuccessText(""), 3000);
      }
    } catch (err) {
      setErrorText("Error deleting node.");
    }
  };

  const handleRollbackNode = async (nodeId: string, targetVersion: number) => {
    try {
      const res = await fetch("/api/graph/version", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId, targetVersion }),
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessText(`Node rolled back cleanly to version ${targetVersion}`);
        if (selectedNode && selectedNode.id === nodeId) {
          setSelectedNode(data.node);
        }
        await fetchGraphData();
        setTimeout(() => setSuccessText(""), 3000);
      } else {
        setErrorText("Unable to rollback node to specified version index.");
      }
    } catch (err) {
      setErrorText("Error executing node rollback.");
    }
  };

  // Filter nodes according to dropdown selection
  const filteredNodes = nodes.filter((n) => {
    if (selectedTypeFilter && n.type !== selectedTypeFilter) return false;
    return true;
  });

  return (
    <div id="knowledge-graph-dashboard" className="p-6 bg-slate-50 min-h-screen text-slate-800">
      
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-600 text-white rounded-lg">
              <GitFork className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Enterprise Knowledge Graph
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Single source of truth for the platform. Synthesizes knowledge entities, tracks confidence weights, audits multi-hop relationships, and feeds intelligence algorithms.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddNodeModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 shadow transition"
          >
            <Plus className="w-4 h-4" />
            Add Entity Node
          </button>
          <button
            onClick={() => setShowAddRelModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 font-semibold hover:bg-slate-50 shadow-sm transition"
          >
            <Layers className="w-4 h-4" />
            Link Nodes
          </button>
          <button
            onClick={fetchGraphData}
            disabled={isLoading}
            className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {errorText && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {successText && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successText}</span>
        </div>
      )}

      {/* Global Metadata & Analytical Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        
        {/* Knowledge Score Gauge */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Knowledge Accuracy Score</span>
              <Award className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-4xl font-extrabold text-slate-900">
              {metrics ? `${metrics.knowledgeScore}%` : "94.2%"}
            </p>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-4">
            <div className="bg-emerald-500 h-full" style={{ width: `${metrics?.knowledgeScore || 94}%` }}></div>
          </div>
        </div>

        {/* Freshness Gauge */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Knowledge Freshness</span>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-4xl font-extrabold text-slate-900">
              {metrics ? `${metrics.knowledgeFreshness}%` : "98.5%"}
            </p>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-4">
            <div className="bg-amber-500 h-full" style={{ width: `${metrics?.knowledgeFreshness || 98}%` }}></div>
          </div>
        </div>

        {/* Total Node Counters */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Nodes</span>
              <Database className="w-5 h-5 text-indigo-500" />
            </div>
            <p className="text-4xl font-extrabold text-slate-900">
              {metrics ? metrics.totalNodes : nodes.length}
            </p>
          </div>
          <p className="text-xs text-slate-400 mt-4">Entities indexed across 27 domain categories.</p>
        </div>

        {/* Connected Traversal density */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Traversal Connection Density</span>
              <Activity className="w-5 h-5 text-sky-500" />
            </div>
            <p className="text-4xl font-extrabold text-slate-900">
              {metrics ? metrics.graphDensity : "0.14"}
            </p>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            {metrics ? metrics.totalRelationships : relationships.length} active relationships established.
          </p>
        </div>

      </div>

      {/* Main Graph Playground Canvas Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Interactive Simulated Graph Visualizer */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Knowledge Node Graph Visualization
              </h3>
              <span className="text-xs text-slate-400">Click a node below to view connected subnet</span>
            </div>

            {/* SVG Interactive network representation */}
            <div className="border border-slate-100 bg-slate-50 rounded-lg p-4 h-96 flex items-center justify-center relative overflow-hidden">
              <svg className="w-full h-full absolute inset-0" viewBox="0 0 600 400">
                {/* Relationship line paths */}
                {relationships.map((rel, idx) => {
                  const sourceNode = nodes.find((n) => n.id === rel.sourceId);
                  const targetNode = nodes.find((n) => n.id === rel.targetId);

                  if (!sourceNode || !targetNode) return null;

                  // Seed coordinates deterministically based on ID characters
                  const x1 = 100 + (sourceNode.id.charCodeAt(sourceNode.id.length - 1) * 4) % 400;
                  const y1 = 80 + (sourceNode.id.charCodeAt(sourceNode.id.length - 2) * 3) % 250;
                  const x2 = 100 + (targetNode.id.charCodeAt(targetNode.id.length - 1) * 4) % 400;
                  const y2 = 80 + (targetNode.id.charCodeAt(targetNode.id.length - 2) * 3) % 250;

                  return (
                    <g key={rel.id}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#cbd5e1"
                        strokeWidth={2}
                        strokeDasharray={selectedNode?.id === rel.sourceId || selectedNode?.id === rel.targetId ? "0" : "4"}
                        className="transition-all duration-300"
                      />
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 4}
                        fill="#64748b"
                        fontSize="9"
                        className="font-mono text-[9px] font-bold fill-slate-400 text-center"
                        textAnchor="middle"
                      >
                        {rel.type}
                      </text>
                    </g>
                  );
                })}

                {/* Node Circles */}
                {nodes.map((node) => {
                  const cx = 100 + (node.id.charCodeAt(node.id.length - 1) * 4) % 400;
                  const cy = 80 + (node.id.charCodeAt(node.id.length - 2) * 3) % 250;
                  const isSelected = selectedNode?.id === node.id;

                  // Style based on type
                  const isGoal = node.type === "Goal" || node.type === "Mission";
                  const isAgent = node.type === "Agent" || node.type === "Workflow";

                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer group"
                      onClick={() => handleSelectNode(node)}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 16 : 12}
                        fill={isSelected ? "#059669" : isGoal ? "#4f46e5" : isAgent ? "#d97706" : "#475569"}
                        stroke="#ffffff"
                        strokeWidth={2}
                        className="transition-all duration-300 hover:scale-125"
                      />
                      <text
                        x={cx}
                        y={cy + 26}
                        fill={isSelected ? "#0f172a" : "#475569"}
                        fontSize="10"
                        fontWeight={isSelected ? "bold" : "normal"}
                        className="text-[10px] select-none text-center"
                        textAnchor="middle"
                      >
                        {node.label.length > 15 ? `${node.label.substring(0, 13)}...` : node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
              <span className="text-slate-500 font-semibold">Selected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></span>
              <span className="text-slate-500">Goal / Mission</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-amber-600 rounded-full"></span>
              <span className="text-slate-500">Agent / Workflow</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-slate-600 rounded-full"></span>
              <span className="text-slate-500">Other Entity</span>
            </div>
          </div>
        </div>

        {/* Sidebar details for selected Node and Multi-hop traverse exploration */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-600" />
              Node Detail Inspector
            </h3>

            {selectedNode ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 border rounded-lg border-slate-100">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px] uppercase">
                    {selectedNode.type}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mt-1.5">{selectedNode.label}</h4>
                  <p className="text-[10px] font-mono text-slate-400 mt-1">{selectedNode.id}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Node Confidence:</span>
                    <span className="font-bold text-slate-800">{selectedNode.confidence}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Freshness Decay:</span>
                    <span className="font-bold text-amber-600">{selectedNode.freshness}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Node Importance:</span>
                    <span className="font-bold text-slate-800">{selectedNode.importance}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Active Version:</span>
                    <span className="font-bold text-slate-800">v{selectedNode.version}</span>
                  </div>
                </div>

                {/* Properties */}
                <div className="border-t border-slate-100 pt-3">
                  <span className="block text-[11px] font-bold text-slate-400 uppercase mb-2">Entity Metadata Properties</span>
                  {Object.keys(selectedNode.properties).length === 0 ? (
                    <p className="text-slate-400 text-xs italic">No custom properties declared.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {Object.entries(selectedNode.properties).map(([key, val]) => (
                        <div key={key} className="flex justify-between text-xs bg-slate-50 p-2 rounded border border-slate-100">
                          <span className="font-semibold text-slate-600">{key}:</span>
                          <span className="text-slate-700 truncate max-w-xs">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Connected Subnet Traversal list */}
                <div className="border-t border-slate-100 pt-3">
                  <span className="block text-[11px] font-bold text-slate-400 uppercase mb-2">Connected Traversal Subnet (2 Hops)</span>
                  {connectedSubnet.length <= 1 ? (
                    <p className="text-slate-400 text-xs italic">No adjacent traversal pathways detected.</p>
                  ) : (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {connectedSubnet.map((hop, idx) => {
                        if (hop.node.id === selectedNode.id) return null;
                        return (
                          <div key={idx} className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded border border-slate-100">
                            <div className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                              <span className="font-bold text-slate-700">{hop.node.label}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 uppercase bg-slate-200 px-1 rounded">
                              {hop.relationship?.type || "ADJACENT"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Node management buttons */}
                <div className="border-t border-slate-100 pt-4 flex gap-2 justify-end">
                  {selectedNode.version > 1 && (
                    <button
                      onClick={() => handleRollbackNode(selectedNode.id, selectedNode.version - 1)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded text-xs font-bold hover:bg-slate-200 transition"
                    >
                      <History className="w-3.5 h-3.5" />
                      Rollback v{selectedNode.version - 1}
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNode(selectedNode.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-xs font-bold hover:bg-rose-100 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Purge Node
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 text-xs">
                <Info className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                Select any entity node from the canvas or list explorer to inspect properties, schemas, and adjacent traversal paths.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Semantic Search & Entity Explorer list row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Semantic Coordinate Traverse Search panel */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-600" />
              Semantic Embedding Search
            </h3>

            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Search semantic context..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 p-2 border border-slate-200 text-xs rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="px-3 bg-emerald-600 text-white rounded-md text-xs font-semibold hover:bg-emerald-700 transition"
              >
                Search
              </button>
            </form>

            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {semanticResults.length === 0 ? (
                <p className="text-slate-400 text-xs italic text-center py-4">No search criteria executed yet.</p>
              ) : (
                semanticResults.map((res, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectNode(res.node)}
                    className="p-2.5 bg-slate-50 border rounded border-slate-100 text-xs cursor-pointer hover:border-emerald-500 hover:bg-white transition flex justify-between items-center"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600">{res.node.type}</span>
                      <h5 className="font-semibold text-slate-800 truncate">{res.node.label}</h5>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                      Sim: {Math.round(res.similarity * 100)}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Multi-category List Explorer */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-600" />
              Structured Node Index Directory
            </h3>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold">Category:</span>
              <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                className="p-1 border text-xs rounded border-slate-200 focus:outline-none"
              >
                <option value="">All Categories</option>
                {NODE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
            {filteredNodes.map((node) => (
              <div
                key={node.id}
                onClick={() => handleSelectNode(node)}
                className={`p-3 border rounded-lg cursor-pointer transition ${
                  selectedNode?.id === node.id ? "border-emerald-500 bg-emerald-50/20" : "border-slate-100 bg-slate-50 hover:border-slate-300"
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide">{node.type}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">v{node.version}</span>
                </div>
                <h4 className="font-bold text-slate-800 text-sm truncate mt-1">{node.label}</h4>
                
                <div className="flex justify-between text-[11px] text-slate-500 mt-2">
                  <span>Confidence: <strong>{node.confidence}%</strong></span>
                  <span>Freshness: <strong>{node.freshness}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Revision history ledger and events */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm mb-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-600" />
          Enterprise Knowledge Revision Ledger
        </h3>

        <div className="space-y-3 max-h-60 overflow-y-auto">
          {historyRecords.length === 0 ? (
            <p className="text-slate-400 text-xs text-center py-4 italic">No revisions committed to the history logs yet.</p>
          ) : (
            historyRecords.map((record) => {
              const node = nodes.find((n) => n.id === record.nodeId);
              return (
                <div key={record.id} className="flex items-start justify-between p-3 bg-slate-50 border rounded-lg border-slate-100 text-xs">
                  <div>
                    <span className="font-mono text-slate-400 bg-white border rounded px-1.5 text-[10px]">
                      {new Date(record.changedAt).toLocaleTimeString()}
                    </span>
                    <span className="ml-3 font-semibold text-slate-700">
                      Entity updated: <strong className="text-slate-900">{node?.label || record.nodeId}</strong>
                    </span>
                    <p className="text-slate-500 text-[11px] mt-1">
                      Upgraded version from <span className="font-bold">v{record.previousVersion}</span> to <span className="font-bold">v{record.newVersion}</span>. 
                      Modified parameters: {record.updatedFields.join(", ")}
                    </p>
                  </div>
                  {record.previousVersion > 0 && (
                    <button
                      onClick={() => handleRollbackNode(record.nodeId, record.previousVersion)}
                      className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-[11px] font-semibold text-slate-600 transition"
                    >
                      Rollback to v{record.previousVersion}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Modals for creating Nodes & Relationships */}
      {showAddNodeModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Entity Node</h3>
            
            <form onSubmit={handleCreateNode} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Entity Category</label>
                <select
                  value={newNodeType}
                  onChange={(e) => setNewNodeType(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-none"
                >
                  {NODE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Entity Label</label>
                <input
                  type="text"
                  placeholder="e.g. Double Marketing ROI"
                  value={newNodeLabel}
                  onChange={(e) => setNewNodeLabel(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Confidence</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newNodeConfidence}
                    onChange={(e) => setNewNodeConfidence(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Freshness</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newNodeFreshness}
                    onChange={(e) => setNewNodeFreshness(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Importance</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newNodeImportance}
                    onChange={(e) => setNewNodeImportance(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Add Property (Optional)</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Key (e.g. target)"
                    value={newNodePropKey}
                    onChange={(e) => setNewNodePropKey(e.target.value)}
                    className="p-2 border border-slate-200 rounded text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={newNodePropVal}
                    onChange={(e) => setNewNodePropVal(e.target.value)}
                    className="p-2 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddNodeModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold"
                >
                  Create Entity Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddRelModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Link Entity Nodes</h3>
            
            <form onSubmit={handleCreateRelationship} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Source Node</label>
                <select
                  value={newRelSource}
                  onChange={(e) => setNewRelSource(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-none"
                >
                  <option value="">Select source...</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>[{n.type}] {n.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center my-1 text-slate-400">
                <ArrowRight className="w-5 h-5" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Target Node</label>
                <select
                  value={newRelTarget}
                  onChange={(e) => setNewRelTarget(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-none"
                >
                  <option value="">Select target...</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>[{n.type}] {n.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Relationship Type</label>
                <select
                  value={newRelType}
                  onChange={(e) => setNewRelType(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs focus:outline-none"
                >
                  {RELATIONSHIP_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Weight coefficient ({newRelWeight})</label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={newRelWeight}
                  onChange={(e) => setNewRelWeight(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddRelModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold"
                >
                  Register Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
