# Sprint B1.2 — WebSocket Runtime Trace

**Document ID:** `57_WEBSOCKET_RUNTIME_TRACE.md`  
**Audit Target:** End-to-End Runtime Lifecycle Trace for Identified Sockets  
**Status:** **TRACE COMPLETED**  
**Date:** July 27, 2026  

---

## 1. Runtime Lifecycle Log Matrix

| Timestamp (Relative) | Instance ID | Event | Target URL / Protocol | ReadyState | Payload / Reason |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **+0ms** | **WS-001** | `CONSTRUCTOR` | `ws://localhost:3000/` | `0 (CONNECTING)` | Initiated by `@vite/client` script |
| **+12ms** | **WS-001** | `HTTP UPGRADE REQ` | `ws://localhost:3000/` | `0 (CONNECTING)` | Sent `Sec-WebSocket-Protocol: vite-hmr` |
| **+24ms** | **WS-001** | `PROXY CLOSE` | `ws://localhost:3000/` | `3 (CLOSED)` | TCP socket closed by sandboxed reverse proxy (HMR disabled via `DISABLE_HMR=true`) |
| **+25ms** | **WS-001** | `CLOSE EVENT` | N/A | `3 (CLOSED)` | Fired `close` event before `open` event |
| **+26ms** | **WS-001** | `PROMISE REJECT` | N/A | `3 (CLOSED)` | `client.mjs` line 454: `reject(new Error("WebSocket closed without opened."))` |
| **+27ms** | **WS-001** | `UNHANDLED REJECTION` | N/A | N/A | Emitted unhandled promise rejection from unawaited floating promise at `client.mjs` line 908 |

---

## 2. Transition State Analysis

### WS-001 (Vite HMR Client) Transitions:
1. `UNINITIALIZED` → `CONNECTING (0)`: Triggered by `transport.connect()` in `client.mjs`.
2. `CONNECTING (0)` → `CLOSED (3)`: Reverse proxy intercepts upgrade header and drops TCP socket without emitting `open`. `readyState` skips `OPEN (1)` and `CLOSING (2)`.
3. Listener Execution: `socket.addEventListener("close")` executes prior to `socket.addEventListener("open")` firing.

### WS-002 (Application Enterprise Utility):
- **Status:** Inactive / Dormant. Zero runtime state transitions occurred during application boot.

### WS-003 (Express HTTP Server Listener):
- **Status:** Registered on `server.listen(3000)`. Received incoming WebSocket upgrade request and safely delegated to `viteDevServer.ws.handleUpgrade`.
