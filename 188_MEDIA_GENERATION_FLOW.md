# MEDIA ASSET GENERATION RUNTIME FLOW

This document describes the runtime execution flow of the **AI Media Asset Generation Engine**.

## 1. Automated Pipeline Execution Flow
The automatic orchestration pipeline links conceptual files from the Content Factory directly to active compilations:

1.  **Orchestrator Activation**: An operator triggers compilation on a completed Content Factory Job, or requests an on-demand custom run.
2.  **Synthesis Parallelization**:
    *   **Thumbnail Path**: `renderThumbnail()` is called with the synthesized `thumbnailPrompt`. The engine draws neon vector elements, applies text layers, wraps the result in an SVG format, and outputs a browser-ready base64/data URI string.
    *   **Voice Path**: `renderVoice()` receives the compiled dialogue script. It counts natural conversational pacing, determines duration, and links to an interactive MP3 playback pointer.
    *   **Subtitle Path**: `renderSubtitles()` receives the subtitle narrative, partitions the text into balanced 7-word chunks, calculates timing coordinates based on the pacing pace, and compiles independent SRT and WebVTT outputs.
3.  **Registry Enrollment**: The generated assets are compiled into discrete database entries and appended securely to `mediaAssets` via `createMediaAsset()`.
4.  **Cockpit UI Update**: The React frontend receives the updated registry list via standard HTTP polling, rendering high-contrast SVG bento blocks, a playable audio track console, and copyable timed-text viewports.

## 2. Interactive Pacing Math
To keep synthetic tracks perfectly synchronized:
*   **Conversational speed**: Standard narrative tempo is modeled at approximately **140 words per minute** (~2.3 words per second).
*   **Audio Duration**: Calculated as `Math.max(5, wordsCount / 2.3)`.
*   **Subtitle Cues**: Built by splitting words into blocks of 7, calculating standard timestamps, and mapping each cue sequentially to a `step = totalDuration / chunks.length` timeline.
