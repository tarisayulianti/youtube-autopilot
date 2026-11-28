# RENDER ORCHESTRATION PIPELINE FLOW

This document details the multi-phase runtime pipeline flow of the **AI Render Orchestration Engine**.

## 1. Step-by-Step Compilation Phase
Each render task undergoes 6 distinct processing phases:

1.  **PREPARING**: Registers database parameters. Parses linked Content Factory Job structures to find compiled thumbnails, voices, and subtitle assets.
2.  **BUILD_TIMELINE**: Resolves pacing durations, overlays ambient background loops, and computes absolute start/end segment bounds.
3.  **COMPOSING**: Combines timeline objects into a flattened, GLSL-enabled Render Manifest V2.
4.  **RENDERING**: Simulates frame-by-frame asset rasterization and WebGL composite outputs.
5.  **VERIFYING**: Completes target bitrate checks and multiplexes audio narration tracks.
6.  **READY**: Registers the resulting video clip pointer in the local database and makes it available for immediate playback or publishing queue ingestion.

## 2. Dynamic Progression Loop
```
[Start] -> Preparing (5%) -> Timeline (15%) -> Composing (35%) -> Rendering (55%-85%) -> Verifying (90%) -> Ready (100%)
```
At any point, a pipeline fault (such as a missing voice file or malformed subtitles) will transition the state to `FAILED`, logging exact debugger logs in the history panel.
