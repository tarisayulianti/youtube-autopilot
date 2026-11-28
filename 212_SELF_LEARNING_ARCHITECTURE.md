# 212 - SELF LEARNING INTELLIGENCE ENGINE ARCHITECTURE

## Executive Overview

The **Self Learning Intelligence Engine** (Sprint C5.2) introduces a continuous autonomous feedback loop to the platform. By systematically comparing real YouTube channel outcomes against historical AI predictions, the engine automatically calibrates scoring weights, confidence metrics, ranking rules, and strategic decision frameworks for future content candidates.

```
Actual YouTube Outcomes (Views, CTR, Retention, RPM)
                         |
                         v
              [METRICS COLLECTOR]
                         |
                         v
            [PREDICTION COMPARATOR]
                         |
                         v
                 [ERROR ENGINE]
                         |
       +-----------------+-----------------+
       |                 |                 |
       v                 v                 v
[WEIGHT OPTIMIZER] [CONFIDENCE CALIBRATOR] [STRATEGY OPTIMIZER]
       |                 |                 |
       +-----------------+-----------------+
                         |
                         v
             [KNOWLEDGE BASE REPOSITORY]
                         |
                         v
          [FUTURE DECISION ENGINE RUNS]
```

## Subsystem Architecture

The Self Learning Engine comprises 13 dedicated micro-modules:

1. **Learning DB (`learning-db.ts`)**: Persistence layer managing actual metrics, prediction comparisons, error diagnostics, weight tables, and knowledge base items.
2. **Metrics Collector (`metrics-collector.ts`)**: Imports and syncs real video performance metrics (Views, CTR, Retention, Revenue, RPM, Likes, Comments, Shares, Impressions).
3. **Prediction Comparator (`prediction-comparator.ts`)**: Calculates absolute, relative, and percentage errors across all predicted metrics vs actuals.
4. **Error Engine (`error-engine.ts`)**: Produces system-wide diagnostic statistics (Prediction Accuracy, CTR Accuracy, Model Stability, Prediction Drift).
5. **Weight Optimizer (`weight-optimizer.ts`)**: Dynamically recalculates scoring weights for future candidate evaluations.
6. **Confidence Calibrator (`confidence-calibrator.ts`)**: Adjusts confidence multipliers and offsets based on error trends.
7. **Ranking Calibrator (`ranking-calibrator.ts`)**: Calibrates candidate ranking coefficients based on actual view winners.
8. **Strategy Optimizer (`strategy-optimizer.ts`)**: Analyzes long-term publishing strategy outcomes (Publish vs Delay vs A/B Test).
9. **Title Learning (`title-learning.ts`)**: Extracts high-performing title patterns, emotional hooks, and length parameters.
10. **Thumbnail Learning (`thumbnail-learning.ts`)**: Maps visual composition traits to CTR and Watch Time success.
11. **Publish Time Learning (`publish-time-learning.ts`)**: Computes optimal regional publishing time windows.
12. **Knowledge Engine (`knowledge-engine.ts`)**: Maintains an immutable, versioned repository of platform insights.
13. **Learning Engine Orchestrator (`learning-engine.ts`)**: Runs the end-to-end learning pipeline loop.
