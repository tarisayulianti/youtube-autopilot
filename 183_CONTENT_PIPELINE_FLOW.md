# 183. Content Pipeline Flow Specification

This document details the step-by-step sequential flow of the **AI Content Factory Pipeline**, showing how data transitions between individual engines.

---

## 1. Sequential Phase Progression

The Content Factory executes nine asynchronous stages in a rigid sequential hierarchy. Each stage consumes preceding output data as a structural foundation.

```
       [ topicHint / targetKeywords ]
                     │
                     ▼
[ Phase 1: Trend Discovery (trend-engine.ts) ]
  - Gathers query velocity and momentum scores.
  - Produces: trendingScore, marketInterest, keywords.
                     │
                     ▼
[ Phase 2: Topic Research (research-engine.ts) ]
  - Consumes Trend Discovery outputs.
  - Produces: research summary, target audience breakdown, content angle.
                     │
                     ▼
[ Phase 3: Content Idea (idea-engine.ts) ]
  - Consumes Topic Research outputs.
  - Brainstorms titles and selects high-CTR primary videoTitle.
                     │
                     ▼
[ Phase 4: Script Generation (script-engine.ts) ]
  - Consumes resolved Video Title and research vectors.
  - Writes fully conversational 400-word video dialogue script content.
                     │
                     ▼
[ Phase 5: SEO Optimization (seo-engine.ts) ]
  - Consumes Title and topic.
  - Generates optimized Description, YouTube tags, and Hashtags.
                     │
                     ▼
[ Phase 6: Thumbnail Prompt (thumbnail-engine.ts) ]
  - Designs art-direction concept prompt text for thumbnail engines.
                     │
                     ▼
[ Phase 7: Voice Narration (voice-engine.ts) ]
  - Transforms conversational Script into text-to-speech marked dialogue sheets.
                     │
                     ▼
[ Phase 8: Subtitle Draft (subtitle-engine.ts) ]
  - Formats synchronized timing tracks in raw .SRT markup lines.
                     │
                     ▼
[ Phase 9: Render Manifest (manifest-engine.ts) ]
  - Maps media assets, overlays, audios, and resolutions into JSON arrays.
                     │
                     ▼
[ Publishing Queue Integration (queue-db.ts) ]
  - Enqueues video package directly into active scheduler queue.
```

---

## 2. Progress and Timing Calculation

- **Stage Progress Calibration**:
  1. Initialization: 5%
  2. Trend Analysis: 11%
  3. Topic Research: 22%
  4. Content Idea: 33%
  5. Script Generation: 44%
  6. SEO Optimization: 55%
  7. Thumbnail Prompt: 66%
  8. Voice Narration: 77%
  9. Subtitle Draft: 88%
  10. Render Manifest: 95%
  11. Queue Integration: 98%
  12. Completed: 100%

- **Total Duration tracking**: Spans from initial dispatcher request to final database write in milliseconds. Displays on dashboard as precise floating-point seconds.
