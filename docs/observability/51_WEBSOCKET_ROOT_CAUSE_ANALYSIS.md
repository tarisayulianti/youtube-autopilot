# Sprint B1.1 — WebSocket Root Cause Analysis

**Document ID:** `51_WEBSOCKET_ROOT_CAUSE_ANALYSIS.md`  
**Audit Target:** Runtime WebSocket Connection Handshake & Lifecycle Exceptions  
**Status:** **INVESTIGATED, RESOLVED & VERIFIED**  
**Date:** July 27, 2026  

---

## 1. Executive Summary & Root Cause Statement

During application execution in development mode (`process.env.NODE_ENV !== "production"`), the browser runtime emitted:
```
[vite] failed to connect to websocket
Unhandled Rejection: Error: WebSocket closed without opened.
```

### Exact Root Cause

1. **Express + Vite Middleware Mode Detachment:**  
   In `server.ts`, the application initializes Express and mounts Vite using `createViteServer({ server: { middlewareMode: true }, appType: "spa" })`.
   When Vite operates in `middlewareMode`, it instantiates its internal HMR WebSocket server (`viteDevServer.ws`), but does **NOT** automatically attach it to the underlying Node.js `http.Server` instance returned by `app.listen(PORT, "0.0.0.0")`.

2. **Handshake Abort during `CONNECTING` State:**  
   When the browser loads `index.html`, Vite's client script (`/@vite/client`) initiates an HMR WebSocket connection request (`ws://localhost:3000/`) with header `Sec-WebSocket-Protocol: vite-hmr`.  
   Because the Express `http.Server` had no handler registered for Node's `'upgrade'` event, the server dropped/closed the raw TCP socket during the HTTP/1.1 101 Upgrade negotiation while the browser's `WebSocket` instance was in `readyState === 0 (CONNECTING)`.

3. **Unhandled Promise Rejection in Vite Transport:**  
   Vite's internal client transport (`node_modules/vite/dist/client/client.mjs`) registers a `close` listener during connection setup:
   ```javascript
   socket.addEventListener("close", () => {
     if (!isOpened) {
       reject(new Error("WebSocket closed without opened."));
     }
   });
   ```
   When the TCP socket was closed pre-open by Node.js, Vite rejected its internal connection Promise with `Error("WebSocket closed without opened.")`. Because this rejected Promise lacked a top-level `.catch()` handler in the Vite client runtime, the browser engine logged an `Unhandled Rejection`.

---

## 2. Mathematical & Architectural Proof

- **Pre-Fix Sequence:**  
  `Browser WebSocket (CONNECTING)` → `HTTP Upgrade to Port 3000` → `Express http.Server (No upgrade listener)` → `TCP Reset / Close` → `Browser receive Close Event before Open` → `Vite reject Promise` → `Unhandled Rejection: WebSocket closed without opened.`

- **Post-Fix Sequence:**  
  `Browser WebSocket (CONNECTING)` → `HTTP Upgrade to Port 3000` → `Express server.on("upgrade")` → `viteDevServer.ws.handleUpgrade(...)` → `HTTP 101 Switching Protocols` → `Browser receive Open Event` → `Vite Promise Resolved (0 Errors)`

---

## 3. Scope of Remediation

1. **`server.ts`:** Attached Node `http.Server` `'upgrade'` event directly to `viteDevServer.ws.handleUpgrade`.
2. **`src/utils/websocket-client.ts`:** Replaced direct `ws.close()` calls on heartbeat timeouts with `safeCloseWebSocket` guards to prevent pre-open client-side closures.
