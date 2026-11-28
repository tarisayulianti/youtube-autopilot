# AI MEDIA ASSET GENERATION ENGINE ARCHITECTURE

This document establishes the architecture for the **AI Media Asset Generation Engine**, extending the autonomous publishing pipeline.

## 1. Core Objectives
The Media Asset Generation Engine converts semantic/conceptual content synthesized by the **AI Content Factory** (e.g., thumbnail prompts, voice scripts, subtitle drafts) into concrete, high-fidelity media assets:
*   **Visual Assets**: Dynamic, brand-coherent thumbnails utilizing high-contrast vector composition and real-time custom titles.
*   **Acoustic Assets**: Speech commentary audio narration synthesized from voice script drafts.
*   **Timed Text Assets**: Perfectly timed subtitle timeline tracks compiled in standardized formats (SRT/WebVTT).

## 2. Structural Placement in Autopilot Pipeline
The Media Engine acts as an intermediate compiler between the conceptual phase and the active queue phase:

```
+-----------------------------------------------------------+
|                   1. AI Content Factory                   |
| (Trend -> Research -> Idea -> Script -> SEO Optimization) |
+-----------------------------------------------------------+
                             |
                             v
+-----------------------------------------------------------+
|             2. AI Media Asset Generation Engine           |
|  (Thumbnail Renderer | Voice Renderer | Subtitle Renderer) |
+-----------------------------------------------------------+
                             |
                             v
+-----------------------------------------------------------+
|                  3. Media Asset Registry                  |
|     (Durable Storage Registry in Consolidated DB state)    |
+-----------------------------------------------------------+
                             |
                             v
+-----------------------------------------------------------+
|               4. Render Manifest Formulation              |
|        (Dynamic binding of timeline asset pointers)       |
+-----------------------------------------------------------+
                             |
                             v
+-----------------------------------------------------------+
|                  5. Publishing Queue Engine               |
|      (Pushed for autonomous publishing and validation)    |
+-----------------------------------------------------------+
```

## 3. Modular Separation of Concerns
The engine resides in `/server/modules/media-assets/` and is partitioned into these isolated modules:
1.  `thumbnail-renderer.ts`: Direct vector generator compiling aesthetic dark luxury tech SVGs using theme-based palettes and custom titles.
2.  `voice-renderer.ts`: Speech synthesis controller, calculating voice pacing and binding to public-domain commentary preview audio loops.
3.  `subtitle-renderer.ts`: Parser formatting raw sentences into standard timed SubRip (.SRT) and WebVTT (.VTT) blocks.
4.  `asset-storage.ts`: Persistent storage registry layer interacting with the local JSON/memory database.
5.  `asset-engine.ts`: Core pipeline orchestrator linking finished Content Factory jobs to automatic media compilation cycles.
6.  `media-routes.ts`: REST API router mounting administrative controllers under `/api/media-assets`.
