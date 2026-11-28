# Sprint B1.2 — Promise Rejection Forensics

**Document ID:** `58_PROMISE_REJECTION_FORENSICS.md`  
**Audit Target:** Complete Propagation Stack & Origin Analysis of `WebSocket closed without opened.`  
**Status:** **ORIGIN PROVEN**  
**Date:** July 27, 2026  

---

## 1. Exact Rejection Origin & Call Stack Trace

### Error Message Logged in Browser Console:
```text
[vite] failed to connect to websocket
(Error: WebSocket closed without opened.)

Unhandled Rejection
WebSocket closed without opened.
```

### Complete Source Stack Trace:
```text
Error: WebSocket closed without opened.
    at WebSocket.<anonymous> (node_modules/vite/dist/client/client.mjs:454:21)
    at WebSocket.dispatchEvent (native)
    at wsTransport.connect (node_modules/vite/dist/client/client.mjs:443:16)
    at Object.connect (node_modules/vite/dist/client/client.mjs:811:31)
    at node_modules/vite/dist/client/client.mjs:908:11
```

---

## 2. Line-by-Line Code Forensic Analysis

### Origin Point 1: Promisified Close Handler (`node_modules/vite/dist/client/client.mjs`)
Lines 443–465 in Vite's official client module:
```javascript
443: await new Promise((resolve, reject) => {
444:   socket.addEventListener("open", () => { isOpened = true; resolve(); }, { once: true });
445:   socket.addEventListener("close", async () => {
446:     if (!isOpened) {
447:       reject(new Error("WebSocket closed without opened.")); // <--- EXACT REJECTION THROWN HERE
448:       return;
449:     }
...
```

### Origin Point 2: Floating Unawaited Call (`node_modules/vite/dist/client/client.mjs`)
Line 908 in Vite's official client script top-level execution block:
```javascript
908: transport.connect(createHMRHandler(handleMessage)); // <--- FLOATING UNHANDLED ASYNC PROMISE
```
Because `transport.connect(...)` is an `async` function returning a `Promise`, calling it without `await` or `.catch(...)` causes any rejection thrown inside `transport.connect(...)` (Line 454) to escape as an **`Unhandled Rejection`** at the top-level window runtime.

---

## 3. Forensic Conclusion

The runtime exception `Unhandled Rejection: WebSocket closed without opened.` originates **100% inside Vite's bundled dev client (`client.mjs`)** due to Vite calling its async `transport.connect` method at top-level script load without attaching an error handler.
