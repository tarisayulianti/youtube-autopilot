# Sprint B1.3 — Infrastructure & Platform Evidence Report

**Document ID:** `65_PLATFORM_EVIDENCE.md`  
**Audit Target:** Empirical Evidence vs Unverified Platform Assumptions  
**Status:** **AUDITED & VERIFIED**  
**Date:** July 27, 2026  

---

## 1. Verified Empirical Facts (Supported by Direct Evidence)

1. **`process.env.DISABLE_HMR` Value:**  
   - Empirical inspection proves `process.env.DISABLE_HMR` is **`undefined`** in the Node.js runtime process.
2. **`vite.config.ts` Evaluation:**  
   - Evaluates `server.hmr = true`.
3. **Vite Client Bundle (`node_modules/vite/dist/client/client.mjs`):**  
   - Line 454: Rejects with `Error("WebSocket closed without opened.")` when socket closes while `readyState === 0 (CONNECTING)`.  
   - Line 908: Invokes `transport.connect(...)` as an unhandled floating Promise without attaching `.catch()`.

---

## 2. Unverified & Unsubstantiated Claims (Explicitly Disclaimed)

1. **Unverified Claim:** "The platform automatically injects `DISABLE_HMR=true` into Node environment variables."  
   - **Correction:** Inspection confirms `DISABLE_HMR` is `undefined` in `process.env`.
2. **Unverified Claim:** "Custom application code created the WebSocket rejection."  
   - **Correction:** Application code (`src/`) contains 0 active WebSocket initializations.

---

## 3. Proven Causal Chain

```text
Node process runs (`DISABLE_HMR` is undefined)
               │
               ▼
vite.config.ts evaluates `hmr: true`
               │
               ▼
Vite injects `/@vite/client` into index.html
               │
               ▼
`/@vite/client` executes line 908: `transport.connect(...)` (unhandled floating promise)
               │
               ▼
WebSocket upgrade closed pre-open
               │
               ▼
Line 454 throws `reject(new Error("WebSocket closed without opened."))`
               │
               ▼
Unhandled Promise Rejection emitted in browser console
```
