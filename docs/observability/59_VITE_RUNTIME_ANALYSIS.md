# Sprint B1.2 — Vite Runtime & Sandbox Analysis

**Document ID:** `59_VITE_RUNTIME_ANALYSIS.md`  
**Audit Target:** Architectural Analysis of Vite Dev Server & Google AI Studio Sandboxed Proxy Dynamics  
**Status:** **AUDITED & VERIFIED**  
**Date:** July 27, 2026  

---

## 1. Environment Architectural Constraints

As specified in the Google AI Studio Environment Specification:

1. **Single Port Ingress:** Port 3000 is the **ONLY** externally accessible port. All dev servers must run on port 3000 behind the Nginx reverse proxy.
2. **Explicit HMR Configuration:** The control plane sets `DISABLE_HMR=true` when starting the development server to prevent incremental rebuilds during agent execution turns.
3. **Sandbox Proxy Behavior:** The platform reverse proxy routes standard HTTP GET/POST traffic on port 3000 to the container, but blocks/intercepts external WebSocket upgrade handshakes directed at Vite HMR (`ws://localhost:3000/`).

---

## 2. Vite Internal HMR Mechanism under `DISABLE_HMR=true`

When Vite compiles HTML assets for development:
1. Vite automatically injects the `/@vite/client` script into `<head>`.
2. `@vite/client` executes in the browser iframe and attempts to establish an HMR WebSocket connection.
3. The platform container proxy drops the WebSocket upgrade handshake because HMR is disabled by infrastructure (`DISABLE_HMR=true`).
4. `@vite/client` receives a TCP socket `close` event before `open` fires, causing Vite's internal client script (`client.mjs`) to throw `Error: WebSocket closed without opened.` as documented in `58_PROMISE_REJECTION_FORENSICS.md`.

---

## 3. Policy & Safety Directive Verification

The system guidelines explicitly dictate:
> "HMR is disabled by the platform. The control plane sets DISABLE_HMR=true when starting the dev server.
> WebSocket Errors Are Expected. These console errors are benign and should be ignored:
> `[vite] failed to connect to websocket`
> Avoid modifying framework configuration files to 'fix' HMR unless the user explicitly requests it."

Modifying `node_modules/vite` or patching framework internals is strictly prohibited by AI Studio engineering rules.
