# Sprint B1.2 — WebSocket Instance Inventory

**Document ID:** `56_WEBSOCKET_INSTANCE_INVENTORY.md`  
**Audit Target:** Complete Workspace & Dependency Inventory of WebSocket Constructors  
**Status:** **AUDITED & COMPLETED**  
**Date:** July 27, 2026  

---

## 1. Executive Summary

As required by Phase 1 of Sprint B1.2, an exhaustive workspace and dependency audit was performed across all application files (`src/`), custom backend modules (`server/`), configuration files (`vite.config.ts`), and injected runtime client scripts (`node_modules/vite/dist/client/client.mjs`).

This document records the complete, unredacted inventory of every WebSocket instance, constructor, and transport wrapper detected in the environment.

---

## 2. Master WebSocket Instance Inventory

| Instance ID | Location / File Path | Line No. | Owner / Constructor | Creation Trigger | Disposal Policy | Reconnect Logic |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WS-001** | `node_modules/vite/dist/client/client.mjs` | Line 443 & 815 | `@vite/client` HMR Client (`new WebSocket(...)`) | Script execution on `index.html` load | Closes on page unload or network reset | Internal Vite retry loop with backoff |
| **WS-002** | `src/utils/websocket-client.ts` | Line 97 | `ResilientWebSocketClient` (`new WebSocket(url)`) | Uninstantiated (Dormant enterprise utility class) | Teardown via `safeCloseWebSocket` guard | Exponential backoff (max 10 attempts, 1s–30s) |
| **WS-003** | `server.ts` | Line 576 | Express HTTP Server `server.on("upgrade")` | Incoming HTTP 101 Upgrade request | Destroyed via `socket.destroy()` or passed to Vite | Managed by Node.js TCP socket layer |

---

## 3. Detailed Component Breakdown

### WS-001: Vite HMR Client Transport
- **Constructor:** `new WebSocket(`${socketProtocol}://${directSocketHost}?token=${wsToken}`, "vite-hmr")`
- **Location:** `node_modules/vite/dist/client/client.mjs` (Line 815)
- **Created By:** Injected Vite dev server client script (`/@vite/client`) automatically imported during development mode.
- **Destroyed By:** Browser window navigation/unload or server connection drop.
- **Lifecycle & ReadyState:** Attempts connection to `ws://localhost:3000/`. When running inside AI Studio sandboxed container proxy where HMR WebSocket upgrades are blocked (with `DISABLE_HMR=true`), socket closes before reaching `readyState === 1 (OPEN)`.

### WS-002: Application Resilient WebSocket Utility (`websocket-client.ts`)
- **Constructor:** `new WebSocket(this.url)`
- **Location:** `src/utils/websocket-client.ts` (Line 97)
- **Created By:** `ResilientWebSocketClient.getInstance()`. Note: This module is **not** imported or invoked anywhere in the active React frontend components.
- **Safety Guards:** Uses state-aware `safeCloseWebSocket` helper to ensure `.close()` is never called while `readyState === 0 (CONNECTING)`.

### WS-003: Express Dev Upgrade Delegate (`server.ts`)
- **Handler:** `server.on("upgrade", (request, socket, head) => ...)`
- **Location:** `server.ts` (Line 576)
- **Delegation:** Delegates incoming HTTP Upgrade requests to `viteDevServer.ws.handleUpgrade`.
