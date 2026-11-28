/**
 * @file graph-routes.ts
 * @description Express Router mapping REST endpoints for knowledge graph queries and mutations.
 */

import { Router, Request, Response } from "express";
import { graphDb, NodeType, RelationshipType } from "./graph-db";
import { graphEngine } from "./graph-engine";
import { GraphHealthManager } from "./graph-health";
import { GraphHistoryAuditor } from "./graph-history";

const router = Router();

// 1. GET /api/graph - Retrieves database counts & metrics summary
router.get("/", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    metrics: graphDb.metrics,
    nodeCount: graphDb.nodes.size,
    relationshipCount: graphDb.relationships.size,
  });
});

// 2. GET /api/graph/search - Semantic query lookup
router.get("/search", (req: Request, res: Response) => {
  const query = req.query.query as string;
  if (!query) {
    res.status(400).json({ error: "Query parameter is required for semantic traversal." });
    return;
  }

  const results = graphEngine.semanticSearch(query);
  res.json(results);
});

// 3. GET /api/graph/query - Structured filtration
router.get("/query", (req: Request, res: Response) => {
  const type = req.query.type as NodeType;
  const minConfidence = req.query.minConfidence ? Number(req.query.minConfidence) : undefined;
  const minFreshness = req.query.minFreshness ? Number(req.query.minFreshness) : undefined;

  const results = graphEngine.query({ type, minConfidence, minFreshness });
  res.json(results);
});

// 4. GET /api/graph/node - Fetches a specific node or lists all nodes
router.get("/node", (req: Request, res: Response) => {
  const id = req.query.id as string;
  if (id) {
    const node = graphDb.nodes.get(id);
    if (!node) {
      res.status(404).json({ error: "Node entity not found." });
      return;
    }
    // Traverses subtrees up to 2 hops for visual graph contextual rendering
    const subnet = graphEngine.getSubtree(id, 2);
    res.json({ node, subnet });
  } else {
    res.json(Array.from(graphDb.nodes.values()));
  }
});

// POST /api/graph/node - Creates a new knowledge node
router.post("/node", (req: Request, res: Response) => {
  const { type, label, properties, confidence, freshness, importance } = req.body;
  if (!type || !label) {
    res.status(400).json({ error: "Type and label fields are required properties." });
    return;
  }

  try {
    const node = graphEngine.createNode(type as NodeType, label, properties, {
      confidence,
      freshness,
      importance,
    });
    res.status(201).json(node);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/graph/node - Updates/upgrades node fields with auto-incrementing versions
router.put("/node", (req: Request, res: Response) => {
  const { id, label, properties, confidence, freshness, importance } = req.body;
  if (!id) {
    res.status(400).json({ error: "Node ID ('id') is required to perform an update." });
    return;
  }

  try {
    const node = graphEngine.updateNode(id, {
      label,
      properties,
      confidence,
      freshness,
      importance,
    });
    res.json(node);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/graph/node - Deletes a node and associated edges
router.delete("/node", (req: Request, res: Response) => {
  const { id } = req.query;
  if (!id) {
    res.status(400).json({ error: "id parameter is required to delete." });
    return;
  }

  const success = graphEngine.deleteNode(String(id));
  res.json({ success });
});

// 5. GET /api/graph/relationships - Fetches relationship list
router.get("/relationships", (req: Request, res: Response) => {
  res.json(Array.from(graphDb.relationships.values()));
});

// POST /api/graph/relationships - Connects two existing nodes
router.post("/relationships", (req: Request, res: Response) => {
  const { sourceId, targetId, type, weight, properties } = req.body;
  if (!sourceId || !targetId || !type) {
    res.status(400).json({ error: "sourceId, targetId, and type parameters are required." });
    return;
  }

  try {
    const rel = graphEngine.createRelationship(
      sourceId,
      targetId,
      type as RelationshipType,
      weight ? Number(weight) : 0.8,
      properties
    );
    res.status(201).json(rel);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 6. GET /api/graph/history - Audit history records
router.get("/history", (req: Request, res: Response) => {
  const nodeId = req.query.nodeId as string;
  if (nodeId) {
    res.json(GraphHistoryAuditor.getNodeHistory(nodeId));
  } else {
    res.json(GraphHistoryAuditor.getFullHistory());
  }
});

// 7. POST /api/graph/version - Rollback mutation trigger
router.post("/version", (req: Request, res: Response) => {
  const { nodeId, targetVersion } = req.body;
  if (!nodeId || targetVersion === undefined) {
    res.status(400).json({ error: "nodeId and targetVersion fields are required properties." });
    return;
  }

  try {
    const node = graphEngine.rollbackNode(nodeId, Number(targetVersion));
    res.json({
      message: `Successfully rolled back node ${nodeId} to version ${targetVersion}`,
      node,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 8. GET /api/graph/health - Readiness check status
router.get("/health", (req: Request, res: Response) => {
  const health = GraphHealthManager.checkHealth();
  res.json(health);
});

export default router;
