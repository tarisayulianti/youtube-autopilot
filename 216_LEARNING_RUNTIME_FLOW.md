# 216 - SELF LEARNING ENGINE RUNTIME FLOW

## End-to-End Learning Pipeline Workflow

```
1. [METRICS COLLECTOR] Sync actual YouTube performance metrics (Views, CTR, Retention, Revenue, RPM)
                            |
                            v
2. [PREDICTION COMPARATOR] Compute metric-by-metric errors (Absolute, Relative, Percentage)
                            |
                            v
3. [ERROR ENGINE] Calculate diagnostic metrics (Accuracy, CTR Accuracy, Model Stability, Drift)
                            |
                            v
4. [WEIGHT OPTIMIZER] Recalculate component weights for future scoring
                            |
                            v
5. [CALIBRATORS] Apply Confidence, Ranking, & Strategy calibrations
                            |
                            v
6. [PATTERN EXTRACORS] Extract Title, Thumbnail, & Timing success insights
                            |
                            v
7. [KNOWLEDGE ENGINE] Append new versioned knowledge items to persistent storage
                            |
                            v
8. [DECISION ENGINE] Consumes updated weights & confidence calibration for future candidate runs
```

## Execution Policy

- **Non-Destructive**: Historical decision evaluations remain unmodified. Updated weights and calibrations only apply to future candidate evaluations.
- **Continuous Calibration**: Runs on manual trigger, scheduled cron, or post-publishing webhook callback.
