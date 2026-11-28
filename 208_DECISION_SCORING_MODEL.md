# 208 - DECISION SCORING MODEL & ALGORITHMIC FORMULATION

## Mathematical Scoring Model

The Decision Score synthesis model integrates 10 distinct evaluation dimensions into a single normalized composite index (0–100).

```
DecisionScore = ∑ (Weight_i * SignalScore_i)
```

## Weight Allocation Matrix

| Signal Component | Weight | Metric Source |
|------------------|--------|---------------|
| `trendScore` | 10% | Trending Score (0–100) from Content Factory / Trend Engine |
| `seoScore` | 10% | Keyword density, metadata quality, search intent alignment |
| `researchScore` | 10% | Research summary completeness and factual density |
| `predictionScore` | 15% | Combined expected CTR % and viewer retention % |
| `confidenceScore` | 15% | Statistical variance & historical similarity index |
| `historicalScore` | 10% | Historical keyword precedent similarity |
| `competitionScore` | 10% | Low market saturation / competition opportunity |
| `noveltyScore` | 10% | Topic originality and angle freshness |
| `viralityScore` | 5% | Emotional hooks and shareability coefficient |
| `monetizationScore` | 5% | RPM tier potential and affiliate alignment |

## Performance Tiers

- **EXCELLENT (80–100)**: Premium candidate. High priority publish with potential channel push/boost.
- **GOOD (68–79)**: Solid performer. Standard publication schedule.
- **MODERATE (50–67)**: Acceptable. Scheduled for off-peak release or queued for minor optimizations.
- **WEAK (0–49)**: Insufficient performance expectation. Automatically rejected or routed to regeneration.

## Prediction Model Formulation

The 11 predicted metrics are computed using linear regression estimates adjusted by topic difficulty and keyword length:

- **Expected Views**: `BaseViews * (1 + TrendScore / 100) * ViralityFactor`
  - Range: `[Expected * 0.4, Expected * 2.1]`
- **Expected CTR %**: `4.5% + (SEO_Quality / 100) * 8.0%`
  - Range: `[Expected - 2.5%, Expected + 4.0%]`
- **Expected Retention %**: `45.0% + (Script_Hook_Quality / 100) * 35.0%`
  - Range: `[Expected - 12.0%, Expected + 15.0%]`
- **Expected RPM**: `$4.50 + Monetization_Tier * $3.50`
- **Expected Revenue**: `(ExpectedViews / 1000) * ExpectedRPM`
