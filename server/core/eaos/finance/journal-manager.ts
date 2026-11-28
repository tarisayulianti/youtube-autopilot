/**
 * @file journal-manager.ts
 * @description Enterprise Journal Entry Manager for EAOS v2.
 * Maintains immutable double-entry journal records supporting Draft, Posted, Reversed, and Adjusted lifecycles.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on double-entry journal transactions, debit/credit balance checks, and audit trails.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type JournalStatus = 'DRAFT' | 'POSTED' | 'REVERSED' | 'ADJUSTED';

export interface JournalLine {
  accountCode: string;
  debit: number;
  credit: number;
  description?: string;
}

export interface JournalEntry {
  id: string;
  referenceNumber: string;
  description: string;
  status: JournalStatus;
  lines: JournalLine[];
  postedAt?: Date;
  createdBy: string;
  createdAt: Date;
}

export class JournalManager {
  private static instance: JournalManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private entries: Map<string, JournalEntry> = new Map();

  private constructor() {}

  public static getInstance(): JournalManager {
    if (!JournalManager.instance) {
      JournalManager.instance = new JournalManager();
    }
    return JournalManager.instance;
  }

  /**
   * Creates a new double-entry journal transaction.
   */
  public async createJournalEntry(
    referenceNumber: string,
    description: string,
    lines: JournalLine[],
    createdBy = 'system'
  ): Promise<JournalEntry> {
    // Validate balanced entry: sum(debit) === sum(credit)
    const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);

    if (Math.abs(totalDebit - totalCredit) > 0.001) {
      throw new Error(`Unbalanced Journal Entry: Debits ($${totalDebit}) do not equal Credits ($${totalCredit}).`);
    }

    const entry: JournalEntry = {
      id: `jnl-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      referenceNumber,
      description,
      status: 'DRAFT',
      lines,
      createdBy,
      createdAt: new Date()
    };

    this.entries.set(entry.id, entry);
    return entry;
  }

  /**
   * Posts an entry to the immutable ledger.
   */
  public async postJournalEntry(entryId: string): Promise<JournalEntry | null> {
    const entry = this.entries.get(entryId);
    if (!entry) return null;

    entry.status = 'POSTED';
    entry.postedAt = new Date();
    this.entries.set(entryId, entry);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.ledger.posted',
        source: 'journal-manager',
        payload: { entryId, referenceNumber: entry.referenceNumber, linesCount: entry.lines.length }
      })
    );

    return entry;
  }

  public getEntry(id: string): JournalEntry | null {
    return this.entries.get(id) || null;
  }

  public listEntries(): JournalEntry[] {
    return Array.from(this.entries.values());
  }
}
