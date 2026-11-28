# 210 - AI DECISION ENGINE RUNTIME FLOW

## End-to-End Pipeline Workflow

```
1. [CONTENT FACTORY] Generates Candidate Payload (Topic, Script, SEO, Thumbnail Prompt)
                           |
                           v
2. [DECISION ENGINE] processContentFactoryJobCandidate(job)
                           |
            +--------------+--------------+
            |                             |
            v                             v
3. [10D EVALUATION]              4. [11D PREDICTION]
   Scores: Topic, Virality,          Views, CTR, Retention,
   SEO, Monetization, etc.           Revenue, RPM, Watch Time
            |                             |
            +--------------+--------------+
                           |
                           v
5. [CONFIDENCE ENGINE] Calculates Variance & Confidence (0–100)
                           |
                           v
6. [SCORING ENGINE] Computes Unified Decision Score (0–100)
                           |
                           v
7. [STRATEGY ENGINE] Determines Publishing Action & Priority
                           |
            +--------------+--------------+
            |                             |
            v                             v
8. [REGENERATION CHECK]          9. [APPROVAL CHECK]
   Needs Regen? (Attempt < 3)       Action == 'Should Reject'
   If Yes -> Trigger Regen          or Score < 45?
   If No -> Proceed                 If Yes -> REJECTED & Halt!
                                    If No -> APPROVED!
                                          |
                                          v
                            10. [PUBLISHING QUEUE / RENDER]
```

## Runtime Stage Execution Rules

1. **Stage 1: Candidate Payload Extraction**:
   Extracts `jobId`, `topic`, `targetKeywords`, `trendScore`, `scriptResult`, `seoResult`, `thumbnailPrompt`, `voiceParams`.

2. **Stage 2: Multidimensional Evaluation**:
   Applies deterministic scoring rules across 10 strategic axes.

3. **Stage 3: Predictive Modeling**:
   Calculates expected values and 95% confidence interval bounds (`minimum`, `expected`, `maximum`) for 11 key performance metrics.

4. **Stage 4: Confidence Index Computation**:
   Combines prediction spread ratios, metadata completeness, and historical keyword similarity.

5. **Stage 5: Strategy Selection**:
   Selects the single best Title from alternative titles, best Thumbnail concept, optimal audience publishing window, and targeted A/B experiment configs.

6. **Stage 6: Guardrail Enforcement**:
   - If candidate score < 45 or action is `Should Reject`: Sets status to `REJECTED`. The Content Factory pipeline catches this status, logs the rejection in job history, updates job status to `FAILED`, and **halts execution before calling `enqueueTask`**.
   - If candidate score >= 45: Sets status to `APPROVED` or `SCHEDULED`. Content Factory proceeds to enqueue the item into the Publishing Queue / Render Engine.
