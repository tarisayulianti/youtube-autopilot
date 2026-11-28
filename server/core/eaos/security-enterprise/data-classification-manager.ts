/**
 * @file data-classification-manager.ts
 * @description Data Classification Manager for EAOS v2.
 * Administers enterprise data sensitivity classifications (PUBLIC, INTERNAL, CONFIDENTIAL, SECRET, RESTRICTED).
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on resource classification labeling, sensitivity levels, and classification change auditing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type SensitivityLevel = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'SECRET' | 'RESTRICTED';

export interface DataClassificationRecord {
  resourceId: string;
  resourceName: string;
  level: SensitivityLevel;
  classifiedBy: string;
  classifiedAt: Date;
}

export class DataClassificationManager {
  private static instance: DataClassificationManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private records: Map<string, DataClassificationRecord> = new Map();

  private constructor() {
    this.seedDefaultClassifications();
  }

  public static getInstance(): DataClassificationManager {
    if (!DataClassificationManager.instance) {
      DataClassificationManager.instance = new DataClassificationManager();
    }
    return DataClassificationManager.instance;
  }

  private seedDefaultClassifications(): void {
    this.records.set('res-fin-ledger', {
      resourceId: 'res-fin-ledger',
      resourceName: 'General Ledger Accounts',
      level: 'CONFIDENTIAL',
      classifiedBy: 'id-sys-admin',
      classifiedAt: new Date()
    });
    this.records.set('res-kms-keys', {
      resourceId: 'res-kms-keys',
      resourceName: 'Master Encryption Keys',
      level: 'RESTRICTED',
      classifiedBy: 'id-sys-admin',
      classifiedAt: new Date()
    });
  }

  /**
   * Sets or updates the sensitivity level of a resource.
   */
  public async classifyResource(
    resourceId: string,
    resourceName: string,
    level: SensitivityLevel,
    classifiedBy = 'system'
  ): Promise<DataClassificationRecord> {
    const record: DataClassificationRecord = {
      resourceId,
      resourceName,
      level,
      classifiedBy,
      classifiedAt: new Date()
    };

    this.records.set(resourceId, record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.classification.changed',
        source: 'data-classification-manager',
        payload: { resourceId, resourceName, level, classifiedBy }
      })
    );

    return record;
  }

  public getClassification(resourceId: string): DataClassificationRecord | null {
    return this.records.get(resourceId) || null;
  }
}
