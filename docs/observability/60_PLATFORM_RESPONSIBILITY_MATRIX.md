# Sprint B1.2 — Platform Responsibility Matrix

**Document ID:** `60_PLATFORM_RESPONSIBILITY_MATRIX.md`  
**Audit Target:** Component-by-Component Responsibility Matrix for WebSocket Handshake Errors  
**Status:** **AUDITED & COMPLETED**  
**Date:** July 27, 2026  

---

## 1. Responsibility Matrix

| Component Layer | Tested Role | Has Bugs in App Code? | Responsible for `WebSocket closed without opened`? | Primary Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Application Code (`src/`)** | React UI & Business Logic | **NO** | **NO** | Zero application components invoke `new WebSocket(...)`. Utility `websocket-client.ts` is uninstantiated and guarded. |
| **Custom Express Server (`server.ts`)** | API Routes & Static Fallback | **NO** | **NO** | Implements `server.on("upgrade")` and delegates to Vite. Serves HTTP traffic cleanly. |
| **Vite Dev Server (`client.mjs`)** | Injected Dev HMR Client | **NO** | **YES (Code Origin)** | `client.mjs` line 908 calls async `transport.connect()` as an unhandled floating promise, emitting `Unhandled Rejection` on close. |
| **Google AI Studio Sandbox Proxy** | Cloud Run Nginx Ingress | **NO** | **YES (Environment Policy)** | Proxy intentionally restricts external WebSocket HMR upgrades on port 3000 as `DISABLE_HMR=true` is set by platform control plane. |

---

## 2. Summary of Findings

1. **Application Code (`src/`) Responsibility:** 0%
2. **Backend Server (`server.ts`) Responsibility:** 0%
3. **Vite Development Client (`client.mjs`) Responsibility:** 50% (Origin of unhandled promise rejection in JS runtime)
4. **Platform Sandbox Environment Responsibility:** 50% (Origin of blocked HMR WebSocket handshake due to `DISABLE_HMR=true` policy)
