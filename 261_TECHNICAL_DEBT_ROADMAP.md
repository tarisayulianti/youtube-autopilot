> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 261 - TECHNICAL DEBT ROADMAP

## Executive Summary
This document provides a prioritized remediation roadmap for resolving technical debt, oversized components, duplicate logic, and unreferenced files detected during Sprint C6.0.10.

---

## 1. Prioritized Remediation Backlog

### P0 — Critical Priority (System Risk & Code Size)
| ID | Problem / Item | Impact | Estimated Risk | Refactor Cost | Target Sprint | Dependencies |
|----|----------------|--------|----------------|---------------|---------------|--------------|
| **TD-01** | **Monolithic UI Component (`PublishingAutopilotTab.tsx`)** | File size at 1,828 lines creates generation/editing risk and reduces maintainability. | Low | 3 hours | Sprint C6.1 | None |
| **TD-02** | **Monolithic UI Component (`ExecutiveKPICommandCenterDashboard.tsx`)** | File size at 1,099 lines with inline chart containers. | Low | 2 hours | Sprint C6.1 | None |

---

### P1 — High Priority (Structural & Architecture Cleanup)
| ID | Problem / Item | Impact | Estimated Risk | Refactor Cost | Target Sprint | Dependencies |
|----|----------------|--------|----------------|---------------|---------------|--------------|
| **TD-03** | **Monolithic Connector Adapter (`enterprise-state-adapter.ts`)** | 813-line file handling 6 provider schemas. | Medium | 2.5 hours | Sprint C6.2 | TD-01 |
| **TD-04** | **Duplicated Executive Decision Storage Handlers** | `executive-db.ts` and `strategy-db.ts` re-implement decision read/write logic. | Medium | 1.5 hours | Sprint C6.2 | None |
| **TD-05** | **Duplicated Gemini Client Instantiation** | `server/gemini.ts` and `content-factory/gemini-helper.ts` both instantiate `GoogleGenAI`. | Low | 1 hour | Sprint C6.2 | None |

---

### P2 — Medium Priority (Unused Code & Helper Consolidation)
| ID | Problem / Item | Impact | Estimated Risk | Refactor Cost | Target Sprint | Dependencies |
|----|----------------|--------|----------------|---------------|---------------|--------------|
| **TD-06** | **Unreferenced Server Files (20 files)** | Dead code cluttering server directories. | Low | 1.5 hours | Sprint C6.3 | None |
| **TD-07** | **Shared UI Component Library** | Duplicate badge formatters (`getScoreColor`, `getSeverityBadge`, `MetricGauge`). | Low | 2 hours | Sprint C6.3 | None |
| **TD-08** | **Unified OAuth Redirect Builder** | Duplicate `getCallbackRedirectUri` in Google and YouTube routes. | Low | 1 hour | Sprint C6.3 | None |

---

### P3 — Low Priority (Standards & Configuration)
| ID | Problem / Item | Impact | Estimated Risk | Refactor Cost | Target Sprint | Dependencies |
|----|----------------|--------|----------------|---------------|---------------|--------------|
| **TD-09** | **Centralized Server Configuration** | Hardcoded polling intervals & retry constants in worker files. | Low | 1 hour | Sprint C6.4 | None |
| **TD-10** | **Structured JSON Logger** | Replace loose `console.log` statements with structured JSON logs. | Low | 2 hours | Sprint C6.4 | None |

---

## 2. Execution Summary & Total Effort
- **Total Estimated Remediation Effort**: ~17.5 Developer Hours across Sprints C6.1 to C6.4.
- **Risk Assessment**: Extremely low risk. All refactorings are non-breaking and maintain belum terverifikasi.
