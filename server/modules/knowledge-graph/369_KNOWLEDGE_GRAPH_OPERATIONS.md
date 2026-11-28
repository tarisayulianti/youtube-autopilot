# 369 Knowledge Graph Operations Guide

Details operational workflows, sync tasks, and administrative run routines.

## Running Background Syncurons (`GraphRuntime`)

The background runtime spins up on system launch:
- Periodically executes token-inverted indexing over all existing nodes.
- Simulates natural temporal decay of knowledge. Nodes lose `0.2%` freshness per 15 seconds to model dynamic market shifts.
- Automatically aggregates new statistics and computes global knowledge health scores.

## Repairing low-confidence vertices

When the average confidence metrics slide beneath `60%`:
1. Use the search index to locate low-confidence goals or missions.
2. Publish updated parameters with high confidence, pushing a new version.
3. If structural anomalies exist, prune broken edges or orphan nodes.
