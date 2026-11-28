# 206 - AI DECISION INTELLIGENCE ENGINE ARCHITECTURE

## Executive Overview

The **AI Decision Intelligence Engine** acts as the central brain and strategic filter of the autonomous platform. Operating directly between the Content Factory and the Render Engine / Publishing Queue, it ensures that only high-quality, high-confidence, high-virality content candidates enter the production pipeline.

```
Trend -> Research -> Idea -> Script -> DECISION ENGINE -> [Approved] -> Render -> Publish
                                              |
                                         [Rejected] -> Halted
```

## Core Subsystems

The Decision Engine comprises 8 dedicated micro-modules working in concert:

1. **Candidate Evaluator (`candidate-evaluator.ts`)**:
   Evaluates content candidates across 10 distinct evaluation dimensions:
   - Topic Quality
   - Virality Potential
   - SEO Strength
   - Monetization Potential
   - Audience Match
   - Brand Safety
   - Execution Complexity
   - Novelty
   - Competition
   - Trend Momentum

2. **Prediction Engine (`prediction-engine.ts`)**:
   Generates predictive estimations for 11 key metrics along with 95% confidence intervals:
   - Expected Views (min, expected, max)
   - Expected CTR % (min, expected, max)
   - Expected Retention % (min, expected, max)
   - Expected Watch Time (mins)
   - Expected RPM ($)
   - Expected Revenue ($)
   - Expected Subscriber Growth
   - Expected Engagement Rate %
   - Expected Comments
   - Expected Shares
   - Expected Impression Growth %

3. **Confidence Engine (`confidence-engine.ts`)**:
   Computes a statistical Confidence Score (0–100) based on historical similarity, trend stability, prediction variance, metadata completeness, and component readiness.

4. **Scoring Engine (`scoring-engine.ts`)**:
   Synthesizes 10 multi-objective signals into a single unified Decision Score (0–100) and categorizes candidates into performance tiers (`EXCELLENT`, `GOOD`, `MODERATE`, `WEAK`).

5. **Strategy Engine (`strategy-engine.ts`)**:
   Determines tactical publishing actions (`Should Publish`, `Should Delay`, `Should Reject`, `Should Schedule`, `Should Regenerate`, `Should A/B Test`, `Should Boost`, `Should Archive`), priority levels, optimal publishing time windows, and makes definitive selections for Title, Thumbnail, Script, and Voice parameters.

6. **A/B Test Engine (`abtest-engine.ts`)**:
   Generates multi-variant experiment configurations for Titles, Thumbnails, Descriptions, and Publishing Windows to optimize click-through rates and viewer retention.

7. **Regeneration Engine (`regeneration-engine.ts`)**:
   Evaluates candidates against quality and confidence thresholds (Confidence < 65, CTR < 5%, Retention < 45%). Triggers targeted asset regeneration up to a maximum limit of 3 attempts.

8. **Ranking Engine (`ranking-engine.ts`)**:
   Ranks all candidate results in the database and returns the top 10 candidates sorted by composite Decision Score.

## Persistence & Storage Layer

All decision entity states, predictions, strategies, and audit history logs are stored centrally in `data/app_db.json` via `decision-db.ts`.

## Pipeline Guardrail Guarantee

Candidates flagged with `REJECTED` status or `Should Reject` action are strictly prevented from entering the Render Engine or Publishing Queue, saving compute resources and protecting channel performance.
