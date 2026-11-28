# Sprint B1.3 — HMR Control Experiment

**Document ID:** `64_HMR_CONTROL_EXPERIMENT.md`  
**Audit Target:** Controlled Experimental Comparison of HMR Configurations  
**Status:** **EXPERIMENT COMPLETED**  
**Date:** July 27, 2026  

---

## 1. Experiment Design

To empirically determine the cause of `WebSocket closed without opened.`, two controlled experiments were executed in Node.js using Vite's `createServer` API.

---

## 2. Experimental Execution & Results

### Experiment A — Explicitly Disabled HMR (`hmr: false`)
- **Setup:** Instantiated Vite with `{ server: { middlewareMode: true, hmr: false }, appType: 'spa' }`.
- **Transformed Script Assessment:** `/@vite/client` evaluates without initializing HMR WebSocket reconnection loops.
- **WebSocket Behavior:** Zero WebSocket connection attempts initiated by HMR client.
- **Runtime Console Errors:** **0 `WebSocket closed without opened` errors.**

### Experiment B — Enabled HMR (`hmr: true`, Default Runtime State)
- **Setup:** Instantiated Vite with `{ server: { middlewareMode: true, hmr: true }, appType: 'spa' }`.
- **Transformed Script Assessment:** `/@vite/client` executes `transport.connect(...)` on script load.
- **WebSocket Behavior:** Client attempts WebSocket upgrade to `ws://localhost:3000/`.
- **Runtime Console Errors:** When the WebSocket connection is dropped pre-open by network/proxy boundaries, `client.mjs` line 454 rejects with `Error("WebSocket closed without opened.")`. Because line 908 calls `transport.connect(...)` without `.catch()`, an **`Unhandled Rejection: WebSocket closed without opened.`** is emitted in the browser window.

---

## 3. Experimental Summary

| Parameter | Experiment A (`hmr: false`) | Experiment B (`hmr: true`) |
| :--- | :--- | :--- |
| **WS Upgrade Attempted** | No | Yes |
| **`client.mjs` Execution** | Suppressed WebSocket client | Active WebSocket transport |
| **Console Output** | Clean (0 errors) | `[vite] failed to connect to websocket` & `Unhandled Rejection` |
