> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# EAOS v2 Extension SDK & Plugin Runtime

Welcome to the **EAOS v2 Extension SDK & Plugin Runtime** documentation. This isolated module provides a highly secure, deterministic, and failure-isolated runtime contract for registering, loading, and managing third-party extensions, connectors, and adapters without modifying or destabilizing the frozen EAOS core kernel.

---

## 1. SDK Architecture

The extension architecture is decoupled from the core kernel via the **Adapter Pattern** and an **asynchronous sandbox boundary**. It consists of several primary isolated packages:

```
                      +------------------------------------------+
                      |         EAOS v2 Core Runtime             |
                      +------------------------------------------+
                                           │
             Subscribes to                 │ Triggers actions via
             lifecycle events              │ programmatic loader
                                           ▼
  +──────────────────────────────────────────────────────────────────────────+
  |                        Extension SDK Boundaries                          |
  |                                                                          |
  |  +─────────────────────────+                   +───────────────────────+ |
  |  |     ExtensionLoader     | ────────────────> |   ExtensionSandbox    | |
  |  |  (Discovery, Dependency) |                   |  (Security Boundary)  | |
  |  +─────────────────────────+                   +───────────────────────+ |
  |               │                                            │             |
  |               ▼ Instantiates                               ▼ Intercepts  |
  |  +─────────────────────────+                   +───────────────────────+ |
  |  |    BaseExtension        | <──────────────── |   ExtensionContext    | |
  |  |  (Lifecycle & States)   |                   |  (Resources, Logger)  | |
  |  +─────────────────────────+                   +───────────────────────+ |
  |               │                                            │             |
  |               ▼ Publishes                                  ▼ Registers   |
  |  +─────────────────────────+   +───────────────────────────────────────+ |
  |  |       EventBridge       |   |       Registries (Service, Hook)      | |
  |  |   (Lifecycle Events)    |   |     (Cross-plugin collaboration)      | |
  |  +─────────────────────────+   +───────────────────────────────────────+ |
  +──────────────────────────────────────────────────────────────────────────+
```

---

## 2. Extension Lifecycle

All plugins implement a state machine that progresses through strict, validated lifecycle transitions under `ExtensionLifecycleValidator`:

| State | Allowed Transitions | Description |
| :--- | :--- | :--- |
| **UNINSTALLED** | `INSTALLED` | Original state before setup. No memory footprint. |
| **INSTALLED** | `CONFIGURED`, `UNINSTALLED` | Validated manifest and registered constructors. |
| **CONFIGURED** | `ENABLED`, `UNINSTALLED`, `CONFIGURED` | Received and loaded contextual variables, lazy logger initiated. |
| **ENABLED** | `DISABLED`, `ERROR` | Background processes, services, and hooks actively listening/running. |
| **DISABLED** | `ENABLED`, `CONFIGURED`, `UNINSTALLED` | Stopped background timers and listening triggers; registers remains compiled. |
| **ERROR** | `DISABLED`, `CONFIGURED`, `UNINSTALLED` | Intercepted system error or crash. Isolated safely. |

---

## 3. Manifest Format

Every extension is identified by a declarative `manifest.json` located inside its root folder.

```json
{
  "id": "com.eaos.starter",
  "name": "Starter Example Plugin",
  "version": "1.0.0",
  "vendor": "EAOS Corp",
  "description": "A minimal reference extension to demonstrate the complete EAOS SDK contract.",
  "entry": "StarterExtension.ts",
  "permissions": [
    "network:api.github.com",
    "secret:STRIPE_API_KEY",
    "fs:/app/applet/data",
    "event:extension.starter.heartbeat",
    "capability:metrics"
  ],
  "events": [
    "extension.starter.heartbeat"
  ],
  "healthChecks": [
    "ping_check"
  ],
  "dependencies": {
    "com.eaos.dependency": "1.0.0"
  },
  "compatibility": "*",
  "minimumEAOSVersion": "2.0.0"
}
```

---

## 4. Permissions & Security Boundary

To protect the core system and maintain **Zero-Trust** hygiene, extensions are isolated inside the `ExtensionSandbox`. An extension must declare its required permissions explicitly in its manifest:

* **Network Access**: Checked via `network:domain.com`. The sandbox rejects any TCP/HTTP requests to domains that do not match the declared whitelist.
* **Secret Access**: Restricts variable reading via `secret:VARIABLE_NAME`. If a plugin tries to read `process.env` keys that are not whitelisted, the sandbox throws a `Security Violation` exception.
* **Filesystem Access**: Enforced via `fs:path`. Blocks relative or absolute reading of files outside explicitly declared sub-directories.
* **Capabilities**: Expresses authority to access other internal platform resources or query third-party plugins.

---

## 5. Service & Hook Registries

Plugins can register capabilities to the shared **Service Registry** or plug callbacks into the **Hook Registry** to allow other parts of the ecosystem to communicate safely:

```ts
// Service Registration
this.context.registerService('analytics-service', {
  getStats: () => ({ users: 15000 })
});

// Hook Registration (before, after, around)
this.context.registerHook('system.startup', 'after', async (ctx) => {
  this.context.logger.info('System is fully loaded!', ctx);
});
```

---

## 6. Event Bridge

Standardized lifecycle events are published onto the `EventBridge` as soon as transitions complete:

* `extension.installed`
* `extension.uninstalled`
* `extension.enabled`
* `extension.disabled`
* `extension.error`
* `extension.health.updated`
* `extension.configuration.changed`

---

## 7. Development Rules & Policy

1. **Strict Core Isolation**: Never modify `/server/core/**`.
2. **Backward Compatibility**: Ensure belum terverifikasi of existing REST endpoints.
3. **Additive Modules**: Add all extensions as isolated folders under `/server/extensions/`.
4. **Failure Isolation**: Wrap all custom hook execution loops inside `try...catch` handlers so plugin failures are contained.
