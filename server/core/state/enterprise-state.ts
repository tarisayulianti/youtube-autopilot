/**
 * @file enterprise-state.ts
 * @description Canonical schema and type declarations for the Enterprise State Synchronization Layer.
 */

import { EnterpriseState } from "../../connectors/normalization/enterprise-state-adapter";

export type { 
  EnterpriseState, 
  FinanceMetrics, 
  MarketingMetrics, 
  SalesMetrics, 
  ProductMetrics, 
  EngineeringMetrics, 
  InfrastructureMetrics, 
  CustomerMetrics, 
  GrowthMetrics, 
  KPISuite, 
  RiskFactor, 
  OpportunityFactor, 
  AIInsight, 
  StateMetadata,
  GoogleWorkspaceState,
  GoogleProfileState,
  GoogleDriveState,
  GoogleCalendarState,
  GoogleSheetsState,
  GoogleGmailState
} from "../../connectors/normalization/enterprise-state-adapter";

/**
 * Metadata for state versioning and tracking.
 */
export interface StateVersionMetadata {
  stateVersion: string;          // Incremental UUID or semantic versioning tag
  timestamp: string;             // ISO-8601 timestamp
  connectorSource: string;       // Origin connector responsible for the update
  changeSummary: string;         // Human-readable delta explanation
  checksum: string;              // Cryptographic signature or hash for state verification
}

/**
 * Immutable wrapper representing a historical snapshot of the Enterprise State.
 */
export interface VersionedStateSnapshot {
  versionMetadata: StateVersionMetadata;
  state: EnterpriseState;
}
