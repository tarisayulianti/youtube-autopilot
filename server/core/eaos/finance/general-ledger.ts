/**
 * @file general-ledger.ts
 * @description Enterprise General Ledger Engine for EAOS v2.
 * Single financial authority conducting double-entry posted transactions, trial balance, and account reconciliations.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on ledger balances, account reconciliations, and trial balance calculations.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';
import { ChartOfAccounts } from './chart-of-accounts';
import { JournalManager, JournalEntry } from './journal-manager';

export interface TrialBalanceRow {
  accountCode: string;
  accountName: string;
  totalDebit: number;
  totalCredit: number;
  netBalance: number;
}

export class GeneralLedger {
  private static instance: GeneralLedger;
  private eventDispatcher = EventDispatcher.getInstance();
  private chartOfAccounts = ChartOfAccounts.getInstance();
  private journalManager = JournalManager.getInstance();

  private constructor() {}

  public static getInstance(): GeneralLedger {
    if (!GeneralLedger.instance) {
      GeneralLedger.instance = new GeneralLedger();
    }
    return GeneralLedger.instance;
  }

  /**
   * Posts an approved journal entry directly to the general ledger.
   */
  public async postEntry(entryId: string): Promise<JournalEntry | null> {
    const posted = await this.journalManager.postJournalEntry(entryId);
    if (!posted) return null;

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.ledger.posted',
        source: 'general-ledger',
        payload: { entryId, ref: posted.referenceNumber, postedAt: posted.postedAt }
      })
    );

    return posted;
  }

  /**
   * Computes trial balance across all accounts in ChartOfAccounts.
   */
  public generateTrialBalance(): { rows: TrialBalanceRow[]; totalDebit: number; totalCredit: number; balanced: boolean } {
    const accounts = this.chartOfAccounts.listAccounts();
    const entries = this.journalManager.listEntries().filter(e => e.status === 'POSTED');

    const balancesMap = new Map<string, { debit: number; credit: number }>();

    for (const acc of accounts) {
      balancesMap.set(acc.code, { debit: 0, credit: 0 });
    }

    for (const entry of entries) {
      for (const line of entry.lines) {
        const curr = balancesMap.get(line.accountCode) || { debit: 0, credit: 0 };
        curr.debit += line.debit;
        curr.credit += line.credit;
        balancesMap.set(line.accountCode, curr);
      }
    }

    let grandTotalDebit = 0;
    let grandTotalCredit = 0;
    const rows: TrialBalanceRow[] = [];

    for (const acc of accounts) {
      const b = balancesMap.get(acc.code) || { debit: 0, credit: 0 };
      grandTotalDebit += b.debit;
      grandTotalCredit += b.credit;

      rows.push({
        accountCode: acc.code,
        accountName: acc.name,
        totalDebit: b.debit,
        totalCredit: b.credit,
        netBalance: b.debit - b.credit
      });
    }

    return {
      rows,
      totalDebit: grandTotalDebit,
      totalCredit: grandTotalCredit,
      balanced: Math.abs(grandTotalDebit - grandTotalCredit) < 0.01
    };
  }
}
