# Executive Command Center — Hidden, Merged, and Sub-Tab Feature Mapping

**Document ID:** `104_HIDDEN_OR_MERGED_FEATURES.md`  
**Audit Target:** Architecture Mapping Explaining Sidebar Organization, Sub-Tabs, and Merged Dashboard Viewports  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 28, 2026  

---

## 1. Sidebar Architecture & Categorization Logic

The platform organizes 54 active sidebar menu items into 6 functional domain groups. To maintain clean navigation while supporting 48 distinct dashboard components, certain specialized features are grouped into domain-specific sub-tabs or consolidated viewports.

---

## 2. Location Analysis for Core Documented Features

Questions often arise regarding why features like **Prediction Center**, **Recommendations Engine**, **Capital Authority**, and **Alerts & Webhooks** appear in specific sidebar groups rather than the top Executive Command Center. Below is the source-code verified breakdown:

### 2.1 Prediction Center (`prediction`)
* **Sidebar Group:** Group 5 — Content & Channel Operations
* **Sidebar Label:** `Prediction Center`
* **Route Key:** `prediction`
* **Component:** `PredictionCenterTab.tsx`
* **Reasoning:** Prediction modeling evaluates video-level title, duration, and CTR metrics prior to publishing. It is categorized under Content Operations alongside Content Factory and SEO Intelligence.

---

### 2.2 Recommendations Engine (`recommendations`)
* **Sidebar Group:** Group 5 — Content & Channel Operations
* **Sidebar Label:** `Recommendations Engine`
* **Route Key:** `recommendations`
* **Component:** `RecommendationsTab.tsx`
* **Reasoning:** Recommendations directly drive content creation workflows (script generation, thumbnail adjustments). It is placed in Content Operations for seamless operator workflow.

---

### 2.3 Capital Authority (`revenue-capital`)
* **Sidebar Group:** Group 4 — Revenue & Capital Authority
* **Sidebar Label:** `Capital Authority`
* **Route Key:** `revenue-capital`
* **Component:** `RevenueCapitalAuthorityDashboard.tsx`
* **Reasoning:** Financial ledgers, double-entry accounting, and budget disbursements belong to the dedicated Revenue & Capital Governance group alongside Revenue Intelligence and Master Reconciliation.

---

### 2.4 Alerts & Webhooks (`alerts`)
* **Sidebar Group:** Group 5 — Content & Channel Operations
* **Sidebar Label:** `Alerts & Webhooks`
* **Route Key:** `alerts`
* **Component:** `AlertsTab.tsx`
* **Reasoning:** Alerts monitor automated publishing events and model drift logs from content operations. Placing it in Content Operations allows operators to configure Slack/Discord hooks alongside publishing tools.

---

## 3. Merged and Consolidated Sub-Components

In addition to primary sidebar entries, several utility components exist as embedded sub-views inside parent dashboards:

| Hidden / Embedded Component | Parent Dashboard Component | Access Trigger in Parent UI |
| :--- | :--- | :--- |
| `DecisionIntelligenceDashboard.tsx` | `ExecutiveIntelligenceDashboard.tsx` | Click "Deep Decision Tree" tab in Executive Intelligence. |
| `ExecutionSimulatorDashboard.tsx` | `ExecutionCenterDashboard.tsx` | Click "Simulate Action Execution" button in Execution Center. |
| `GovernanceDriftDetectorDashboard.tsx` | `StrategicPolicyDashboard.tsx` | Click "Policy Drift Alerts" panel in Strategic Policy. |
| `OptimizationCandidateDashboard.tsx` | `RevenueSelfOptimizationBlueprintDashboard.tsx` | Click "View Optimization Candidates" button. |
| `TwinSimulationDashboard.tsx` | `ChannelTwinDashboard.tsx` | Click "Run Monte Carlo Growth Simulation" in Channel Twin. |

---

## 4. Verification Summary

All documented platform capabilities exist in code and are accessible to operators either as direct sidebar navigation items or as embedded sub-views within domain dashboards. Zero features are lost or orphaned in the codebase.
