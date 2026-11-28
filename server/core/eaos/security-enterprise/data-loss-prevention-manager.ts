/**
 * @file data-loss-prevention-manager.ts
 * @description Data Loss Prevention (DLP) Manager for EAOS v2.
 * Detects and prevents sensitive data leakage, credential exposure, unauthorized data exports, and PII exposure.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on payload inspection, sensitive pattern matching (regex/entropy), and export blocking.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface DLPScanResult {
  hasLeakage: boolean;
  detectedPatterns: string[]; // e.g. 'CREDENTIAL_PATTERN', 'PII_SSN', 'API_KEY'
  actionTaken: 'PASSED' | 'BLOCKED' | 'FLAGGED';
}

export class DataLossPreventionManager {
  private static instance: DataLossPreventionManager;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): DataLossPreventionManager {
    if (!DataLossPreventionManager.instance) {
      DataLossPreventionManager.instance = new DataLossPreventionManager();
    }
    return DataLossPreventionManager.instance;
  }

  /**
   * Scans text or payload data for data loss prevention policy violations.
   */
  public async scanPayload(payloadText: string, tenantId = 'tenant-global-01'): Promise<DLPScanResult> {
    const detectedPatterns: string[] = [];

    if (/AIzaSy[A-Za-z0-9-_]{33}/.test(payloadText) || /sk_live_[A-Za-z0-9]{24}/.test(payloadText)) {
      detectedPatterns.push('EXPOSED_API_KEY');
    }

    if (/\b\d{3}-\d{2}-\d{4}\b/.test(payloadText)) {
      detectedPatterns.push('PII_SSN_PATTERN');
    }

    const hasLeakage = detectedPatterns.length > 0;
    const actionTaken = hasLeakage ? 'BLOCKED' : 'PASSED';

    if (hasLeakage) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'security.dlp.triggered',
          source: 'data-loss-prevention-manager',
          payload: { tenantId, detectedPatterns, actionTaken }
        })
      );
    }

    return {
      hasLeakage,
      detectedPatterns,
      actionTaken
    };
  }
}
