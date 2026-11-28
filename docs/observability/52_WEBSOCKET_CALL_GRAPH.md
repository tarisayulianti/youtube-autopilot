# Sprint B1.1 — WebSocket Call Graph & Lifecycle Trace

**Document ID:** `52_WEBSOCKET_CALL_GRAPH.md`  
**Audit Target:** End-to-End WebSocket Lifecycle & Event Handling Call Graph  
**Status:** **AUDITED & VERIFIED**  
**Date:** July 27, 2026  

---

## 1. Complete WebSocket Inventory & Lifecycle Table

| Component / Layer | Constructor / Location | Owner / Hook | Reconnect Policy | Disposal Policy | ReadyState Handlers |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Vite Dev HMR Client** | `new WebSocket(...)` in `/@vite/client` | Vite HMR Transport | Exponential backoff (Vite default) | Explicit disconnect on page unload | Handled via `viteDevServer.ws.handleUpgrade` in `server.ts` |
| **Enterprise WS Client** | `new WebSocket(url)` in `src/utils/websocket-client.ts` | `ResilientWebSocketClient` Singleton | Exponential backoff (max 10 attempts, 1s-30s) | Clean teardown via `safeCloseWebSocket` | Guarded against pre-open `.close()` calls |

---

## 2. Server-Side Upgrade Call Graph (`server.ts`)

```
[HTTP Upgrade Request (ws://localhost:3000/)]
                       │
                       ▼
           Node.js http.Server ("upgrade")
                       │
                       ▼
          server.on("upgrade", (req, socket, head))
                       │
      ┌────────────────┴────────────────┐
      │ Is viteDevServer.ws available?   │
      └────────────────┬────────────────┘
             YES       │        NO
        ┌──────────────┴──────┐   └──► socket.destroy()
        ▼                     ▼
  viteDevServer.ws.handleUpgrade(req, socket, head, cb)
        │
        ▼
  viteDevServer.ws.emit("connection", client, req)
        │
        ▼
  HTTP/1.1 101 Switching Protocols
        │
        ▼
  Browser WebSocket readyState -> OPEN (1)
```

---

## 3. Client-Side Safe Disconnect Call Graph (`websocket-client.ts`)

```
[safeCloseWebSocket(socket, reason)]
                 │
                 ▼
     Is socket.readyState CONNECTING (0)?
      ┌──────────┴──────────┐
 YES  ▼                     ▼  NO
Defer close to onopen    Is readyState OPEN (1)?
socket.onopen = () =>     ┌───────┴───────┐
  socket.close(...)    YES│               │NO
                          ▼               ▼
                   socket.close(...)   Nullify handlers
```
