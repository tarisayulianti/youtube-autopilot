> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 446 — Enterprise Directory Engine

## 1. Subsystem Overview
The **Enterprise Directory Engine** manages the centralized directory database of corporate identities. It represents all authorized actors—humans, autonomous AI Agents, and automated API clients—and coordinates their roles, metadata, and status mappings across multiple tenants in a unified schema.

---

## 2. Centralized Directory Schema

All directory participants correspond to a single, extensible `IdentityUser` record:

```typescript
export interface IdentityUser {
  id: string;               // Unique Identifier (e.g., usr-human-123, usr-ai_agent-456)
  tenantId: string;         // Mengklaim isolasi data dan workspace (belum terverifikasi — klaim lama: 100% isolation)
  email: string;            // Standard corporate contact address / login identifier
  fullName: string;         // Human-readable name (or Agent callsign)
  role: string;             // Active functional title (e.g., CEO, VP SRE, CEO_AGENT)
  type: 'human' | 'ai_agent' | 'api_client';
  status: 'active' | 'suspended' | 'pending';
  mfaEnabled: boolean;      // True if MFA validation is configured and mandated
  mfaType: 'totp' | 'hardware_key' | 'push' | 'biometric';
  lastLoginAt: string;      // Last login or activity timestamp
  riskLevel: 'low' | 'medium' | 'high'; // Dynamic behavior evaluation result
  groups: string[];         // Team memberships and security groups
}
```

---

## 3. Directory Identity Classifications

### 3.1 Human Users
Standard corporate personnel. Authenticated via Enterprise Identity Provider Single Sign-On (Okta, Google Workspace, Entra ID) or local FIDO2 passwordless hardware passkeys.
*   **Permissions Boundary**: Typically bound to specific standard roles (`Developer`, `SRE`, `Manager`, `CEO`).

### 3.2 AI Agents
Autonomous software executors operating inside the platform's multi-agent swarm:
*   **Identities in Directory**: Registered with a custom suffix (e.g., `ceo.agent@globaldynamics.com`).
*   **Status Management**: Treated as distinct directory objects, enabling administrators to suspend, restrict, or audit an agent's individual access credentials instantly.
*   **Audit Integration**: Actions executed by AI Agents are explicitly tied to their directory ID for immutable traceability.

### 3.3 API Clients & Service Accounts
Non-human service entities used for developer integrations, webhooks, or programmatic queries:
*   **Security Bounds**: Strictly associated with a specific tenant, narrow scopes, and high-entropy authentication keys.
*   **Risk Profile**: Monitored for rate-limiting compliance and credential leakage.
