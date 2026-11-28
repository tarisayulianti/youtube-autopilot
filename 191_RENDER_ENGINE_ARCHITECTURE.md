# RENDER ORCHESTRATION ENGINE ARCHITECTURE

This document establishes the architecture for the **AI Render Orchestration Engine**, a critical pipeline layer converting media assets into fully composited video streams.

## 1. Core Objectives
The Render Orchestration Engine coordinates and compiles multi-track visual, acoustic, and text assets into a single cohesive video package:
*   **Asset Alignment**: Reconciles varying timings and schedules transitions.
*   **Layer Compositing**: Renders dynamic backgrounds, visual overlays, and watermarks into frame sequences.
*   **Acoustic Multiplexing**: Overlays and mixes narrator audio commentaries and synthesized background synths.
*   **Timed Text Overlaying**: Synchronizes subtitle tracks with accurate cue points and neon aesthetic glow styles.

## 2. Block Diagram Layout
The Render Engine connects completed Media Asset items to a ready publishable video package:

```
+-------------------------------------------------------+
|                 1. Media Asset Registry               |
|      (Dynamic Thumbnail | Voice Track | WebVTT cues)   |
+-------------------------------------------------------+
                            |
                            v
+-------------------------------------------------------+
|                  2. Timeline Builder                  |
|     (Synchronizes times, maps layers, lays out cuts)  |
+-------------------------------------------------------+
                            |
                            v
+-------------------------------------------------------+
|                  3. Scene Composer                    |
|      (Applies GLSL shaders, backgrounds, & outslates) |
+-------------------------------------------------------+
                            |
                            v
+-------------------------------------------------------+
|               4. Render Engine Dispatcher              |
|   (Compiles multi-phase WebGL frame buffers & logs)   |
+-------------------------------------------------------+
                            |
                            v
+-------------------------------------------------------+
|                 5. Render Registry Storage            |
|       (Tracks history states & maps local CDN MP4)    |
+-------------------------------------------------------+
```

## 3. Modular Responsibilities
All components reside in `/server/modules/render-engine/`:
1.  `timeline-builder.ts`: Sets timeline boundaries, maps audio loops, and segments visual scenes.
2.  `scene-composer.ts`: Incorporates GLSL background patterns, logo overlays, and social call-to-actions.
3.  `render-engine.ts`: Manages multi-stage task dispatch and asynchronous simulation runs.
4.  `render-storage.ts`: Saves log histories and active task structures inside `app_db.json`.
5.  `render-health.ts`: Exposes CPU metrics and G-Engine driver limits.
6.  `render-routes.ts`: Publishes a full suite of administrative REST endpoints.
