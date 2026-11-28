# 375 Research Pipeline Specification

The pipeline operates as a linear transactional transformation process:

```
[Discovery Trigger] 
       │
       ▼
[Deduplication Check] ────(Duplicate Detected)────► [Archive Node]
       │ (Unique Node)
       ▼
[Analytical Validation] (Computes Quality, Freshness, Trust Scores)
       │
       ▼
[Mathematical Ranking] (Assigns Urgency, Impact, and Business Priorities)
       │
       ▼
[Enrichment & Tagging] (Generates Summary and Tags)
       │
       ▼
[Graph Sync Integration] (Auto-publishes to Enterprise Knowledge Graph)
```

## Phase Descriptions

- **Validation Threshold**: Items with an aggregate Trust Score below `60%` are held in the staging feed and do not qualify for auto-publishing.
- **De-duplication Engine**: Compares title-character bigrams to reject similar topics within a similarity index of `0.8` or above.
- **Graph Promotion**: Connects mapped category tags into Knowledge Graph definitions (Trend, Competitor, Strategy).
