# Executive Intelligence Validation Procedures

This document details the validation procedures, expected mathematical formulations, and endpoint verification samples to assist engineers in auditing the performance of the **Executive Intelligence Engine**.

---

## 1. Operational Calculus Validation

Engineers can manually verify the mathematical output of the statistical processors using standard calculations:

### A. Trend Engine (Linear Regression Slope)
The trend engine calculates slope ($m$) using historical data:

$$m = \frac{N \sum(xy) - \sum x \sum y}{N \sum(x^2) - (\sum x)^2}$$

Where:
*   $x$ represents sequential snapshot indices (chronological time series).
*   $y$ represents the metric's recorded numerical value.
*   $N$ represents the snapshot array length.

### B. Correlation Engine (Pearson Correlation Coefficient)
The correlation engine calculates the strength of relationships between variables:

$$r = \frac{N \sum(xy) - \sum x \sum y}{\sqrt{[N \sum(x^2) - (\sum x)^2][N \sum(y^2) - (\sum y)^2]}}$$

An absolute coefficient $|r| \ge 0.70$ is validated as a `STRONG` relationship.

---

## 2. API Endpoint Response Verification

To validate that the routes are functioning properly and returning sanitized, type-safe JSON payloads, verify that the output of `GET /api/intelligence/report` matches this master schema:

```json
{
  "timestamp": "2026-07-02T11:10:00.000Z",
  "scores": {
    "growthScore": 70,
    "revenueScore": 88,
    "operationalScore": 86,
    "audienceScore": 65,
    "stabilityScore": 99,
    "overallHealthScore": 82,
    "explanations": {
      "growth": "Growth rating of 70/100 is fueled by a YoY expansion of 15%...",
      "revenue": "Revenue index sits at 88/100...",
      "operational": "Operational rating matches 86/100...",
      "audience": "Audience index achieves 65/100...",
      "stability": "Stability rating scores 99/100..."
    }
  },
  "trends": [
    {
      "metricKey": "mrr",
      "displayName": "Monthly Recurring Revenue (MRR)",
      "currentValue": 25000,
      "direction": "GROWING",
      "slope": 1250,
      "volatility": 150,
      "acceleration": 25,
      "status": "UPWARD_TRAJECTORY",
      "history": [
        { "timestamp": "2026-07-01T12:00:00.000Z", "value": 23750 },
        { "timestamp": "2026-07-02T12:00:00.000Z", "value": 25000 }
      ],
      "summary": "Monthly Recurring Revenue is demonstrating clear acceleration..."
    }
  ],
  "correlations": [
    {
      "metricA": "youtubeViews",
      "metricB": "mrr",
      "nameA": "YouTube Views",
      "nameB": "MRR",
      "coefficient": null, // belum terukur — contoh lama: 0.88
      "strength": "STRONG",
      "narrative": "Korelasi antara YouTube Views dan MRR belum terukur (narasi lama mengklaim 0.88 — contoh, bukan hasil ukur)..."
    }
  ],
  "risks": [
    {
      "id": "risk-fin-01",
      "category": "FINANCE",
      "title": "Limited Corporate Runway Alert",
      "severity": "HIGH",
      "description": "Calculated corporate runway of 4 months resides below safety threshold of 6 months.",
      "score": 80,
      "measurableMetric": "Runway: 4 months"
    }
  ],
  "opportunities": [
    {
      "id": "opp-ops-01",
      "category": "OPERATIONS",
      "title": "Reclaim Idle Multi-Region Cloud Waste",
      "impactScore": 85,
      "confidence": 95,
      "measurableMetric": "Wasted Cloud Spend: $1,250"
    }
  ],
  "recommendations": [
    {
      "id": "rec-fin-01",
      "title": "Enforce Cash Preservation and Runway Expansion",
      "priority": "HIGH",
      "actionableStep": "Freeze non-essential operational headcounts, negotiate cloud vendor discounts...",
      "impactScore": 95,
      "timeframe": "IMMEDIATE",
      "rationale": "Calculated corporate runway of 4 months resides below safety threshold of 6 months.",
      "owner": "CFO"
    }
  ],
  "narrative": {
    "executiveSummary": "The enterprise is currently performing at an overall health rating of 82/100...",
    "financialReview": "A rigorous audit of the financial accounts confirms...",
    "operationalAudit": "Engineering velocity holds steady with...",
    "audienceAndGrowthOverview": "Audience development channels report...",
    "strategicOutlook": "The baseline strategic directive focuses on..."
  },
  "watchdog": {
    "passed": true,
    "confidenceScore": 100,
    "contradictions": [],
    "anomalies": [],
    "auditTimestamp": "2026-07-02T11:10:00.005Z"
  }
}
```

---

## 3. Manual Testing Procedure

To run a manual end-to-end check from the command line inside the workspace:

1.  Verify compilation of server modules:
    ```bash
    npm run lint
    ```
2.  Trigger a test `curl` query to verify active REST responses:
    ```bash
    curl -s http://localhost:3000/api/intelligence/report | jq .scores
    ```
3.  Observe that overall health and confidence values print as integers between 0 and 100 with zero null elements.
